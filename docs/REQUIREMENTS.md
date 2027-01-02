# Requirements

## Aim

OOS Labs tries AI models and ideas, measures what happens, and explains it to people who are curious about AI but haven't started yet.

## The week (Stockholm time)

| Day | What happens | Who |
|---|---|---|
| Saturday | Draft of Sunday's news, and the top 3 ideas for the next test | Agents |
| Saturday | Approve the news, pick one idea | Owner |
| Sunday 11:00 | News goes live | Owner merges |
| Monday | Test runs on the owner's computer | Tester |
| Tuesday | Article, charts and social texts, then the check | Writer, Checker |
| Wednesday | Read the test article | Owner |
| Thursday 11:00 | Test article goes live, short posts on LinkedIn and X | Owner merges and posts |
| Friday | Save the week's numbers | Owner, Claude |

## News

- Once a week: draft on Saturday, published on Sunday at 11:00. It covers the last 7 days.
- The rule: "Our Sunday news is about the open-source AI ecosystem: new open models, tools for running them, licenses and trends. We skip scandals, hacks and closed models."
- Written only after the owner says yes.
- One main story and 2 or 3 short items. At most 600 words, about 3 minutes, in simple English.
- A quick try of a model is a small part of the article. Show 2 real answers and say it is a quick try, not a test. If it fails, say so.
- Scores from a model's maker are claims. Say who said them.
- Every claim links to its source. The article ends with a list of sources and the line about mistakes, see `docs/STYLE.md`.

## Ideas

- Kept in the private logs.
- Three each week: a question to test or an open model to try. Each one linked to recent news where possible.
- The owner picks. A rejected idea is kept in the log.

A good idea passes three checks:
1. The answer isn't obvious.
2. We can measure it.
3. A beginner can use the result.

## Test article

- One per week, on Thursday. At most 5 minutes to read (1,000 words).
- Order: question, why it might work, what we did, what happened (with a chart), what this means for you, try it yourself, under the hood.
- The main text has no jargon. "Under the hood" holds the ML background, exact model, settings and a link to the code.
- Results are true for the models we tested. Say so.

## Check

A separate agent that didn't write the article checks every link, number and claim. The owner sees its report before deciding.

## Publishing

- The owner's merge is the only approval.
- LinkedIn and X get a short text with the main result and the link.

## Measuring

Every week: visitors, readers per article, Yes and No votes, LinkedIn and X impressions and clicks, comments and replies.

## Not in version 1

Videos, an email list, the home assistant, posting without approval.
