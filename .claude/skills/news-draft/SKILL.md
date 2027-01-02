---
name: news-draft
description: Collect AI news since the last issue and make a short draft for the owner to approve. Run on Saturday.
---

1. Work out the issue date: always the next Sunday. The period is the last 7 days, including today.
2. Ask the `scout` agent for the most discussed stories in that period about open models and running AI yourself, and at most one big general AI story. Tell it not to repeat stories from earlier issues unless something changed.
3. Save `logs/news/<issue date>.md`: `Status: waiting for approval`, then one main story and up to 4 short ones, with at most one general story among them. For each: 2 to 3 sentences, why it matters to a beginner, the link, and anything we couldn't confirm.
4. Show the draft to the owner and ask: which stories stay, which go, and is there an opinion to add?

Don't write the article yet. If there was little news, say so and suggest skipping this issue. Log the run.
