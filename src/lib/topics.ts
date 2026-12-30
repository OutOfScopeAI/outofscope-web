// What Out of Scope publishes. A post joins one with `category: "<key>"` in its frontmatter.
// A topic gets its own page once it has a published post.
export const TOPICS = {
  questions: {
    name: "Questions",
    short: "One simple question about AI, one test, one answer.",
  },
  "open-models": {
    name: "Open models",
    short: "Free AI models you can run yourself: what they do, and how well.",
  },
  "this-week": {
    name: "News",
    short: "What is new in AI, and what it means for you.",
  },
  "field-notes": {
    name: "Notes",
    short: "Shorter pieces about AI and how people use it.",
  },
} as const;

export type TopicKey = keyof typeof TOPICS;

export function isTopic(value: unknown): value is TopicKey {
  return typeof value === "string" && value in TOPICS;
}
