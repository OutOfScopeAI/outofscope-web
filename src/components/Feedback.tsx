/**
 * "Was this useful?" Each answer is a link to its own page, so the votes show up per article
 * as page views in Vercel Web Analytics. That works on the free plan and sets no cookies.
 */
export default function Feedback({ slug, title }: { slug: string; title: string }) {
  return (
    <aside className="feedback">
      <h2>Was this useful?</h2>
      <p>
        <a className="answer" href={`/feedback/${slug}/yes`} rel="nofollow">
          Yes
        </a>
        <a className="answer" href={`/feedback/${slug}/no`} rel="nofollow">
          No
        </a>
      </p>
      <p>
        Did we get something wrong?{" "}
        <a href={`mailto:hello@outofscope.ai?subject=${encodeURIComponent(title)}`}>Tell us</a> and we will fix it.
      </p>
    </aside>
  );
}
