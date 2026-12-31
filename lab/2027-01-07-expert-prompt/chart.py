"""Draws the chart for the article from results.csv, and saves the numbers it shows in chart_numbers.json.

Run: pip install matplotlib==3.11.2 && python chart.py

The range on each bar is a 95% bootstrap range: draw the questions again at random 10,000 times,
within each subject, with seed 42, and work out the percent right each time. The two bars of a model
answer the same questions, so overlapping ranges don't answer our question. The number that does is the
paired difference with its own range, read from summary.json and printed under each model's name.
"""

import csv
import json
import random
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
PICTURE = HERE.parent.parent / "public/charts/expert-prompt/right-answers.png"
MODELS = {"qwen3:4b-instruct-2507-q4_K_M": "Qwen3 4B", "granite4.1:8b": "Granite 4.1 8B"}
VERSIONS = {"baseline": "Without the sentence", "expert": "With the sentence"}
SEED, RESAMPLES = 42, 10_000
MAIN, REST = "#7b1fa2", "#b9b2bf"


def percent_with_range(by_subject):
    n = sum(len(g) for g in by_subject.values())
    rng = random.Random(SEED)
    draws = sorted(
        100 * sum(sum(rng.choices(g, k=len(g))) for g in by_subject.values()) / n for _ in range(RESAMPLES)
    )
    return {
        "questions": n,
        "right": sum(map(sum, by_subject.values())),
        "percent_right": 100 * sum(map(sum, by_subject.values())) / n,
        "range_95": [draws[int(0.025 * RESAMPLES)], draws[int(0.975 * RESAMPLES) - 1]],
    }


def signed(x):
    return f"{x:+.1f}".replace("-", "\N{MINUS SIGN}")


def main():
    summary = json.loads((HERE / "summary.json").read_text())["models"]
    groups = {m: {v: {} for v in VERSIONS} for m in MODELS}
    with (HERE / "results.csv").open(newline="") as f:
        for r in csv.DictReader(f):
            groups[r["model"]][r["version"]].setdefault(r["subject"], []).append(int(r["right"]))

    numbers = {}
    for m in MODELS:
        numbers[m] = {v: percent_with_range(groups[m][v]) for v in VERSIONS}
        for v in VERSIONS:
            assert numbers[m][v]["right"] == summary[m][v]["right"], "results.csv and summary.json disagree"
        numbers[m]["difference_from_summary"] = {k: summary[m][k] for k in ("gain_points", "range_95")}
    method = "95% range of each bar: bootstrap of the questions within each subject, 10,000 redraws, seed 42"
    (HERE / "chart_numbers.json").write_text(json.dumps({"method": method, "models": numbers}, indent=2) + "\n")

    plt.rcParams["font.family"] = ["Noto Sans", "DejaVu Sans"]
    fig, ax = plt.subplots(figsize=(13.6, 13.6), dpi=100)
    fig.subplots_adjust(left=0.04, right=0.96, top=0.79, bottom=0.13)
    fig.text(0.04, 0.965, "The expert sentence made\nno clear difference", size=44, weight="bold", va="top")
    fig.text(0.04, 0.838, "Right answers per 100 questions", size=32, va="top")

    for i, (m, name) in enumerate(MODELS.items()):
        top = i * 3.5
        d = summary[m]
        low, high = d["range_95"]
        ax.text(0, top, name, size=35, weight="bold", va="center")
        ax.text(0, top + 0.62, f"Difference: {signed(d['gain_points'])} points (range {signed(low)} to {signed(high)})",
                size=29, va="center")
        for j, (v, label) in enumerate(VERSIONS.items()):
            y, n = top + 1.38 + j * 0.9, numbers[m][v]
            p, (a, b) = n["percent_right"], n["range_95"]
            ax.barh(y, p, height=0.78, color=MAIN if v == "expert" else REST)
            for part in ([a, b], [y, y]), ([a, a], [y - 0.16, y + 0.16]), ([b, b], [y - 0.16, y + 0.16]):
                ax.plot(*part, color="white", lw=11, solid_capstyle="projecting", zorder=3)
                ax.plot(*part, color="black", lw=4, solid_capstyle="projecting", zorder=4)
            ax.text(2, y, label, size=32, va="center", color="white" if v == "expert" else "black")
            ax.text(b + 2.5, y, f"{p:.1f}", size=38, weight="bold", va="center")

    ax.set_xlim(0, 88)
    ax.set_ylim(6.35, -0.4)
    ax.axis("off")
    fig.text(0.04, 0.02, "Black lines and ranges: 95% uncertainty.\n"
             "2,160 exam questions, each asked both ways.", size=28, va="bottom", linespacing=1.1)
    PICTURE.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(PICTURE, facecolor="white")


if __name__ == "__main__":
    main()
