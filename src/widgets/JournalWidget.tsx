import { Link } from "react-router-dom";
import { ChevronRight, NotebookPen } from "lucide-react";
import posts from "virtual:journal-index";
import { formatPostDate } from "@/lib/postDate";

/** Home-screen widget: the newest journal entry, plus the two before it. */
export function JournalWidget() {
  const [latest, ...rest] = posts;
  const earlier = rest.slice(0, 2);

  return (
    <article className="widget journal-widget" aria-label="Journal: latest entries">
      <div className="gh-head">
        <span className="journal-widget-icon t-journal" aria-hidden="true">
          <NotebookPen size={13} strokeWidth={2.2} />
        </span>
        <p className="widget-kicker">Journal</p>
      </div>

      {latest ? (
        <Link className="journal-widget-latest" to={`/journal/${latest.slug}`}>
          <span className="journal-widget-meta">
            <time dateTime={latest.date}>{formatPostDate(latest.date)}</time>
            {latest.mood ? <span aria-hidden="true">{latest.mood}</span> : null}
            {latest.draft ? <span className="chip journal-draft">Draft</span> : null}
          </span>
          <span className="journal-widget-title">{latest.title}</span>
          <span className="journal-widget-summary">{latest.summary}</span>
        </Link>
      ) : (
        <p className="journal-widget-empty">First entry coming soon.</p>
      )}

      {earlier.length ? (
        <p className="widget-kicker journal-widget-earlier" id="journal-widget-earlier">
          Earlier
        </p>
      ) : null}
      {earlier.length ? (
        <ul className="gh-list" aria-labelledby="journal-widget-earlier">
          {earlier.map((p) => (
            <li key={p.slug}>
              <Link to={`/journal/${p.slug}`}>
                <span className="journal-widget-dot" aria-hidden="true" />
                <span className="gh-name">
                  {p.title}
                  {p.draft ? <span className="gh-fork">draft</span> : null}
                </span>
                <time className="gh-when" dateTime={p.date}>
                  {formatPostDate(p.date)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <Link className="gh-foot" to="/journal">
        <span>
          <strong>{posts.length}</strong> {posts.length === 1 ? "entry" : "entries"}
        </span>
        <span className="gh-foot-link">
          Open Journal <ChevronRight size={13} />
        </span>
      </Link>
    </article>
  );
}
