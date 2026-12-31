---
name: share
description: After an article is live, check the page and hand over the LinkedIn and X texts. Usage - /share expert-prompt
disable-model-invocation: true
---

Article: $ARGUMENTS

1. Check that `https://outofscope.ai/blog/$ARGUMENTS` opens and shows the right title and share image. If not, stop and say what is wrong.
2. Show the two texts from `logs/social/$ARGUMENTS.md`, ready to copy, with the link.
3. Don't post. The owner posts, then gives you the two links. Save them in the same file and log the run.
