import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Share image used by LinkedIn, X and others. */
export function ogImage({ kicker, title, line }: { kicker: string; title: string; line?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          color: "#0a0a0a",
          padding: 72,
          borderBottom: "14px solid #7c3aed",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#7c3aed" }}>{kicker}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 60 ? 60 : 76,
              lineHeight: 1.08,
              letterSpacing: -2,
            }}
          >
            {title}
          </div>
          {line ? <div style={{ display: "flex", fontSize: 32, color: "#5b5b5b" }}>{line}</div> : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#5b5b5b" }}>
          <div style={{ display: "flex" }}>Out of Scope AI Labs</div>
          <div style={{ display: "flex" }}>outofscope.ai</div>
        </div>
      </div>
    ),
    ogSize
  );
}
