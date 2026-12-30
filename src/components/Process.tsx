const steps = [
  { title: "Define the problem", desc: "Target KPIs, scope limits and success criteria we can measure." },
  { title: "Check data and risk", desc: "Find data, security, cost and quality problems early." },
  { title: "Run a pilot", desc: "A fast trial against a baseline, then improve and measure again." },
  { title: "Plan production", desc: "MLOps, monitoring, a rollback strategy and maintenance that lasts." },
];

export default function Process() {
  return (
    <ol className="steps">
      {steps.map((s) => (
        <li key={s.title}>
          <h3 className="editorialTitle" style={{ margin: 0 }}>
            {s.title}
          </h3>
          <p className="editorialDesc" style={{ margin: "4px 0 0" }}>
            {s.desc}
          </p>
        </li>
      ))}
    </ol>
  );
}
