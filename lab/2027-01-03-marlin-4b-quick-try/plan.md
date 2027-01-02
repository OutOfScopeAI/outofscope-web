# Quick try: Marlin-4B on a laptop

**This is a quick try, not a test.** Two questions, one model, one run. It can show that the model runs here and how fast. It can't show how good the model is.

## What we want to know

1. Does the compressed version of Marlin-4B run in Ollama on this laptop?
2. How much graphics memory does it use, and how fast does it write?
3. What do two real answers look like?

## Model and settings

- `hf.co/SimeronAI/Marlin-4B:Q4_K_M`, 2.74 GB, Apache-2.0
- The maker's own settings, which Ollama reads with the model: system prompt, temperature 0, context 16,384. Thinking is left on, as it is by default.
- Seed 1, at most 8,192 tokens per answer. Every question is a new chat.
- No code from the maker is run.

## Questions and pass rules, written before the model saw them

1. "A jacket costs 80 euros. It is 25% off. At the till I also use a voucher for 10 euros. How much do I pay?"
   Pass: the final amount is 50 euros (80 minus 20 is 60, minus 10 is 50).
2. "My houseplant has yellow leaves and the soil is always wet. What is the most likely cause, and what should I do? Answer in exactly two sentences."
   Pass: names too much water or poor drainage as the cause, says to water less or let the soil dry, and has exactly two sentences.

Both answers are shown in the article, whatever they are. We read and score them by hand, because there are only two.

## What we measure

- Graphics memory from `nvidia-smi`: before loading, after loading, and the highest value during the run, sampled four times a second
- Speed: tokens per second, as reported by Ollama, including the thinking
- Seconds from question to finished answer
- One unscored message, "Say hello.", is sent first to load the model

Each question is asked once. No retries, and no changes after seeing the answers.

## After the run

To be filled in.
