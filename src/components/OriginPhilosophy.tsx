import Image from "next/image";

export default function OriginPhilosophy() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <div style={{ paddingTop: 10 }}>
          <h1 className="pageTitle">Origin &amp; Philosophy</h1>

          <div style={{ height: 18 }} />

          <h2 className="h2">Why Out of Scope?</h2>
          <p className="p">
            Out of Scope AI Labs (OOS) was founded to turn theory into scalable, production-grade systems,
            both when building AI products and when bringing AI into existing business processes.
          </p>
          <p className="p">
            The name comes from how we want to work: stepping outside standard approaches and reasoning
            about hard problems in ways people don&apos;t expect.
          </p>

          <div style={{ height: 22 }} />

          <h2 className="h2">Intelligence Beyond Boundaries</h2>
          <p className="p">
            For us, intelligence is a system&apos;s capacity to make decisions on its own. How well a single
            model predicts is only one part of that.
          </p>

          <ul className="bullets">
            <li>
              <span className="bTitle">Analytical approach.</span>{" "}
              We use evidence to pick the architecture that fits the problem, whether or not it is popular.
            </li>
            <li>
              <span className="bTitle">Whole systems.</span>{" "}
              We design AI models as part of the backbone of your business, not as separate tools.
            </li>
            <li>
              <span className="bTitle">Vibe &amp; Precision.</span>{" "}
              New vibe coding tools make us fast. Engineering discipline keeps us precise.
            </li>
          </ul>

          <div style={{ height: 22 }} />

          <h2 className="h2">Founder &amp; Lead Researcher</h2>
          <p className="p">
            Out of Scope combines academic rigor with the flexibility of an independent lab.
          </p>

          <div className="signature">
            <div className="sigName"> Dr. Yunus Can Bilge </div>
            <div className="sigRole">Founder &amp; Lead Researcher</div>
          </div>

          <p style={{ margin: "24px 0 0" }}>
            <a href="mailto:hello@outofscope.ai" className="btn btnSolid">
              Email us
            </a>
          </p>

          <div style={{ height: 34 }} />

          {/* Minimal logo touch */}
          <div style={{ display: "flex", justifyContent: "center", opacity: 0.55 }}>
            <Image src="/logo.png" alt="OOS" width={42} height={42} />
          </div>

          <div style={{ marginTop: 24, textAlign: "center", fontSize: 14 }}>
            <a href="https://www.youtube.com/@OutOfScopeAILabs" target="_blank">YouTube</a>
            {" · "}
            <a href="https://www.linkedin.com/company/out-of-scope-ai-labs" target="_blank">LinkedIn</a>
            {" · "}
            <a href="https://x.com/oosailabs" target="_blank">X</a>
        </div>
          
        </div>
      </div>
    </section>
  );
}