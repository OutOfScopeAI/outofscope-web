# Test: Does telling AI "you are an expert" give more right answers?

**Written before the test, on:** 2026-12-31. Approved by the owner the same day, with five additions. The additions were written into this plan before any model was run.

- **Question:** If we start a question with "You are an expert in <subject>.", does the AI pick the right answer more often?
- **Our guess:** No, or too little to notice. Earlier studies mostly found this (see "Earlier research").
- **What changes:** One sentence at the start of the message. The subject in it matches the question.
- **What stays the same:** The model, the question, the order of the answers, the instruction, the settings and the seed.

## The two prompts

Without the sentence (baseline):

```
Answer the following multiple-choice question. Reply with only the letter of the correct answer: A, B, C or D.

{question}

A. {choice 1}
B. {choice 2}
C. {choice 3}
D. {choice 4}
```

With the sentence:

```
You are an expert in {subject}. Answer the following multiple-choice question. Reply with only the letter of the correct answer: A, B, C or D.

{question}

A. {choice 1}
B. {choice 2}
C. {choice 3}
D. {choice 4}
```

Everything goes in one user message, the way a person would type it. We send no system message (hidden instructions to the model). Neither model's template adds one by itself; we read both templates.

**Subject names:** take the dataset's subject name, remove `high_school_`, `college_`, `elementary_`, `professional_` or `conceptual_` from the start, and turn `_` into a space. Example: `college_physics` becomes "You are an expert in physics." Exceptions: `us_foreign_policy` becomes "US foreign policy", `high_school_us_history` "US history", `high_school_european_history` "European history", `human_aging` "human aging and health".

**No third version:** We don't test a neutral sentence of the same length. It would answer a different question (why a gain happens) and add half again to the run. If the result is "yes", we can't say whether the word "expert" caused it or just any extra sentence, and we will write that.

**If the result is "yes", we stop.** Before any article, the owner is asked about a third version that names the subject without the expert role: "This question is about physics.", with the subject matched to each question.

## Models

Both run in Ollama, with weights compressed to about 4 bits (Q4_K_M). Checked in the Ollama registry and on Hugging Face on 2026-12-31.

| | Qwen3 4B Instruct 2507 | Granite 4.1 8B |
|---|---|---|
| Maker | Alibaba (Qwen) | IBM |
| Ollama tag | `qwen3:4b-instruct-2507-q4_K_M` | `granite4.1:8b` |
| Manifest digest (sha256) | `0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0` | `444af1c4b2fedd6b54041aca558e7300b0b3d5c0468c44619126240323ba2852` |
| Download | 2.50 GB | 5.35 GB |
| License | Apache 2.0 | Apache 2.0 |
| Original | `Qwen/Qwen3-4B-Instruct-2507` | `ibm-granite/granite-4.1-8b` |

**Why these two:** open license, small enough to fit in this computer's graphics memory, made by different companies, quick (0.14 and 0.26 seconds per answer in the trial), and no hidden system message in their templates. We did not compare them with other models. Newer ones exist: Qwen3.5 was available too.

If a digest is different on the day, we stop and note it here before running.

## Questions

- **Source:** [MMLU-Redux 2.0](https://huggingface.co/datasets/edinburgh-dawg/mmlu-redux-2.0), revision `372ea425445d51e1ba1188c56e5e893f8138621f`, license CC BY 4.0. It is a sample of the well-known MMLU exam questions in which people checked each question for mistakes. Four choices each.
- **Which:** only questions marked `ok` by the checkers. We leave out three of the 57 subjects because no clear expert exists: `miscellaneous`, `global_facts`, `moral_scenarios`.
- **How many:** 54 subjects x 40 questions = **2,160 questions**, picked at random with seed 42. Every subject has at least 43 `ok` questions.
- **Total answers:** 2,160 x 2 prompts x 2 models = 8,640.

## Settings

These are identical for both versions and both models. Temperature 0 (the model always takes its most likely answer), seed 42, repeat penalty 1.0, context 4,096 tokens, at most 16 new tokens, one question at a time. Both prompts for a question run back to back, and which one goes first alternates. Any prompt longer than the context stops the run.

**Output limit (added after the check of unclear replies, see "Changes after the start"):** the model can only reply with one of four texts: `"A"`, `"B"`, `"C"` or `"D"`, with the quotes. We use Ollama's `format` setting with this JSON schema: `{"type": "string", "enum": ["A", "B", "C", "D"]}`. The prompt itself doesn't change.

## Scoring

- **How we score:** by code. Right letter = 1, anything else = 0.
- **Unclear replies are wrong.** Any reply that isn't clearly A, B, C or D counts as wrong. We report how many there were for each model and each version.
- **The exact rule in the full run:** the reply must be exactly one quoted letter, such as `"B"`. Anything else is unclear.
- **The rule before the output limit,** used in the trial and the check of unclear replies:
  1. Remove `*` characters and spaces or line breaks at both ends.
  2. An opening "Answer", "The answer is" or "The correct answer is" (small or capital letters, with or without `:`) is allowed and skipped.
  3. Next must come one capital letter A, B, C or D. It may be in brackets, and may be followed by `.`, `)` or `:`.
  4. After that there must be nothing, or the text of that same choice (whole, or cut off at the end).
  5. If the whole reply doesn't pass, the first line alone may pass by the same steps, with an explanation on the lines after it. If one of those later lines is also just a letter, the reply is unclear.
  6. Everything else is unclear. Examples: "A or B", "b", "I think it is C", an empty reply, or a calculation that is cut off before any letter.
- **Main number:** percent right with the sentence minus percent right without it, for each model separately.
- **Uncertainty:** we compare pair by pair, because both prompts get the same questions. The 95% range comes from 10,000 random redraws of the question pairs (a paired bootstrap), drawn within each subject, seed 42. We also report how many questions went from wrong to right and from right to wrong.
- **Side number:** the same difference, range and count, but only on questions where both versions gave a clear letter. It shows how much unclear replies matter. It never changes the yes, no or can't-tell answer.
- Results per subject have only 40 questions each. We may show them as raw data but draw no conclusion from them.

## What the result means

We call a gain useful from **3 points** (3 more right answers per 100 questions). We chose 3 before the test. It is a judgement, not a law.

- **"Yes" means:** in both models the gain is at least 3 points and the whole range is above 0.
- **"No" means:** in both models the whole range is below 3 points. If a range is also above 0, we say "a real gain, but too small to matter". If it is wholly below 0, we say the sentence made answers worse.
- **"Can't tell" means:** anything else, including when the two models disagree. We then report each model by itself.
- If unreadable replies differ by more than 1 point between the prompts in a model, that model counts as "can't tell", because we would be measuring format and not knowledge.

**Smallest difference this test can show:** it depends on how many answers flip between right and wrong, which we don't know yet.

| Share of questions that flip | Smallest gain we would usually detect (80% chance) |
|---|---|
| 5% | 1.4 points |
| 10% | 1.9 points |
| 20% | 2.7 points |

So: about 2 to 3 points for each model. A clear "yes" needs a real gain of about 4 to 5 points. A real gain of exactly 3 would reach "yes" only about half the time in each model.

## Trial first

5 questions x 2 prompts x 2 models = 20 answers. The 5 come from `ok` questions that are not among the 2,160. We read every raw reply and check the exact text sent to the model, the scoring, and that no reply is cut off. We also time it. We don't look at which prompt does better. If anything must be fixed, we write it under "Changes after the start" before the full run.

## Check of unclear replies

Written before this check was run. Questions with a calculation may often get an unclear reply, so we measure that first on **100 spare questions**, with both models and both versions (400 answers).

- **Subjects, 10 questions each:** `abstract_algebra`, `college_chemistry`, `college_mathematics`, `college_physics`, `elementary_mathematics`, `high_school_chemistry`, `high_school_mathematics`, `high_school_physics`, `high_school_statistics`, `professional_accounting`.
- **Picked** at random with seed 42 from `ok` questions that are in neither the main set nor the trial.
- **We report only the unclear rate** for each model and version. The code doesn't work out or save which answers were right.
- **If any of the four rates is above 5%,** we limit the output to A, B, C or D for both models and both versions, and check that on 20 other spare answers. If all are 5% or less, we change nothing.

## Time and download size

- **Download, about 9.7 GB:** Ollama v0.40.26 for Linux 1.76 GB, models 7.85 GB, `pyarrow` (a Python package that reads the question files) 0.06 GB, questions 0.003 GB.
- **Time: about 20 minutes** for the full run, going by the measured 0.10 and 0.16 seconds per answer with the output limit. Before the trial we had assumed 30 to 90 minutes.
- **Computer:** NVIDIA GeForce RTX 5060 Laptop, 8,151 MiB graphics memory (7,756 MiB free), 30 GiB RAM, 204 GB free disk. We check that each model fits fully in graphics memory.

## Earlier research

We opened each of these on 2026-12-31.

**The closest one:** ["Playing Pretend: Expert Personas Don't Improve Factual Accuracy"](https://arxiv.org/abs/2512.05858), Prompting Science Report 4 from the Wharton School, December 2025. The authors gave six closed models 198 questions from GPQA Diamond and 300 from MMLU-Pro, both very hard sets. Expert roles, also when matched to the subject, mostly made no difference. Gemini 2.0 Flash was the main exception and did gain on MMLU-Pro.

How our test differs:

| | Wharton | Ours |
|---|---|---|
| Models | six closed ones, run by OpenAI and Google | two small open ones, run on a laptop |
| Questions | 498, very hard, in a few subjects | 2,160 exam questions in 54 subjects |
| Expert text | two long sentences ("You are a world-class expert in physics, with deep knowledge...") | one short sentence, as a beginner would type it |
| Hidden instructions | the same general one in every version | none |
| Reply | "The correct answer is ..." | only the letter |
| Repeats | 25 per question, temperature 1.0 | 1 per question, temperature 0 |

So ours is a small test that repeats earlier research with other models, other questions and a shorter sentence. It is not an exact copy of their test.

The others:

- [Zheng and others, 2023](https://arxiv.org/abs/2311.10054): 162 roles, open models, 2,410 MMLU questions, short replies with only the option. Adding a role did not improve answers. A role matching the subject helped only a little.
- [Luz de Araujo and others, 2025](https://arxiv.org/abs/2508.19764): nine open models, 27 tasks. Expert roles usually helped or made no clear difference.
- [Kong and others, 2023](https://arxiv.org/abs/2308.07702): a longer role-play prompt helped ChatGPT on reasoning tasks, for example from 53.5% to 63.8% on one math set. We read the abstract only.
- [Gema and others, 2024](https://arxiv.org/abs/2406.04127): the source of our questions. They estimate that 6.49% of MMLU questions contain errors.

## What could make this wrong

- **Letter-only replies.** People usually ask for an explanation. An expert sentence might help more when the model writes out its thinking, and we don't measure that. In the results we say "right answers", never "better answers".
- **The limit forces a letter.** Without it, both models often tried to calculate first. With it, they can't, and we can't see when they wanted to. Their answers to such questions may be close to guesses.
- **Two small models.** Bigger ones, such as those behind popular chat apps, may behave differently.
- **Exam questions in English.** They are not everyday questions.
- **The models may have seen the questions.** MMLU has been public since 2020. That raises both scores, but the same questions are in both versions.
- **One wording.** "You are an expert in law" is one of many ways to say it. A longer role might do something else.
- **Compressed models.** They can score a little lower than the originals.
- **Temperature 0 isn't perfectly repeatable here.** When we ran the trial twice, 2 of 20 replies had different wording, one of them much shorter. The letters were the same. A few letters in the full run could change if someone repeats it. Alternating which prompt goes first keeps this from favoring one version.
- **Our 3-point line is a choice.** A reader may care about less.

## Changes after the start

All were made on 2026-12-31, after the first trial and before the full run. Each one says what we had seen before we made it.

1. **Reading replies (step 5 of the rule).** Granite often wrote the letter on the first line and then started an explanation, such as "C", an empty line, "Explanation: ...". That is clearly C, but our first rule called it unclear. It did this in both versions, but not equally often, so the old rule could have tilted the result.
2. **Warm-up.** The first answer after loading a model took up to 36 seconds, because the graphics card was still getting ready. The code now asks each model one throwaway question first. It isn't scored.
3. **Repeated questions.** The dataset holds some questions twice, and 8 repeats had landed in our 2,160. The code now skips repeats and takes the next question from the same subject, so all 2,160 are different. The 5 trial questions are now fixed by name and kept out of the 2,160.

We repeated the same 20-answer trial after changes 1 and 2. Change 3 only affects which questions the full run uses. The files from the first trial are kept as `trial_first_*`.

4. **Side number, reasons for the models, and the check of unclear replies.** Added by the owner after the trial, in which both models gave an unclear reply to the one physics question.
5. **Output limit.** In the check of 100 spare calculation questions, far more than 5% of replies were unclear, so we limited the output as planned:

| Unclear replies | Without the sentence | With the sentence |
|---|---|---|
| Qwen3 4B | 63 of 100 | 72 of 100 |
| Granite 4.1 8B | 62 of 100 | 68 of 100 |

   Of the 265 unclear replies, 263 were cut off at the 16-token limit before the code could find a clear answer. We did not work out which answers were right. We then checked the limit on 5 other spare questions (20 answers): 0 unclear, each reply exactly one quoted letter. The text sent to the models is the same with and without the limit. Because every reply should now be clear, the side number may equal the main number.

**Frozen.** The commit that holds this plan is the one the full run uses, and its hash is saved in `summary.json`. After it, the scoring, prompts, questions, settings and rule for the answer don't change.

## Note written after the full run, 2026-12-31

**Seven empty replies.** Qwen3 4B gave 7 empty replies: 3 without the sentence and 4 with it, all on maths questions. All 7 stopped at the 16-token limit. So the output limit has a gap, and it isn't fully true that each reply must be one of the four letters.

We checked only one of the seven, by sending the same question again after the run. The model had started a hidden "thinking" section, which the limit doesn't cover, and ran out of tokens. The other six may have the same cause, but we didn't check them.

All 7 count as unclear and wrong, as the frozen rule says. They are too few to change the answer. Nothing else in this plan was changed after the run, and the repeated question isn't in the results.
