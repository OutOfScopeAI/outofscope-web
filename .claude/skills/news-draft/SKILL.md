---
name: news-draft
description: Collect AI news since the last issue and make a short draft for the owner to approve. Run on Tuesday and Saturday.
---

1. Work out the issue date: the next Wednesday or Sunday. The period starts the day after the previous issue's draft in `logs/news/`, or 4 days ago if there is none.
2. Ask the `scout` agent for the most discussed stories in that period.
3. Save `logs/news/<issue date>.md`: `Status: waiting for approval`, then one main story and up to 4 short ones. For each: 2 to 3 sentences, why it matters to a beginner, the link, and anything we couldn't confirm.
4. Show the draft to the owner and ask: which stories stay, which go, and is there an opinion to add?

Don't write the article yet. If there was little news, say so and suggest skipping this issue. Log the run.
