// What OOS publishes. A post joins one with `category: "<key>"` in its frontmatter.
export const TOPICS = {
  sunday: {
    name: "Out of Scope Sunday",
    short: "One short issue a week: a model, a repo, a paper, a use case, and a story most people missed.",
    outlineTitle: "What is in each issue",
    outline: [
      "A new model, and who should care about it",
      "A repo worth trying",
      "A paper, explained in plain words",
      "A company using AI, and what we can learn from it",
      "Out of scope: one story outside the AI news",
    ],
  },
  "using-ai": {
    name: "Using AI Well",
    short: "A practical series on getting better results from AI, for less time and money.",
    outlineTitle: "The series",
    outline: [
      "Where AI helps, and where it wastes time",
      "The right tool and model for each task",
      "Giving AI the context it needs",
      "Checking the results",
      "Lower cost, same quality",
      "Measuring whether it pays off",
    ],
  },
  "local-llm": {
    name: "Local LLM Playbook",
    short: "A step-by-step series on running language models inside your own company.",
    outlineTitle: "The series",
    outline: [
      "Does your company need a local LLM?",
      "How to choose an open-weight model",
      "Hardware: what you need and what it costs",
      "Connecting the model to your documents",
      "Security, privacy and compliance",
      "From pilot to production",
    ],
  },
  "field-notes": {
    name: "Field Notes",
    short: "AI use cases up close: what gets deployed, what breaks, and what it takes to reach production.",
    outlineTitle: "",
    outline: [] as string[],
  },
} as const;

export type TopicKey = keyof typeof TOPICS;

export const TOPIC_KEYS = Object.keys(TOPICS) as TopicKey[];

export function isTopic(value: unknown): value is TopicKey {
  return typeof value === "string" && value in TOPICS;
}
