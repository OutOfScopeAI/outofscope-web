const services = [
  {
    title: "AI usage review",
    desc: "We look at how your team uses AI today, find what wastes time or money, and show you what to change.",
  },
  {
    title: "Local LLM deployment",
    desc: "Model choice, hardware sizing, monitoring and rollback, on servers you control.",
  },
  {
    title: "AI roadmap",
    desc: "From business goal to data, use case and success metrics, written down as a clear plan.",
  },
  {
    title: "Pilot project",
    desc: "A quick prototype, a controlled experiment, a measurement report and a plan for production.",
  },
  {
    title: "Team training",
    desc: "For managers and engineers: LLMs, data, security, cost and turning models into products.",
  },
];

export default function Services() {
  return (
    <div style={{ borderTop: "1px solid var(--border)" }}>
      {services.map((s) => (
        <div key={s.title} className="serviceRow">
          <h3 className="editorialTitle" style={{ margin: 0 }}>
            {s.title}
          </h3>
          <p className="editorialDesc" style={{ margin: 0 }}>
            {s.desc}
          </p>
        </div>
      ))}
    </div>
  );
}
