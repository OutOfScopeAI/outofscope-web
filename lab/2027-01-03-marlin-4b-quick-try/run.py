"""Quick try of Marlin-4B in Ollama. Two questions, one run. See plan.md.

Needs a running Ollama server with the model pulled. Uses only Python's standard library.
"""
import csv
import json
import re
import statistics
import subprocess
import threading
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
URL = "http://127.0.0.1:11434"
MODEL = "hf.co/SimeronAI/Marlin-4B:Q4_K_M"
OPTIONS = {"seed": 1, "num_predict": 8192}
QUESTIONS = [
    "A jacket costs 80 euros. It is 25% off. At the till I also use a voucher for 10 euros. How much do I pay?",
    "My houseplant has yellow leaves and the soil is always wet. What is the most likely cause, and what should I do? Answer in exactly two sentences.",
]


def call(path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(URL + path, data, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=900) as reply:
        return json.load(reply)


def smi(field):
    out = subprocess.run(["nvidia-smi", f"--query-gpu={field}", "--format=csv,noheader,nounits"], capture_output=True, text=True, check=True)
    return out.stdout.strip().splitlines()[0]


def ask(text):
    start = time.time()
    reply = call("/api/chat", {"model": MODEL, "messages": [{"role": "user", "content": text}], "stream": False, "options": OPTIONS})
    return reply, time.time() - start


def main():
    if (HERE / "results.csv").exists():
        raise SystemExit("results.csv exists. The questions are asked only once.")
    if call("/api/ps")["models"]:
        raise SystemExit("A model is already loaded. Unload it first, so the memory numbers are right.")

    peak, stop = [int(smi("memory.used"))], threading.Event()
    before = peak[0]

    def watch():
        while not stop.is_set():
            peak.append(int(smi("memory.used")))
            stop.wait(0.25)

    watcher = threading.Thread(target=watch)
    watcher.start()
    try:
        hello, _ = ask("Say hello.")
        loaded = int(smi("memory.used"))
        where = call("/api/ps")["models"][0]
        rows = []
        for number, question in enumerate(QUESTIONS, 1):
            reply, seconds = ask(question)
            message = reply["message"]
            rows.append({
                "number": number,
                "question": question,
                "answer": message["content"],
                "thinking": message.get("thinking", ""),
                "finished": reply["done_reason"],
                "tokens": reply["eval_count"],
                "tokens_per_second": round(reply["eval_count"] / (reply["eval_duration"] / 1e9), 1),
                "seconds": round(seconds, 1),
            })
    finally:
        stop.set()
        watcher.join()

    with open(HERE / "results.csv", "w", newline="") as file:
        writer = csv.DictWriter(file, rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)

    summary = {
        "note": "A quick try, not a test: two questions, asked once.",
        "model": MODEL,
        "ran": all(row["answer"].strip() for row in rows),
        "on_graphics_card_percent": round(100 * where["size_vram"] / where["size"]),
        "graphics_memory_mib": {"card_total": int(smi("memory.total")), "before": before, "loaded": loaded, "highest": max(peak), "added_at_highest": max(peak) - before},
        "load_seconds": round(hello["load_duration"] / 1e9, 1),
        "tokens_per_second": {"each": [row["tokens_per_second"] for row in rows], "mean": round(statistics.mean(row["tokens_per_second"] for row in rows), 1)},
        "seconds_per_answer": [row["seconds"] for row in rows],
        "tokens_per_answer": [row["tokens"] for row in rows],
    }
    (HERE / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")

    shown = call("/api/show", {"model": MODEL})
    digest = next(m["digest"] for m in call("/api/tags")["models"] if m["name"] == MODEL)
    cpu = re.search(r"model name\s*:\s*(.*)", Path("/proc/cpuinfo").read_text()).group(1)
    memory = int(re.search(r"MemTotal:\s*(\d+)", Path("/proc/meminfo").read_text()).group(1)) / 1024**2
    (HERE / "environment.txt").write_text("\n".join([
        f"Graphics card: {smi('name')}, {smi('memory.total')} MiB",
        f"Driver: {smi('driver_version')}",
        f"Processor: {cpu}",
        f"Memory: {memory:.0f} GiB",
        f"Ollama: {call('/api/version')['version']}",
        f"Model: {MODEL}",
        f"Ollama digest: {digest}",
        f"Format: {shown['details'].get('quantization_level')}, {shown['details'].get('parameter_size')} parameters",
        "License: Apache-2.0",
        f"Maker's settings: {' | '.join(shown.get('parameters', '').split(chr(10)))}",
        f"Maker's system prompt: {shown.get('system', '')}",
        f"Our settings: {OPTIONS}",
    ]) + "\n")
    print((HERE / "summary.json").read_text())


if __name__ == "__main__":
    main()
