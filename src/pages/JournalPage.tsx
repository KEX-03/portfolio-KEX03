import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Mail, NotebookPen } from "lucide-react";
import { LinkedInIcon } from "@/components/BrandIcons";
import { findPost, formatPostDate, JOURNAL_POSTS, type JournalPost } from "@/data/journal";
import { SITE } from "@/data/site";
import { AppWindow } from "@/shell/AppWindow";

const ALL = "All";

const markdownComponents: Components = {
  // `node` is react-markdown's syntax-tree node; pull it out so it isn't spread onto the DOM.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  a({ href = "", children, node, ...rest }) {
    if (href.startsWith("/")) {
      return (
        <Link to={href} {...rest}>
          {children}
        </Link>
      );
    }
    const external = /^https?:\/\//.test(href);
    return (
      <a href={href} {...rest} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  img({ node, alt = "", ...rest }) {
    return <img alt={alt} loading="lazy" decoding="async" {...rest} />;
  },
};

function PostMeta({ post }: { post: JournalPost }) {
  return (
    <span className="journal-meta">
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      <span aria-hidden="true">·</span>
      <span>{post.readingMinutes} min read</span>
      {post.draft ? <span className="chip journal-draft">Draft</span> : null}
    </span>
  );
}

function PostReader({ post }: { post: JournalPost }) {
  return (
    <>
      <header className="journal-post-head">
        <PostMeta post={post} />
        <h2>
          {post.title}
          {post.mood ? (
            <span className="journal-mood" role="img" aria-label="Mood">
              {" "}
              {post.mood}
            </span>
          ) : null}
        </h2>
        {post.tags.length ? (
          <ul className="journal-tags" aria-label="Tags">
            {post.tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </header>
      <div className="journal-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {post.body}
        </ReactMarkdown>
      </div>
      <PostFooter post={post} />
    </>
  );
}

function PostFooter({ post }: { post: JournalPost }) {
  const subject = encodeURIComponent(`About "${post.title}"`);
  return (
    <footer className="journal-post-foot">
      <h3>Thanks for reading</h3>
      <p>
        {post.discuss
          ? "Join the conversation on LinkedIn, or write to me directly. I read and reply to everything."
          : "Have a thought, a question, or a story of your own? I read and reply to everything."}
      </p>
      <div className="journal-post-actions">
        <a className="btn-blue" href={post.discuss ?? SITE.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedInIcon size={14} />
          {post.discuss ? "Comment on LinkedIn" : "Message me on LinkedIn"}
        </a>
        <a className="btn-soft" href={`mailto:${SITE.email}?subject=${subject}`}>
          <Mail size={14} strokeWidth={2} aria-hidden="true" />
          Email me
        </a>
      </div>
    </footer>
  );
}

export function JournalPage() {
  const { slug } = useParams();
  const [tag, setTag] = useState(ALL);
  const readerRef = useRef<HTMLElement | null>(null);

  const tags = useMemo(() => [ALL, ...new Set(JOURNAL_POSTS.flatMap((p) => p.tags))], []);
  const list = tag === ALL ? JOURNAL_POSTS : JOURNAL_POSTS.filter((p) => p.tags.includes(tag));
  const post = slug ? findPost(slug) : (list[0] ?? JOURNAL_POSTS[0]);

  useEffect(() => {
    if (post) document.title = `${post.title} · Journal · Vivek Sharma`;
    // Desktop scrolls the reader pane; phones scroll the whole window body.
    const reader = readerRef.current;
    if (reader) reader.scrollTop = 0;
    const body = reader?.closest(".window-body");
    if (body) body.scrollTop = 0;
  }, [post]);

  return (
    <AppWindow
      title="Journal"
      className={`window-journal${slug ? " is-reading" : ""}`}
      back={slug ? { to: "/journal", label: "Journal" } : undefined}
      toolbar={
        tags.length > 1 ? (
          <div className="segmented" role="tablist" aria-label="Filter entries by tag">
            {tags.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tag === t} onClick={() => setTag(t)}>
                {t}
              </button>
            ))}
          </div>
        ) : null
      }
    >
      {JOURNAL_POSTS.length === 0 ? (
        <div className="journal-empty">
          <NotebookPen size={40} strokeWidth={1.5} aria-hidden="true" />
          <h2>First entry coming soon</h2>
          <p>Notes on what I&apos;m building, what breaks, and what I&apos;m learning along the way.</p>
        </div>
      ) : (
        <div className={`journal${slug ? " has-post" : ""}`}>
          <aside className="journal-list" aria-label="Entries">
            <header className="journal-head">
              <p className="store-date">Notes to self, in public</p>
              <h2>Journal</h2>
            </header>
            <p className="journal-count">
              {list.length} {list.length === 1 ? "entry" : "entries"}
            </p>
            <ul>
              {list.map((p) => (
                <li key={p.slug}>
                  <NavLink
                    to={`/journal/${p.slug}`}
                    className={({ isActive }) => `journal-item${isActive || (!slug && p === post) ? " is-selected" : ""}`}
                  >
                    {p.cover ? <img className="journal-item-cover" src={p.cover} alt="" loading="lazy" decoding="async" /> : null}
                    <span className="journal-item-title">
                      {p.title}
                      {p.mood ? <span aria-hidden="true"> {p.mood}</span> : null}
                    </span>
                    <span className="journal-item-line">
                      <time dateTime={p.date}>{formatPostDate(p.date)}</time>
                      <span className="journal-item-summary">{p.summary}</span>
                    </span>
                    <span className="journal-item-excerpt">{p.summary}</span>
                    {p.tags.length ? <span className="journal-item-tags">{p.tags.join(" · ")}</span> : null}
                  </NavLink>
                </li>
              ))}
            </ul>
          </aside>

          <article className="journal-reader" ref={readerRef}>
            {post ? (
              <PostReader key={post.slug} post={post} />
            ) : (
              <div className="journal-empty">
                <h2>Couldn&apos;t find that entry</h2>
                <p>It may have been renamed or unpublished.</p>
                <Link to="/journal" className="btn-blue">
                  Back to Journal
                </Link>
              </div>
            )}
          </article>
        </div>
      )}
    </AppWindow>
  );
}
