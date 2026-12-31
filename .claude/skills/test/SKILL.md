---
name: test
description: Plan and run a test on this computer after the owner picked an idea. Usage - /test does an expert prompt help
---

Idea: $ARGUMENTS

1. Make a branch `test/<date>-<name>` from an up-to-date `main`. The date is the Thursday of publication.
2. Ask the `tester` agent for the plan only. Show the owner the plan in simple words: what we compare, on which models, how many questions, how long it takes, what it downloads. Ask for a yes.
3. After the yes, ask the `tester` agent to run it.
4. Show the owner the answer, the main numbers, 3 raw examples and the weak points. Ask: accept, change, or drop?
5. Record the decision, log the run and commit the lab folder. Don't write the article yet.
