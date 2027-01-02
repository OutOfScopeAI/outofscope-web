---
name: news-draft
description: Collect the last 7 days of news about open-source AI, and make a short draft for the owner to approve. Run on Saturday.
---

1. Work out the issue date: always the next Sunday. The period is the last 7 days, including today.
2. Ask the `scout` agent for news in that period about open-source AI: new open models, tools for running them, licenses and trends. No scandals, hacks or closed models. Tell it not to repeat stories from earlier issues unless something changed.
3. Save `logs/news/<issue date>.md`: `Status: waiting for approval`, then one main story and 2 or 3 short items. For each: 2 to 3 sentences, the maker, date, license and download size from the official page, what computer it needs, what doesn't work, the link, and anything we couldn't confirm. Scores from a model's maker are claims: say who said them.
4. Show the draft to the owner and ask: which items stay, which go, and is there an opinion to add?

Don't write the article yet. If there was little news, say so and suggest skipping this issue. Log the run.
