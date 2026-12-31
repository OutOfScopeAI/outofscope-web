---
name: ideas
description: Suggest the top 3 questions or open models for the next test, based on recent news. Run on Saturday.
---

1. Read the last 4 files in `logs/news/` and all of `logs/ideas/`. Read `logs/numbers.csv` to see what readers liked.
2. Ask the `scout` agent for what people are asking or arguing about now. Think of at least 8 ideas, then keep the best 3. Include at least one question and one open model.
3. Leave out ideas that fail one of the three checks in `docs/REQUIREMENTS.md`, or that we already did.
4. Save `logs/ideas/<date>.md` and show it. For each idea:
   - The title a reader would see
   - Why now, with the link
   - The ML idea it teaches
   - How we would measure it, and what computer it needs
   - Our honest guess of the result, and how it could fail
5. Say which one you would pick and why. Ask the owner to choose.
6. Write the choice and the reason in the same file and in `logs/decisions.md`. Log the run.
