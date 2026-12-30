import type { Metadata } from "next";
import Process from "@/components/Process";
import Services from "@/components/Services";
import WorkCTA from "@/components/WorkCTA";

export const metadata: Metadata = {
  title: "Work with us",
  description: "AI usage reviews, local LLM deployment, AI roadmaps, pilot projects and team training from Out of Scope AI Labs.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 className="pageTitle">Work with us</h1>
        <p className="sectionLead">
          We take AI projects from the first question to a system your team can run and measure.
        </p>
        <Services />

        <h2 className="sectionTitle" style={{ marginTop: 56 }}>
          How a project runs
        </h2>
        <Process />

        <h2 className="sectionTitle" style={{ marginTop: 56 }}>
          What you can expect
        </h2>
        <ul className="bullets">
          <li>
            <span className="bTitle">Clear metrics.</span> We agree on what success means before we start.
          </li>
          <li>
            <span className="bTitle">Visible risks.</span> You see the security, cost, data quality and
            maintenance risks as we find them.
          </li>
          <li>
            <span className="bTitle">Tested claims.</span> Every result is compared with a baseline and reported.
          </li>
        </ul>

        <WorkCTA />
      </div>
    </section>
  );
}
