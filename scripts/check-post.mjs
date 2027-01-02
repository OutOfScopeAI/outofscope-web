// Usage: npm run check:post <slug>
// Checks what a script can check. The checker agent and the owner do the rest.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const slug = process.argv[2];
const file = path.join("content/blog", `${slug}.mdx`);
if (!slug || !fs.existsSync(file)) {
  console.error(`No article at ${file}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const { data, content } = matter(fs.readFileSync(file, "utf8"));

const topics = [...fs.readFileSync("src/lib/topics.ts", "utf8").matchAll(/^ {2}"?([a-z-]+)"?: \{/gm)].map((m) => m[1]);
for (const field of ["title", "description", "date"]) if (!data[field]) errors.push(`Missing "${field}"`);
if (!topics.includes(data.category)) errors.push(`Unknown category "${data.category}". Use: ${topics.join(", ")}`);

const text = content
  .replace(/```[\s\S]*?```/g, " ")
  .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
  .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
// The list under "## Sources" doesn't count towards the limit
const counted = text.replace(/^## Sources[ \t]*\n(?:[ \t]*\n|- .*(?:\n|$))*/m, "");
const words = counted.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const limit = data.category === "this-week" ? 600 : 1000;
if (words > limit) errors.push(`${words} words, the limit is ${limit}`);
if (/^# /m.test(content)) errors.push("Start sections with ##. The site adds the title");

for (const [, alt, src] of content.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)) {
  if (!alt.trim()) errors.push(`No alt text: ${src}`);
  if (src.startsWith("/") && !fs.existsSync(path.join("public", src))) errors.push(`Missing picture: public${src}`);
}

if (["questions", "open-models"].includes(data.category)) {
  const lab = path.join("lab", String(data.lab));
  if (!data.lab) errors.push('A test article needs "lab" with the name of its folder');
  for (const f of data.lab ? ["plan.md", "run.py", "results.csv", "summary.json", "environment.txt"] : [])
    if (!fs.existsSync(path.join(lab, f))) errors.push(`Missing ${lab}/${f}`);

  if (data.lab && fs.existsSync(path.join(lab, "summary.json"))) {
    const known = (fs.readFileSync(path.join(lab, "summary.json"), "utf8").match(/\d+(\.\d+)?/g) ?? []).map(Number);
    const near = (n, digits) => known.some((k) => [k, k * 100].some((v) => Number(v.toFixed(digits)) === n));
    const odd = (text.match(/\d+(?:,\d{3})*(?:\.\d+)?/g) ?? []).filter((raw) => {
      const clean = raw.replaceAll(",", "");
      return !near(Number(clean), clean.split(".")[1]?.length ?? 0);
    });
    if (odd.length) warnings.push(`Numbers not in summary.json, check by hand: ${[...new Set(odd)].join(", ")}`);
  }
}

const links = [...new Set([...content.matchAll(/(?<!!)\[[^\]]*\]\((https?:[^)\s]+)/g)].map((m) => m[1]))];
await Promise.all(
  links.map(async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { "user-agent": "Mozilla/5.0" } });
      if (res.status === 404 || res.status === 410) errors.push(`Dead link (${res.status}): ${url}`);
      else if (!res.ok) warnings.push(`Open by hand (${res.status}): ${url}`);
    } catch {
      warnings.push(`Couldn't open, check by hand: ${url}`);
    }
  })
);

console.log(`${file}: ${words} words, about ${Math.max(1, Math.round(words / 200))} min, ${links.length} links`);
warnings.forEach((w) => console.log(`  look at: ${w}`));
errors.forEach((e) => console.log(`  FIX: ${e}`));
if (!errors.length) console.log("  OK");
process.exit(errors.length ? 1 : 0);
