---
name: news-write
description: Write the news article from a draft the owner has approved, check it and open a pull request. Usage - /news-write 2027-01-03
---

Issue: $ARGUMENTS

1. Open `logs/news/$ARGUMENTS.md`. If the owner hasn't approved it in this conversation or in that file, stop and ask.
2. Set the status to approved and note the owner's changes in `logs/decisions.md`.
3. Make a branch `news/$ARGUMENTS` from an up-to-date `main`.
4. Ask the `writer` agent for the article, with category `this-week` and the issue date. At most 600 words, in simple English, following "News" and "Sources and claims" in `docs/STYLE.md`: every claim linked to its source, maker's scores named as claims, 2 real answers if we did a quick try of a model, a "Sources" list and the line about mistakes at the end.
5. Ask the `checker` agent to check it. Save its report as `logs/checks/<slug>.md`. Have the writer fix every "must fix", then check again. After 2 rounds, stop and show what is left.
6. Run the checks in `CLAUDE.md`, log the run, commit, push the branch and open a pull request with the checker's verdict in the description.
7. Tell the owner: the link, the verdict, and that it goes live when they merge it on Sunday at 11:00.
