---
name: article
description: Write, check and open a pull request for a test article. Usage - /article 2027-01-07-expert-prompt
---

Lab folder: `lab/$ARGUMENTS`

1. Stop if `summary.json` is missing or the owner hasn't accepted the results.
2. Ask the `writer` agent for the article, the charts and the social texts.
3. Ask the `checker` agent to check them. Save its report as `logs/checks/<slug>.md`. Have the writer fix every "must fix", then check again. After 2 rounds, stop and show what is left.
4. Run the checks in `CLAUDE.md`, log the run, commit, push the branch and open a pull request. The description has the result in one sentence, the checker's verdict and what wasn't checked.
5. Give the owner the link and the social texts, and ask them to read the article in the preview.
