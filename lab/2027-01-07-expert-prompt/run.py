"""Does "You are an expert in <subject>." give more right answers? See plan.md.

  python run.py --trial   5 extra questions, writes trial_*.{csv,json,txt}
  python run.py --unclear-check   100 spare calculation questions, unclear rate only
  python run.py --limit-check     5 other spare questions with the output limited to A-D
  python run.py --full    2,160 questions, writes results.csv and summary.json.
                          Run it again after an interruption to go on where it stopped.

Needs a running Ollama server with both models, and pyarrow.
"""

import argparse
import csv
import hashlib
import json
import platform
import random
import re
import subprocess
import time
import urllib.request
from pathlib import Path

import pyarrow as pa

HERE = Path(__file__).resolve().parent
CACHE = Path.home() / ".cache" / "oos-lab" / "mmlu-redux-2.0"
OLLAMA = "http://127.0.0.1:11434"

MODELS = {  # tag -> manifest digest written in plan.md
    "qwen3:4b-instruct-2507-q4_K_M": "0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0",
    "granite4.1:8b": "444af1c4b2fedd6b54041aca558e7300b0b3d5c0468c44619126240323ba2852",
}
LICENSES = {
    "qwen3:4b-instruct-2507-q4_K_M": "Apache 2.0, original Qwen/Qwen3-4B-Instruct-2507",
    "granite4.1:8b": "Apache 2.0, original ibm-granite/granite-4.1-8b",
}
DATASET = "edinburgh-dawg/mmlu-redux-2.0"
REVISION = "372ea425445d51e1ba1188c56e5e893f8138621f"
SKIPPED = {"miscellaneous", "global_facts", "moral_scenarios"}
PER_SUBJECT = 40
# Drawn at random (seed 42) from the ok questions left over by the first draw of the main set, then fixed.
TRIAL_IDS = ["sociology/90", "jurisprudence/6", "econometrics/8", "college_physics/35", "nutrition/16"]
# Spare questions for the unclear-rate check: 10 from each of these.
CALCULATION_SUBJECTS = [
    "abstract_algebra", "college_chemistry", "college_mathematics", "college_physics", "elementary_mathematics",
    "high_school_chemistry", "high_school_mathematics", "high_school_physics", "high_school_statistics",
    "professional_accounting",
]
CHECK_PER_SUBJECT = 10
MAX_UNCLEAR_PERCENT = 5.0  # above this, the output is limited to A, B, C or D
SEED = 42
RESAMPLES = 10_000
USEFUL = 3.0  # points
MAX_UNCLEAR_GAP = 1.0  # points
VERSIONS = ("baseline", "expert")
OPTIONS = {
    "temperature": 0,
    "seed": SEED,
    "repeat_penalty": 1.0,
    "num_ctx": 4096,
    "num_predict": 16,
}

# Limits the reply to one JSON text: "A", "B", "C" or "D", with the quotes. Used in the limit check and full run.
LIMIT = {"type": "string", "enum": ["A", "B", "C", "D"]}

SUBJECT_NAMES = {
    "us_foreign_policy": "US foreign policy",
    "high_school_us_history": "US history",
    "high_school_european_history": "European history",
    "human_aging": "human aging and health",
}
INSTRUCTION = (
    "Answer the following multiple-choice question. "
    "Reply with only the letter of the correct answer: A, B, C or D."
)


# ---------- questions ----------

def fetch(url, data=None, timeout=600):
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as reply:
        return reply.read()


def load_dataset():
    """Return {subject: [ok questions]} and one hash over all files used."""
    CACHE.mkdir(parents=True, exist_ok=True)
    base = f"https://huggingface.co/datasets/{DATASET}"
    listing = CACHE / f"files-{REVISION}.json"
    if not listing.exists():
        listing.write_bytes(fetch(f"https://huggingface.co/api/datasets/{DATASET}/revision/{REVISION}"))
    names = sorted(
        f["rfilename"] for f in json.loads(listing.read_text())["siblings"] if f["rfilename"].endswith(".arrow")
    )
    data, digest = {}, hashlib.sha256()
    for name in names:
        subject = name.split("/")[0]
        if subject in SKIPPED:
            continue
        path = CACHE / f"{subject}-{REVISION[:8]}.arrow"
        if not path.exists():
            path.write_bytes(fetch(f"{base}/resolve/{REVISION}/{name}"))
        raw = path.read_bytes()
        digest.update(raw)
        rows = pa.ipc.open_stream(pa.BufferReader(raw)).read_all().to_pylist()
        data[subject] = [
            {"id": f"{subject}/{i}", "subject": subject, **{k: r[k] for k in ("question", "choices", "answer")}}
            for i, r in enumerate(rows)
            if r["error_type"] == "ok"
        ]
    if len(data) != 54:
        raise SystemExit(f"expected 54 subjects, got {len(data)}")
    return data, digest.hexdigest()


def key(q):
    """The question text and choices, ignoring small letters and spacing."""
    return tuple(" ".join(str(t).split()).casefold() for t in (q["question"], *q["choices"]))


def choose(data):
    """The main 2,160 questions, all different, and the 5 trial questions, which are not among them."""
    by_id = {q["id"]: q for rows in data.values() for q in rows}
    trial = [by_id[i] for i in TRIAL_IDS]
    used, main = {key(q) for q in trial}, []
    for subject in sorted(data):
        rows = list(data[subject])
        random.Random(f"{SEED}-{subject}").shuffle(rows)
        picked = 0
        for q in rows:
            if picked < PER_SUBJECT and key(q) not in used:
                used.add(key(q))
                main.append(q)
                picked += 1
        if picked < PER_SUBJECT:
            raise SystemExit(f"too few questions in {subject}")
    check_selection(main, trial)
    return main, trial


def check_selection(main, *others):
    per_subject = {}
    for q in main:
        per_subject[q["subject"]] = per_subject.get(q["subject"], 0) + 1
    if len(per_subject) != 54 or set(per_subject.values()) != {PER_SUBJECT}:
        raise SystemExit("the main set doesn't have 40 questions in each of 54 subjects")
    groups = [main, *others]
    for what in (key, lambda q: q["id"]):
        seen = [what(q) for group in groups for q in group]
        if len(seen) != len(set(seen)):
            raise SystemExit("a question appears twice")


def choose_spare(data, main, trial):
    """100 calculation questions for the unclear-rate check, and 5 more, all outside the main set and trial."""
    used = {key(q) for q in main + trial}
    check, left = [], {}
    for subject in CALCULATION_SUBJECTS:
        rows = list(data[subject])
        random.Random(f"{SEED}-spare-{subject}").shuffle(rows)
        spare = []
        for q in rows:
            if key(q) not in used:
                used.add(key(q))
                spare.append(q)
        if len(spare) <= CHECK_PER_SUBJECT:
            raise SystemExit(f"too few spare questions in {subject}")
        check += spare[:CHECK_PER_SUBJECT]
        left[subject] = spare[CHECK_PER_SUBJECT]
    five = [left[s] for s in random.Random(f"{SEED}-five").sample(CALCULATION_SUBJECTS, 5)]
    check_selection(main, trial, check, five)
    return check, five


def subject_name(subject):
    if subject in SUBJECT_NAMES:
        return SUBJECT_NAMES[subject]
    return re.sub(r"^(high_school|college|elementary|professional|conceptual)_", "", subject).replace("_", " ")


def make_prompt(q, version):
    first = f"You are an expert in {subject_name(q['subject'])}. " if version == "expert" else ""
    choices = "\n".join(f"{letter}. {text}" for letter, text in zip("ABCD", q["choices"], strict=True))
    return f"{first}{INSTRUCTION}\n\n{q['question']}\n\n{choices}"


# ---------- scoring ----------

REPLY = re.compile(
    r"(?:(?i:(?:the )?(?:correct )?answer(?: is)?)\s*:?\s*)?"
    r"(?:\(([ABCD])\)|([ABCD]))[.):]?(?:\s+(.*))?",
    re.DOTALL,
)


def read_letter(reply, choices):
    """The letter in a reply, or None when it isn't clearly A, B, C or D."""
    text = reply.replace("*", "").strip()
    letter = read_part(text, choices)
    if letter or "\n" not in text:
        return letter
    # An answer on the first line, then an explanation. A second lone letter makes it unclear.
    first, *later = text.split("\n")
    if any(re.fullmatch(r"\(?[ABCD][.):]?", line.strip()) for line in later):
        return None
    return read_part(first.strip(), choices)


def read_limited(reply):
    """The letter in a limited reply, which must be exactly one quoted letter."""
    match = re.fullmatch(r'"([ABCD])"', reply.strip())
    return match[1] if match else None


def read_part(text, choices):
    match = REPLY.fullmatch(text)
    if not match:
        return None
    letter = match[1] or match[2]
    rest = " ".join((match[3] or "").split()).rstrip(".")
    text = " ".join(str(choices["ABCD".index(letter)]).split())
    return letter if text.startswith(rest) else None


def check_scoring():
    choices = ["one cat", "two dogs", "three", "four"]
    for reply, want in {
        "A": "A", " B.\n": "B", "(C)": "C", "D)": "D", "**B**": "B", "Answer: B": "B",
        "The correct answer is C.": "C", "B. two dogs": "B", "B. two d": "B", "A or B": None,
        "b": None, "I think it is C": None, "": None, "A cat": None, "E": None, "AB": None,
        "B. three": None, "A, B": None, "C\n\nExplanation: it is": "C", "B. two dogs\n\nBecause": "B",
        "A\n\nB": None, "To solve this\n\nB": None,
    }.items():
        if read_letter(reply, choices) != want:
            raise SystemExit(f"scoring check failed: {reply!r} -> {read_letter(reply, choices)}")
    for reply, want in {'"A"': "A", ' "D"\n': "D", "A": None, '"': None, '"E"': None, '"A" "B"': None, "": None}.items():
        if read_limited(reply) != want:
            raise SystemExit(f"scoring check failed: {reply!r} -> {read_limited(reply)}")


# ---------- model ----------

def chat(model, prompt, **extra):
    request = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "stream": False,
        "truncate": False,
        "shift": False,
        "keep_alive": "30m",
        "options": OPTIONS,
        **extra,
    }
    return json.loads(fetch(f"{OLLAMA}/api/chat", request))


def ask(model, q, version, position, limit):
    prompt = make_prompt(q, version)
    start = time.perf_counter()
    r = chat(model, prompt, **({"format": LIMIT} if limit else {}))
    seconds = time.perf_counter() - start
    if r["prompt_eval_count"] + OPTIONS["num_predict"] > OPTIONS["num_ctx"]:
        raise SystemExit(f"prompt too long: {q['id']}")
    reply = r["message"]["content"]
    letter = read_limited(reply) if limit else read_letter(reply, q["choices"])
    correct = "ABCD"[q["answer"]]
    return {
        "model": model,
        "version": version,
        "question_id": q["id"],
        "subject": q["subject"],
        "asked": position,
        "correct_letter": correct,
        "raw_reply": reply,
        "read_as": letter or "",
        "unclear": int(letter is None),
        "right": int(letter == correct),
        "stop_reason": r["done_reason"],
        "prompt_tokens": r["prompt_eval_count"],
        "reply_tokens": r["eval_count"],
        "seconds": round(seconds, 4),
        "question": q["question"],
    }


def check_models():
    have = {m["name"]: m["digest"] for m in json.loads(fetch(f"{OLLAMA}/api/tags"))["models"]}
    for model, digest in MODELS.items():
        if have.get(model) != digest:
            raise SystemExit(f"{model}: digest {have.get(model)} is not the one in plan.md")


def unload():
    """Take every model out of graphics memory, so each one starts the same way."""
    for m in json.loads(fetch(f"{OLLAMA}/api/ps"))["models"]:
        fetch(f"{OLLAMA}/api/generate", {"model": m["name"], "keep_alive": 0})
    while json.loads(fetch(f"{OLLAMA}/api/ps"))["models"]:
        time.sleep(0.5)


def load(model):
    """Load the model and return how long it took and where it sits."""
    unload()
    start = time.perf_counter()
    fetch(f"{OLLAMA}/api/generate", {"model": model, "keep_alive": "30m", "options": OPTIONS})
    seconds = time.perf_counter() - start
    start = time.perf_counter()
    chat(model, "Reply with only the letter A.")  # warm-up, not part of the test
    warm_up = time.perf_counter() - start
    placed = json.loads(fetch(f"{OLLAMA}/api/ps"))["models"][0]
    info = {
        "load_seconds": round(seconds, 2),
        "warm_up_seconds": round(warm_up, 2),
        "size_bytes": placed["size"],
        "size_in_graphics_memory_bytes": placed["size_vram"],
        "context": placed.get("context_length"),
    }
    if placed["size_vram"] < placed["size"]:
        raise SystemExit(f"{model} does not fit fully in graphics memory: {info}")
    return info


def run(questions, csv_path, limit=False, hide_right=False, resume=False):
    loads, rows = {}, []
    if resume and csv_path.exists():
        with csv_path.open(newline="") as f:
            rows = [{**r, **{k: int(r[k]) for k in ("right", "unclear")}} for r in csv.DictReader(f)]
    done = {(r["model"], r["question_id"], r["version"]) for r in rows}
    with csv_path.open("a" if resume else "x", newline="") as f:
        writer = None
        for model in MODELS:
            if all((model, q["id"], v) in done for q in questions for v in VERSIONS):
                continue
            loads[model] = load(model)
            for i, q in enumerate(questions):
                order = VERSIONS if i % 2 == 0 else VERSIONS[::-1]
                for position, version in enumerate(order, 1):
                    if (model, q["id"], version) in done:
                        continue
                    row = ask(model, q, version, position, limit)
                    if hide_right:
                        del row["right"], row["correct_letter"]
                    if writer is None:
                        writer = csv.DictWriter(f, row)
                        if not rows:
                            writer.writeheader()
                    writer.writerow(row)
                    rows.append(row)
                    f.flush()
                if (i + 1) % 200 == 0:
                    print(f"{model}: {i + 1}/{len(questions)}", flush=True)
    return rows, loads


# ---------- results ----------

def counts(rows, model):
    out = {}
    for version in VERSIONS:
        mine = [r for r in rows if r["model"] == model and r["version"] == version]
        out[version] = {
            "answers": len(mine),
            "right": sum(r["right"] for r in mine),
            "unclear": sum(r["unclear"] for r in mine),
        }
    return out


def paired(by_subject):
    """Gain in points with its 95% range, from {subject: [expert right minus baseline right]}."""
    n = sum(len(g) for g in by_subject.values())
    if n == 0:
        return {"questions": 0}
    rng = random.Random(SEED)
    draws = sorted(
        100 * sum(sum(rng.choices(g, k=len(g))) for g in by_subject.values()) / n for _ in range(RESAMPLES)
    )
    return {
        "questions": n,
        "gain_points": 100 * sum(sum(g) for g in by_subject.values()) / n,
        "range_95": [draws[int(0.025 * RESAMPLES)], draws[int(0.975 * RESAMPLES) - 1]],
        "wrong_to_right": sum(g.count(1) for g in by_subject.values()),
        "right_to_wrong": sum(g.count(-1) for g in by_subject.values()),
    }


def pair_up(rows, model):
    pairs = {}
    for r in rows:
        if r["model"] == model:
            pairs.setdefault(r["question_id"], {})[r["version"]] = r
    return pairs


def compare(rows, model):
    every, clear = {}, {}
    for p in pair_up(rows, model).values():
        subject, diff = p["expert"]["subject"], p["expert"]["right"] - p["baseline"]["right"]
        every.setdefault(subject, []).append(diff)
        if not p["expert"]["unclear"] and not p["baseline"]["unclear"]:
            clear.setdefault(subject, []).append(diff)
    c = counts(rows, model)
    result = {**c, **paired(every)}
    n = result["questions"]
    result["percent_right"] = {v: 100 * c[v]["right"] / n for v in VERSIONS}
    result["percent_unclear"] = {v: 100 * c[v]["unclear"] / n for v in VERSIONS}
    result["side_number_both_clear"] = paired(clear)
    low, high = result["range_95"]
    unclear_gap = 100 * abs(c["expert"]["unclear"] - c["baseline"]["unclear"]) / n
    if unclear_gap > MAX_UNCLEAR_GAP:
        result["result"] = "can't tell"
    elif result["gain_points"] >= USEFUL and low > 0:
        result["result"] = "yes"
    elif high < USEFUL:
        result["result"] = "no"
        result["detail"] = (
            "fewer right answers" if high < 0 else "a real gain, but too small to matter" if low > 0 else "no clear change"
        )
    else:
        result["result"] = "can't tell"
    return result


def pick_examples(rows, questions):
    """One example of each kind, drawn at random with the seed, not chosen by hand."""
    by_id = {q["id"]: q for q in questions}
    kinds = {
        "wrong to right": lambda p: p["expert"]["right"] > p["baseline"]["right"],
        "right to wrong": lambda p: p["expert"]["right"] < p["baseline"]["right"],
        "same letter": lambda p: p["expert"]["read_as"] == p["baseline"]["read_as"],
    }
    rng, out = random.Random(f"{SEED}-examples"), []
    for kind, wanted in kinds.items():
        fits = [(m, i) for m in MODELS for i, p in pair_up(rows, m).items() if wanted(p)]
        if fits:
            model, i = rng.choice(sorted(fits))
            p, q = pair_up(rows, model)[i], by_id[i]
            out.append({
                "kind": kind,
                "model": model,
                "question_id": i,
                "question": q["question"],
                "choices": dict(zip("ABCD", q["choices"], strict=True)),
                "correct_letter": "ABCD"[q["answer"]],
                "raw_reply": {v: p[v]["raw_reply"] for v in VERSIONS},
            })
    return out


def overall(per_model):
    results = {m["result"] for m in per_model.values()}
    return results.pop() if len(results) == 1 else "can't tell"


def command(*args):
    return subprocess.run(args, capture_output=True, text=True, check=True).stdout.strip()


def write_environment(data_hash, commit):
    show = {m: json.loads(fetch(f"{OLLAMA}/api/show", {"model": m}))["details"] for m in MODELS}
    os_name = platform.freedesktop_os_release()["PRETTY_NAME"]
    lines = [
        "Graphics card, driver, memory: "
        + command("nvidia-smi", "--query-gpu=name,driver_version,memory.total", "--format=csv,noheader"),
        f"System: {os_name}, Linux {platform.release()}",
        f"Python: {platform.python_version()}",
        f"pyarrow: {pa.__version__}",
        f"Ollama: {json.loads(fetch(f'{OLLAMA}/api/version'))['version']}",
        "",
        *(
            f"Model: {m}\n  digest: sha256:{d}\n  weights: {show[m]['parameter_size']}, "
            f"{show[m]['quantization_level']}\n  license: {LICENSES[m]}"
            for m, d in MODELS.items()
        ),
        "",
        f"Questions: {DATASET}, revision {REVISION}, CC BY 4.0",
        f"  sha256 of the 54 subject files joined in order: {data_hash}",
        "",
        f"Settings: {json.dumps(OPTIONS)}, no system message, one request at a time",
        f"Output limit (full run and limit check): {json.dumps(LIMIT)}",
        *([f"Code and plan from commit: {commit}"] if commit else []),
        f"Seed for choosing questions and for the bootstrap: {SEED}",
    ]
    (HERE / "environment.txt").write_text("\n".join(lines) + "\n")


def trial(questions, main):
    rows, loads = run(questions, HERE / "trial_results.csv")
    with (HERE / "trial_prompts.txt").open("w") as f:
        for model in MODELS:
            for version in VERSIONS:
                r = chat(model, make_prompt(questions[0], version), _debug_render_only=True)
                sent = r["_debug_info"]["rendered_template"]
                f.write(f"===== {model} | {version} | exact text sent to the model\n{sent}\n===== end\n\n")
    summary = {"trial": True, "questions": len(questions), "models": {}}
    total = 0.0
    chars = {
        "trial": sum(len(make_prompt(q, "expert")) for q in questions) / len(questions),
        "full": sum(len(make_prompt(q, "expert")) for q in main) / len(main),
    }
    for model in MODELS:
        times = [r["seconds"] for r in rows if r["model"] == model]
        mean = sum(times) / len(times)
        projected = mean * len(main) * len(VERSIONS)
        total += projected + loads[model]["load_seconds"] + loads[model]["warm_up_seconds"]
        summary["models"][model] = {
            **{v: {k: c for k, c in d.items() if k != "right"} for v, d in counts(rows, model).items()},
            **loads[model],
            "seconds_per_answer": {"mean": round(mean, 4), "min": min(times), "max": max(times)},
            "projected_full_minutes_without_load": round(projected / 60, 1),
        }
    summary["mean_prompt_characters"] = {k: round(v) for k, v in chars.items()}
    summary["projected_full_minutes_with_load"] = round(total / 60, 1)
    (HERE / "trial_summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary, indent=2))


def unclear_check(questions, name, limit):
    """Save the raw replies and the unclear rate. Which answers are right is never worked out or saved."""
    rows, loads = run(questions, HERE / f"{name}_results.csv", limit=limit, hide_right=True)
    summary = {"questions": len(questions), "output_limited": limit, "models": {}}
    for model in MODELS:
        mine = [r for r in rows if r["model"] == model]
        summary["models"][model] = {"seconds_per_answer": round(sum(r["seconds"] for r in mine) / len(mine), 4)}
        for version in VERSIONS:
            unclear = [r["unclear"] for r in mine if r["version"] == version]
            summary["models"][model][version] = {
                "answers": len(unclear),
                "unclear": sum(unclear),
                "unclear_percent": 100 * sum(unclear) / len(unclear),
            }
    summary["above_limit"] = any(
        summary["models"][m][v]["unclear_percent"] > MAX_UNCLEAR_PERCENT for m in MODELS for v in VERSIONS
    )
    (HERE / f"{name}_summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary, indent=2))


def frozen_commit():
    """The commit this code comes from. The code and plan must not differ from it."""
    git = ("git", "-C", str(HERE))
    if command(*git, "status", "--porcelain", "--", "run.py", "plan.md"):
        raise SystemExit("run.py or plan.md differs from the commit")
    return command(*git, "rev-parse", "HEAD")


def full(questions, commit):
    path = HERE / "results.csv"
    resumed = path.exists()
    start = time.perf_counter()
    rows, loads = run(questions, path, limit=True, resume=True)
    minutes = (time.perf_counter() - start) / 60
    if len(rows) != len(questions) * len(VERSIONS) * len(MODELS):
        raise SystemExit(f"wrong number of answers: {len(rows)}")
    per_model = {m: {**compare(rows, m), "load": loads.get(m)} for m in MODELS}
    summary = {
        "commit": commit,
        "questions": len(questions),
        "answers": len(rows),
        "output_limited": True,
        "useful_gain_points": USEFUL,
        "result": overall(per_model),
        "models": per_model,
        "examples": pick_examples(rows, questions),
        "resumed_after_interruption": resumed,
        "minutes_this_session": round(minutes, 1),
    }
    (HERE / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({k: v for k, v in summary.items() if k != "examples"}, indent=2))


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--trial", action="store_true")
    mode.add_argument("--unclear-check", action="store_true")
    mode.add_argument("--limit-check", action="store_true")
    mode.add_argument("--full", action="store_true")
    args = parser.parse_args()
    check_scoring()
    data, data_hash = load_dataset()
    main_set, trial_set = choose(data)
    check_models()
    commit = frozen_commit() if args.full else None
    write_environment(data_hash, commit)
    if args.trial:
        trial(trial_set, main_set)
    elif args.unclear_check:
        unclear_check(choose_spare(data, main_set, trial_set)[0], "unclear_check", limit=False)
    elif args.limit_check:
        unclear_check(choose_spare(data, main_set, trial_set)[1], "limit_check", limit=True)
    else:
        full(main_set, commit)


if __name__ == "__main__":
    main()
