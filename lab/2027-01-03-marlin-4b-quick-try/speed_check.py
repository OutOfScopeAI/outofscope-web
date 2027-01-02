"""Made after run.py, because 3.5 tokens per second looked too slow. See plan.md, "After the run".

Asks Marlin-4B and another 4B model for one short text each, and notes what the graphics card is doing.

Usage: python speed_check.py <name of the new json file>
"""
import json
import subprocess
import sys
import threading
import urllib.request
from pathlib import Path

URL = "http://127.0.0.1:11434/api/chat"
MODELS = ["hf.co/SimeronAI/Marlin-4B:Q4_K_M", "qwen3:4b-instruct-2507-q4_K_M"]


def smi(fields):
    out = subprocess.run(["nvidia-smi", f"--query-gpu={fields}", "--format=csv,noheader,nounits"], capture_output=True, text=True, check=True)
    return out.stdout.strip().split(", ")


def ask(model, reply):
    body = {"model": model, "messages": [{"role": "user", "content": "Write five sentences about trees."}], "stream": False, "options": {"seed": 1, "num_predict": 60}}
    request = urllib.request.Request(URL, json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=300) as answer:
        reply.update(json.load(answer))


target = Path(__file__).parent / sys.argv[1]
if target.exists():
    raise SystemExit(f"{target.name} exists. Pick another name.")

result = {"models": {}}
for model in MODELS:
    reply, samples = {}, []
    worker = threading.Thread(target=ask, args=(model, reply))
    worker.start()
    while worker.is_alive():
        samples.append([float(x) for x in smi("clocks.sm,power.draw,utilization.gpu")])
        worker.join(1)
    busy = [s for s in samples if s[2] > 90]
    result["models"][model] = {
        "tokens_per_second": round(reply["eval_count"] / (reply["eval_duration"] / 1e9), 1),
        "highest_clock_mhz_while_busy": max(s[0] for s in busy),
        "highest_power_watts_while_busy": max(s[1] for s in busy),
    }
result["card_max_clock_mhz"] = float(smi("clocks.max.sm")[0])
report = subprocess.run(["nvidia-smi", "-q", "-d", "POWER"], capture_output=True, text=True, check=True).stdout
for name, key in [("Current Power Limit", "power_limit_watts_now"), ("Default Power Limit", "power_limit_watts_default")]:
    result[key] = float(next(line for line in report.splitlines() if name in line and "N/A" not in line).split(":")[1].split()[0])
text = json.dumps(result, indent=2) + "\n"
target.write_text(text)
print(text)
