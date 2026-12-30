import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Share image used by LinkedIn, X and others. */
export function ogImage(title: string) {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file));
  const logo = `data:image/png;base64,${read("src/lib/oos-logo.png").toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 56px 0 64px", backgroundColor: "#230c2c", color: "#fff" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div style={{ display: "flex", fontSize: title.length > 60 ? 62 : 76, lineHeight: 1.08, letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 36, fontSize: 30, color: "#d9a8e8" }}>Out of Scope AI Labs</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={340} height={335} />
      </div>
    ),
    {
      ...ogSize,
      fonts: [{ name: "Schibsted Grotesk", data: read("src/fonts/schibsted-grotesk-700.ttf"), weight: 700 }],
    }
  );
}
