import { useEffect, useMemo, useState } from "react";
import {
  Bookmark, CalendarDays, ChartNoAxesColumnIncreasing, Check, Code2, Compass,
  Ellipsis, Flag, FolderOpen, Heart, ImagePlus, Link2, Lock, MessageCircle,
  Newspaper, Pin, Plus, Repeat2, Search, Send, ShieldCheck, Sparkles, SquarePen,
  Trash2, UserPlus, UsersRound, X, Pencil, EyeOff, VolumeX,
} from "lucide-react";
import { timeAgo, uid, useHub, type Comment, type Community, type Post } from "./store";
import {
  ArtTile, Avatar, BackButton, CodeBlock, Confirm, Dialog, Empty, MediaViewer,
  Menu, ReportDialog, Segmented, Sheet,
} from "./ui";

/* ═══════════ COMPOSER ═══════════ */

export function Composer({ onClose, initialCommunity }: { onClose: () => void; initialCommunity?: string }) {
  const h = useHub();
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("General");
  const [community, setCommunity] = useState(initialCommunity ?? "");
  const [visibility, setVisibility] = useState<Post["visibility"]>("public");
  const [images, setImages] = useState<{ id: string; tone: string; label: string; ratio: number }[]>([]);
  const [code, setCode] = useState<Post["code"] | undefined>();
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeDraft, setCodeDraft] = useState({ language: "python", title: "", code: "" });
  const [poll, setPoll] = useState<{ q: string; options: string[] } | null>(null);
  const [pollOpen, setPollOpen] = useState(false);
  const [link, setLink] = useState<Post["link"] | undefined>();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState({ url: "", title: "" });
  const [preview, setPreview] = useState(false);
  const [err, setErr] = useState("");
  const tones = ["#4d9cff", "#5dd39e", "#aa8cff", "#f2c94c", "#5dd3c5", "#ff6b6b"];
  const topics = ["General", "Python", "JavaScript", "Web Development", "Competitive Programming", "System Design", "AI & Prompt Engineering", "Robotics", "Announcements"];

  const publish = () => {
    const r = h.createPost({
      text, topic, community: community || undefined, visibility,
      images: images.length ? images : undefined, code, link,
      poll: poll ? { q: poll.q, options: poll.options.filter(Boolean).map((label) => ({ label, votes: [] })) } : undefined,
    });
    if (!r.ok) return setErr(r.error);
    onClose();
  };

  return (
    <Dialog title="Create a post" description="Share an idea, a project, a result — or ask a question." onClose={onClose} wide
      footer={<>
        <button className="hq-btn" onClick={() => setPreview((v) => !v)}>{preview ? "Edit" : "Preview"}</button>
        <span style={{ flex: 1 }} />
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={publish}><Send />Publish</button>
      </>}>
      <div style={{ display: "flex", gap: 12 }}>
        <Avatar person={h.me} size={44} />
        <textarea className="hq-textarea" autoFocus rows={5} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="What are you building, learning or wondering about?" style={{ fontSize: 15.5 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, paddingLeft: 56 }}>
        <span className="hq-meta">Visible inside CodeQuest only</span>
        <span className="hq-meta" style={{ color: text.length > 2000 ? "var(--coral)" : undefined }}>{text.length}/2000</span>
      </div>

      {(images.length > 0 || code || poll || link) && (
        <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
          {images.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(images.length, 3)}, 1fr)`, gap: 6 }}>
              {images.map((im) => (
                <div key={im.id} style={{ position: "relative" }}>
                  <ArtTile tone={im.tone} label={im.label} ratio={1.3} />
                  <button className="hq-btn hq-btn--icon hq-btn--sm" style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,.6)", color: "#fff", border: 0 }} onClick={() => setImages((x) => x.filter((y) => y.id !== im.id))} aria-label="Remove image"><X /></button>
                </div>
              ))}
            </div>
          )}
          {code && <div style={{ position: "relative" }}><CodeBlock language={code.language} title={code.title} code={code.code} /><button className="hq-btn hq-btn--sm" style={{ position: "absolute", top: 6, right: 8 }} onClick={() => setCode(undefined)}>Remove</button></div>}
          {poll && <div className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 10 }}><ChartNoAxesColumnIncreasing size={16} style={{ color: "var(--accent)" }} /><span style={{ flex: 1, fontSize: 14 }}>{poll.q} · {poll.options.filter(Boolean).length} options</span><button className="hq-btn hq-btn--sm hq-btn--ghost" onClick={() => setPoll(null)}><X /></button></div>}
          {link && <div className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 10 }}><Link2 size={16} style={{ color: "var(--accent)" }} /><span style={{ flex: 1, fontSize: 14 }}>{link.title}</span><button className="hq-btn hq-btn--sm hq-btn--ghost" onClick={() => setLink(undefined)}><X /></button></div>}
        </div>
      )}

      <div style={{ display: "flex", gap: 4, marginTop: 16, flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 14 }}>
        <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={() => setImages((x) => [...x, { id: uid("i"), tone: tones[x.length % tones.length], label: text.trim().slice(0, 26).toUpperCase() || "PROJECT SNAPSHOT", ratio: 1.5 }])}><ImagePlus />Image</button>
        <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={() => setCodeOpen(true)}><Code2 />Code</button>
        <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={() => setPollOpen(true)}><ChartNoAxesColumnIncreasing />Poll</button>
        <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={() => setLinkOpen(true)}><Link2 />Link</button>
      </div>

      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", marginTop: 16 }}>
        <label><span className="hq-label">Topic</span>
          <select className="hq-select" value={topic} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label><span className="hq-label">Community</span>
          <select className="hq-select" value={community} onChange={(e) => setCommunity(e.target.value)}>
            <option value="">No community</option>
            {h.s.communities.filter((c) => c.membership === "member").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
        <label><span className="hq-label">Visibility</span>
          <select className="hq-select" value={visibility} onChange={(e) => setVisibility(e.target.value as Post["visibility"])}>
            <option value="public">Everyone in the Hub</option><option value="followers">Followers only</option><option value="community">Community only</option>
          </select></label>
      </div>

      {preview && (
        <div style={{ marginTop: 20 }}>
          <span className="hq-label">Preview</span>
          <div className="hq-post">
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <Avatar person={h.me} size={40} />
              <div><b style={{ fontSize: 14.5 }}>{h.me.name}</b><p className="hq-meta">@{h.me.username} · now</p></div>
            </div>
            <p className="hq-post__body" style={{ marginTop: 12 }}>{text || "Your post text appears here."}</p>
          </div>
        </div>
      )}
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 12 }}>{err}</p>}

      {codeOpen && (
        <Dialog title="Attach code" onClose={() => setCodeOpen(false)}
          footer={<>
            <button className="hq-btn" onClick={() => setCodeOpen(false)}>Cancel</button>
            <button className="hq-btn hq-btn--primary" onClick={() => { if (!codeDraft.code.trim()) return; setCode({ ...codeDraft, title: codeDraft.title || "Snippet" }); setCodeOpen(false); }}>Attach</button>
          </>}>
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
            <label><span className="hq-label">Language</span><select className="hq-select" value={codeDraft.language} onChange={(e) => setCodeDraft({ ...codeDraft, language: e.target.value })}>{["python", "javascript", "typescript", "css", "html", "sql"].map((l) => <option key={l}>{l}</option>)}</select></label>
            <label><span className="hq-label">Title</span><input className="hq-input" value={codeDraft.title} onChange={(e) => setCodeDraft({ ...codeDraft, title: e.target.value })} /></label>
          </div>
          <label style={{ display: "block", marginTop: 12 }}><span className="hq-label">Code</span><textarea className="hq-textarea hq-mono" rows={8} value={codeDraft.code} onChange={(e) => setCodeDraft({ ...codeDraft, code: e.target.value })} style={{ fontSize: 13 }} /></label>
        </Dialog>
      )}
      {pollOpen && <PollEditor onClose={() => setPollOpen(false)} onSave={(p) => { setPoll(p); setPollOpen(false); }} />}
      {linkOpen && (
        <Dialog title="Attach a link" onClose={() => setLinkOpen(false)}
          footer={<>
            <button className="hq-btn" onClick={() => setLinkOpen(false)}>Cancel</button>
            <button className="hq-btn hq-btn--primary" onClick={() => {
              if (!/^(https?:\/\/|#)/.test(linkDraft.url)) return;
              let host = "codequest.dev"; try { host = new URL(linkDraft.url, "https://codequest.dev").host; } catch { /* keep */ }
              setLink({ url: linkDraft.url, title: linkDraft.title || host, host }); setLinkOpen(false);
            }}>Attach</button>
          </>}>
          <label style={{ display: "block" }}><span className="hq-label">URL</span><input className="hq-input" autoFocus value={linkDraft.url} onChange={(e) => setLinkDraft({ ...linkDraft, url: e.target.value })} placeholder="https://" /></label>
          <label style={{ display: "block", marginTop: 12 }}><span className="hq-label">Title</span><input className="hq-input" value={linkDraft.title} onChange={(e) => setLinkDraft({ ...linkDraft, title: e.target.value })} /></label>
        </Dialog>
      )}
    </Dialog>
  );
}

function PollEditor({ onClose, onSave }: { onClose: () => void; onSave: (p: { q: string; options: string[] }) => void }) {
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState(["", ""]);
  return (
    <Dialog title="Create a poll" onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={() => { if (!q.trim() || opts.filter(Boolean).length < 2) return; onSave({ q, options: opts }); }}>Add poll</button>
      </>}>
      <label style={{ display: "block" }}><span className="hq-label">Question</span><input className="hq-input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {opts.map((o, i) => <input key={i} className="hq-input" placeholder={`Option ${i + 1}`} value={o} onChange={(e) => setOpts(opts.map((x, k) => (k === i ? e.target.value : x)))} />)}
      </div>
      {opts.length < 4 && <button className="hq-btn hq-btn--sm" style={{ marginTop: 10 }} onClick={() => setOpts([...opts, ""])}><Plus />Add option</button>}
    </Dialog>
  );
}

/* ═══════════ COMMENTS ═══════════ */

function CommentNode({ c, postId, depth, onReply, onProfile }: { c: Comment; postId: string; depth: number; onReply: (id: string) => void; onProfile: (id: string) => void }) {
  const h = useHub();
  const [collapsed, setCollapsed] = useState(false);
  const person = h.student(c.author);
  return (
    <div style={{ marginLeft: depth ? 16 : 0, paddingLeft: depth ? 14 : 0, borderLeft: depth ? "1px solid var(--line)" : undefined }}>
      <div style={{ padding: "10px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar person={person} size={26} onClick={() => onProfile(person.id)} />
          <b style={{ fontSize: 13.5 }}>{person.name}</b>
          <span className="hq-meta">{timeAgo(c.at)}</span>
        </div>
        <p className="hq-muted" style={{ marginTop: 5, fontSize: 14.5, lineHeight: 1.55, paddingLeft: 34 }}>
          {c.reported ? <em>Hidden pending moderator review.</em> : c.text}
        </p>
        <div style={{ display: "flex", gap: 4, paddingLeft: 28, marginTop: 2 }}>
          <button className="hq-act" data-on={c.likes.includes(h.s.me) ? "like" : undefined} onClick={() => h.likeComment(postId, c.id)}><Heart />{c.likes.length || ""}</button>
          {depth < 2 && <button className="hq-act" onClick={() => onReply(c.id)}><MessageCircle />Reply</button>}
          {!c.reported && <button className="hq-act" onClick={() => h.reportComment(postId, c.id)}><Flag /></button>}
          {c.replies.length > 0 && <button className="hq-act" onClick={() => setCollapsed((v) => !v)}>{collapsed ? `Show ${c.replies.length} replies` : "Collapse"}</button>}
        </div>
      </div>
      {!collapsed && c.replies.map((r) => <CommentNode key={r.id} c={r} postId={postId} depth={depth + 1} onReply={onReply} onProfile={onProfile} />)}
    </div>
  );
}

/* ═══════════ POST CARD ═══════════ */

export function PostCard({ post, onProfile, onCommunity, compact }: { post: Post; onProfile: (id: string) => void; onCommunity: (id: string) => void; compact?: boolean }) {
  const h = useHub();
  const person = h.student(post.author);
  const cm = h.s.communities.find((c) => c.id === post.community);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [sort, setSort] = useState<"new" | "top">("top");
  const [media, setMedia] = useState<number | null>(null);
  const [report, setReport] = useState(false);
  const [del, setDel] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.text);
  const mine = post.author === h.s.me;
  const liked = post.likes.includes(h.s.me);
  const saved = h.isSaved(post.id);
  const comments = [...post.comments].sort((a, b) => (sort === "new" ? b.at - a.at : b.likes.length - a.likes.length));

  if (compact) {
    return (
      <button className="hq-post" style={{ display: "block", width: "100%", textAlign: "left", cursor: "pointer" }} onClick={() => setOpen(true)}>
        {post.images?.[0] && <div style={{ marginBottom: 12 }}><ArtTile tone={post.images[0].tone} label={post.images[0].label} ratio={post.images[0].ratio} /></div>}
        {post.code && !post.images && <div style={{ marginBottom: 12 }}><CodeBlock language={post.code.language} title={post.code.title} code={post.code.code.split("\n").slice(0, 6).join("\n")} collapsible={false} /></div>}
        <p style={{ fontSize: 14.5, lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{post.text}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
          <Avatar person={person} size={22} /><span className="hq-meta" style={{ flex: 1 }}>{person.name}</span>
          <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Heart size={13} />{post.likes.length}</span>
        </div>
        {open && <Sheet title="Post" onClose={() => setOpen(false)}><PostCard post={post} onProfile={onProfile} onCommunity={onCommunity} /></Sheet>}
      </button>
    );
  }

  return (
    <article className="hq-post">
      <header style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <Avatar person={person} size={44} presence onClick={() => onProfile(person.id)} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
            <button onClick={() => onProfile(person.id)} style={{ background: "none", border: 0, padding: 0, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>{person.name}</button>
            <span className="hq-meta">@{post.author === h.s.me ? h.me.username : person.username}</span>
            <span className="hq-meta">· {timeAgo(post.at)}</span>
            {post.edited && <span className="hq-meta">· edited</span>}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 3, flexWrap: "wrap" }}>
            <span className="hq-badge">{post.topic}</span>
            {cm && <button className="hq-badge" style={{ cursor: "pointer", color: cm.color, borderColor: `${cm.color}55` }} onClick={() => onCommunity(cm.id)}>{cm.name}</button>}
            {post.visibility !== "public" && <span className="hq-badge"><Lock />{post.visibility}</span>}
          </div>
        </div>
        <Menu
          trigger={(_o, t) => <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={t} aria-label="Post options"><Ellipsis /></button>}
          items={[
            { label: saved ? "Remove from saved" : "Save post", icon: <Bookmark />, on: () => h.toggleSave("post", post.id, `${person.name} — ${post.text.slice(0, 44)}`) },
            { label: "Copy link", icon: <Link2 />, on: () => { navigator.clipboard?.writeText(`${location.origin}/#/hub/feed`); h.toast("Link copied"); } },
            ...(mine ? [
              { label: "Edit post", icon: <Pencil />, on: () => { setDraft(post.text); setEditing(true); } },
              { label: "Delete post", icon: <Trash2 />, on: () => setDel(true), danger: true },
            ] : [
              { label: h.s.muted.includes(post.author) ? "Unmute author" : "Mute author", icon: <VolumeX />, on: () => h.toggleMuteUser(post.author) },
              { label: "Hide post", icon: <EyeOff />, on: () => h.hidePost(post.id) },
              { label: "Report post", icon: <Flag />, on: () => setReport(true), danger: true },
            ]),
          ]}
        />
      </header>

      <div style={{ marginTop: 14 }}>
        {editing ? (
          <div style={{ display: "grid", gap: 8 }}>
            <textarea className="hq-textarea" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => { h.editPost(post.id, draft); setEditing(false); h.toast("Post updated"); }}>Save</button>
              <button className="hq-btn hq-btn--sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        ) : <p className="hq-post__body">{post.text}</p>}
      </div>

      {post.images && post.images.length > 0 && (
        <div className={post.images.length > 1 ? "hq-carousel hq-scroll" : ""} style={{ marginTop: 14 }}>
          {post.images.map((im, i) => (
            <div key={im.id} style={post.images!.length > 1 ? undefined : {}}>
              <ArtTile tone={im.tone} label={im.label} ratio={im.ratio} onClick={() => setMedia(i)} />
            </div>
          ))}
        </div>
      )}
      {post.code && <div style={{ marginTop: 14 }}><CodeBlock language={post.code.language} title={post.code.title} code={post.code.code} /></div>}
      {post.link && (
        <a href={post.link.url} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, textDecoration: "none", color: "inherit" }}>
          <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 10, background: "var(--accent-soft)", color: "var(--accent)" }}><Link2 size={18} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 14 }}>{post.link.title}</b><span className="hq-meta">{post.link.host}</span></span>
        </a>
      )}
      {post.poll && (
        <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
          <b style={{ fontSize: 14.5 }}>{post.poll.q}</b>
          {post.poll.options.map((o, i) => {
            const total = post.poll!.options.reduce((a, x) => a + x.votes.length, 0) || 1;
            const pct = Math.round((o.votes.length / total) * 100);
            const voted = o.votes.includes(h.s.me);
            return (
              <button key={o.label} onClick={() => h.vote(post.id, i)} style={{
                position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 8, minHeight: 44,
                padding: "0 14px", borderRadius: 12, cursor: "pointer", textAlign: "left", fontSize: 14,
                border: `1px solid ${voted ? "var(--accent)" : "var(--line)"}`, background: "var(--surface-2)", color: voted ? "var(--accent)" : "var(--fg)",
              }}>
                <span style={{ position: "absolute", inset: 0, width: `${pct}%`, background: "var(--accent-soft)" }} />
                <span style={{ position: "relative", flex: 1, fontWeight: voted ? 700 : 500 }}>{voted && "✓ "}{o.label}</span>
                <span className="hq-mono" style={{ position: "relative", fontSize: 12.5 }}>{pct}%</span>
              </button>
            );
          })}
          <span className="hq-meta">{post.poll.options.reduce((a, o) => a + o.votes.length, 0)} votes · tap to change</span>
        </div>
      )}

      <div className="hq-actions">
        <button className="hq-act" data-on={liked ? "like" : undefined} onClick={() => h.like(post.id)} aria-pressed={liked}><Heart />{post.likes.length || ""}</button>
        <button className="hq-act" onClick={() => setOpen((v) => !v)} aria-expanded={open}><MessageCircle />{post.comments.length || ""}</button>
        <button className="hq-act" data-on={post.reposts.includes(h.s.me) ? "repost" : undefined} onClick={() => h.repost(post.id)}><Repeat2 />{post.reposts.length || ""}</button>
        <button className="hq-act" onClick={() => { navigator.clipboard?.writeText(`${location.origin}/#/hub/feed`); h.toast("Post link copied"); }} aria-label="Share post"><Send /></button>
        <span style={{ flex: 1 }} />
        <button className="hq-act" data-on={saved ? "save" : undefined} onClick={() => h.toggleSave("post", post.id, `${person.name} — ${post.text.slice(0, 44)}`)} aria-label={saved ? "Remove from saved" : "Save post"}><Bookmark /></button>
      </div>

      {open && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <b style={{ fontSize: 14 }}>{post.comments.length} {post.comments.length === 1 ? "reply" : "replies"}</b>
            <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={() => setSort(sort === "new" ? "top" : "new")}>Sort: {sort === "new" ? "Newest" : "Top"}</button>
          </div>
          {comments.map((c) => <CommentNode key={c.id} c={c} postId={post.id} depth={0} onReply={setReplyTo} onProfile={onProfile} />)}
          {replyTo && <p className="hq-meta" style={{ marginTop: 8, color: "var(--accent)" }}>Replying to a comment <button onClick={() => setReplyTo(null)} style={{ background: "none", border: 0, color: "inherit", textDecoration: "underline", cursor: "pointer" }}>cancel</button></p>}
          <form style={{ display: "flex", gap: 8, marginTop: 10 }} onSubmit={(e) => {
            e.preventDefault();
            const r = h.comment(post.id, text, replyTo ?? undefined);
            if (r.ok) { setText(""); setReplyTo(null); } else h.toast(r.error, "err");
          }}>
            <Avatar person={h.me} size={36} />
            <input className="hq-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a constructive reply…" aria-label="Write a reply" />
            <button className="hq-send" type="submit" disabled={!text.trim()} aria-label="Post reply"><Send /></button>
          </form>
        </div>
      )}

      {media !== null && post.images && <MediaViewer images={post.images} index={media} onClose={() => setMedia(null)} />}
      {report && <ReportDialog kind="post" refId={post.id} onClose={() => setReport(false)} />}
      {del && <Confirm title="Delete post?" body="This removes the post and its replies from the Hub. You can undo immediately." confirm="Delete" danger onConfirm={() => h.deletePost(post.id)} onClose={() => setDel(false)} />}
    </article>
  );
}

/* ═══════════ FEED ═══════════ */

export function Feed({
  mode, onProfile, onCommunity, composeSignal,
}: { mode: "feed" | "saved"; onProfile: (id: string) => void; onCommunity: (id: string) => void; composeSignal?: number }) {
  const h = useHub();
  const [tab, setTab] = useState<"foryou" | "following" | "recent" | "trending" | "explore">(mode === "saved" ? "recent" : "foryou");
  const [topic, setTopic] = useState("All");
  const [q, setQ] = useState("");
  const [compose, setCompose] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 420);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (composeSignal) setCompose(true);
  }, [composeSignal]);

  const topics = ["All", ...Array.from(new Set(h.s.posts.map((p) => p.topic)))];

  const posts = useMemo(() => {
    let list = h.s.posts.filter((p) => !h.s.hidden.includes(p.id) && !h.s.muted.includes(p.author));
    if (mode === "saved") list = list.filter((p) => h.isSaved(p.id));
    else if (tab === "following") list = list.filter((p) => h.s.following.includes(p.author) || (p.community && h.s.communities.find((c) => c.id === p.community)?.membership === "member"));
    else if (tab === "trending") list = [...list].sort((a, b) => (b.likes.length + b.comments.length * 3 + b.reposts.length * 2) - (a.likes.length + a.comments.length * 3 + a.reposts.length * 2));
    else if (tab === "foryou") list = [...list].sort((a, b) => {
      const score = (p: Post) => (h.s.following.includes(p.author) ? 40 : 0) + (h.me.interests.includes(p.topic) ? 30 : 0) + p.likes.length * 2 - (Date.now() - p.at) / 3_600_000;
      return score(b) - score(a);
    });
    if (tab === "recent" || tab === "explore") list = [...list].sort((a, b) => b.at - a.at);
    if (topic !== "All") list = list.filter((p) => p.topic === topic);
    if (q.trim()) list = list.filter((p) => p.text.toLowerCase().includes(q.toLowerCase()));
    return list;
  }, [h.s.posts, h.s.hidden, h.s.muted, h.s.following, h.s.communities, h.me.interests, mode, tab, topic, q, h]);

  const visual = posts.filter((p) => p.images?.length || p.code);
  const savedItems = h.s.saved;

  return (
    <div className="hq-feed hq-page">
      <header style={{ marginBottom: 20 }}>
        <p className="hq-eyebrow">{mode === "saved" ? "Your library" : "Discover"}</p>
        <h1 className="hq-h1" style={{ marginTop: 6 }}>{mode === "saved" ? "Saved" : "Feed"}</h1>
        <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5 }}>
          {mode === "saved" ? "Posts, snippets and resources you kept for later." : "What students across CodeQuest are building, learning and asking."}
        </p>
      </header>

      {mode === "feed" && (
        <>
          <button onClick={() => setCompose(true)} className="hq-card" style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", cursor: "text", marginBottom: 20, textAlign: "left" }}>
            <Avatar person={h.me} size={42} />
            <span className="hq-muted" style={{ flex: 1, fontSize: 15 }}>Share a project, ask a question…</span>
            <span className="hq-btn hq-btn--primary hq-btn--sm" style={{ pointerEvents: "none" }}><SquarePen />Post</span>
          </button>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
            <Segmented value={tab} onChange={setTab} label="Feed filter"
              options={[{ id: "foryou", label: "For You" }, { id: "following", label: "Following" }, { id: "recent", label: "Recent" }, { id: "trending", label: "Trending" }, { id: "explore", label: "Explore" }]} />
            <div style={{ position: "relative", flex: 1, minWidth: 160 }}>
              <Search size={16} style={{ position: "absolute", left: 12, top: 14, color: "var(--fg-3)" }} />
              <input className="hq-input" style={{ paddingLeft: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts" aria-label="Search posts" />
            </div>
          </div>

          <div className="hq-scroll" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6, marginBottom: 20 }}>
            {topics.map((t) => <button key={t} className="hq-chip" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}
          </div>
        </>
      )}

      {loading && mode === "feed" ? (
        <div style={{ display: "grid", gap: 16 }}>
          {[0, 1, 2].map((i) => <div key={i} className="hq-post"><div style={{ display: "flex", gap: 12 }}><div className="hq-skel" style={{ width: 44, height: 44, borderRadius: 999 }} /><div style={{ flex: 1, display: "grid", gap: 8 }}><div className="hq-skel" style={{ height: 14, width: "40%" }} /><div className="hq-skel" style={{ height: 12, width: "24%" }} /></div></div><div className="hq-skel" style={{ height: 60, marginTop: 14 }} /></div>)}
        </div>
      ) : mode === "saved" ? (
        savedItems.length === 0 ? (
          <div className="hq-card"><Empty icon={<Bookmark size={26} />} title="Nothing saved yet" body="Tap the bookmark on any post, snippet or resource to keep it here." /></div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {savedItems.map((sv) => {
              const p = h.s.posts.find((x) => x.id === sv.refId);
              return p ? <PostCard key={sv.id} post={p} onProfile={onProfile} onCommunity={onCommunity} />
                : <div key={sv.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 10 }}><Bookmark size={16} /><span style={{ flex: 1 }}>{sv.title}</span><button className="hq-btn hq-btn--sm" onClick={() => h.toggleSave(sv.kind, sv.refId, sv.title)}>Remove</button></div>;
            })}
          </div>
        )
      ) : tab === "explore" ? (
        visual.length === 0 ? <div className="hq-card"><Empty icon={<Compass size={26} />} title="Nothing visual yet" body="Project showcases and image posts appear here." /></div> : (
          <>
            <div className="hq-masonry">
              {visual.map((p) => <PostCard key={p.id} post={p} compact onProfile={onProfile} onCommunity={onCommunity} />)}
            </div>
            <p className="hq-meta" style={{ marginTop: 16, textAlign: "center" }}>Masonry is used for visual discovery. Text discussions stay in the readable timeline.</p>
          </>
        )
      ) : posts.length === 0 ? (
        <div className="hq-card">
          <Empty icon={<Newspaper size={26} />} title="Your feed is quiet for now"
            body="Share a project, ask a question or discover what other students are building."
            action={<button className="hq-btn hq-btn--primary" onClick={() => setCompose(true)}><SquarePen />Create a post</button>} />
        </div>
      ) : (
        <div style={{ display: "grid", gap: 20 }}>
          {posts.map((p) => <PostCard key={p.id} post={p} onProfile={onProfile} onCommunity={onCommunity} />)}
        </div>
      )}

      {compose && <Composer onClose={() => setCompose(false)} />}
    </div>
  );
}

/* ═══════════ COMMUNITIES ═══════════ */

const CATEGORIES = ["All", "Python", "JavaScript", "Web Development", "Competitive Programming", "System Design", "AI & Prompt Engineering", "Robotics", "School & ICT Clubs"];

export function Communities({ id, onOpen, onProfile, createSignal }: { id?: string | null; onOpen: (id: string | null) => void; onProfile: (id: string) => void; createSignal?: number }) {
  const h = useHub();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(false);
  const [create, setCreate] = useState(false);
  useEffect(() => { if (createSignal) setCreate(true); }, [createSignal]);

  const cm = id ? h.s.communities.find((c) => c.id === id) : null;
  if (cm) return <CommunityDetail cm={cm} onBack={() => onOpen(null)} onProfile={onProfile} />;

  const list = h.s.communities.filter((c) =>
    (cat === "All" || c.category === cat) &&
    (!mine || c.membership === "member") &&
    (c.visibility !== "invite" || c.membership === "member") &&
    `${c.name} ${c.desc}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="hq-wrap hq-page">
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <p className="hq-eyebrow">Discover</p>
          <h1 className="hq-h1" style={{ marginTop: 6 }}>Communities</h1>
          <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5, maxWidth: 520 }}>Topic spaces for every interest. Joining a community never grants private messaging permission.</p>
        </div>
        <button className="hq-btn hq-btn--primary" onClick={() => setCreate(true)}><Plus />New community</button>
      </header>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 14, color: "var(--fg-3)" }} />
          <input className="hq-input" style={{ paddingLeft: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search communities" aria-label="Search communities" />
        </div>
        <button className="hq-chip" aria-pressed={mine} onClick={() => setMine((v) => !v)}><Check />Joined only</button>
      </div>
      <div className="hq-scroll" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 24 }}>
        {CATEGORIES.map((c) => <button key={c} className="hq-chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      {list.length === 0 ? (
        <div className="hq-card"><Empty icon={<UsersRound size={26} />} title="No communities joined" body="Find people learning the same things you are. Explore communities to get started." action={<button className="hq-btn hq-btn--primary" onClick={() => { setMine(false); setCat("All"); }}>Browse all</button>} /></div>
      ) : (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {list.map((c) => (
            <article key={c.id} className="hq-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span className="hq-avatar" style={{ width: 48, height: 48, background: c.color, fontSize: 16, borderRadius: 14 }}>{c.initials}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 className="hq-h3" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</h2>
                  <p className="hq-meta">{c.category} · {c.members.length} members</p>
                </div>
                {c.visibility === "invite" ? <Lock size={15} style={{ color: "var(--fg-3)" }} /> : c.visibility === "request" ? <ShieldCheck size={15} style={{ color: "var(--amber)" }} /> : null}
              </div>
              <p className="hq-muted" style={{ fontSize: 14, lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.desc}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: "auto", paddingTop: 4 }}>
                <span className="hq-badge" style={{ color: c.activity === "Very active" ? "var(--mint)" : undefined }}>{c.activity}</span>
                <span style={{ flex: 1 }} />
                <button className="hq-btn hq-btn--sm" onClick={() => onOpen(c.id)}>Open</button>
                {c.membership === "member" ? <span className="hq-badge" style={{ color: "var(--mint)", borderColor: "color-mix(in srgb, var(--mint) 40%, transparent)" }}><Check />Joined</span>
                  : c.membership === "pending" ? <span className="hq-badge" style={{ color: "var(--amber)" }}>Pending</span>
                  : <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => { const r = h.joinCommunity(c.id); if (!r.ok) h.toast(r.error, "err"); }}>{c.visibility === "request" ? "Request" : "Join"}</button>}
              </div>
            </article>
          ))}
        </div>
      )}

      {create && <CreateCommunity onClose={() => setCreate(false)} onCreated={(cid) => onOpen(cid)} />}
    </div>
  );
}

function CreateCommunity({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const h = useHub();
  const [f, setF] = useState({ name: "", desc: "", category: "Python", visibility: "open" as Community["visibility"] });
  const [err, setErr] = useState("");
  return (
    <Dialog title="Create a community" description="You become the owner and first moderator." onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={() => {
          const r = h.createCommunity(f);
          if (!r.ok) return setErr(r.error);
          if (r.id) onCreated(r.id);
          onClose();
        }}>Create</button>
      </>}>
      <div style={{ display: "grid", gap: 14 }}>
        <label><span className="hq-label">Name</span><input className="hq-input" autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Robotics & IoT" /></label>
        <label><span className="hq-label">Description</span><textarea className="hq-textarea" rows={3} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label><span className="hq-label">Category</span><select className="hq-select" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className="hq-label">Visibility</span><select className="hq-select" value={f.visibility} onChange={(e) => setF({ ...f, visibility: e.target.value as Community["visibility"] })}>
            <option value="open">Open</option><option value="request">Request to join</option><option value="invite">Invite only</option><option value="school">School managed</option>
          </select></label>
        </div>
      </div>
      {err && <p style={{ color: "var(--coral)", fontSize: 13 }}>{err}</p>}
    </Dialog>
  );
}

function CommunityDetail({ cm, onBack, onProfile }: { cm: Community; onBack: () => void; onProfile: (id: string) => void }) {
  const h = useHub();
  const [tab, setTab] = useState<"posts" | "channels" | "resources" | "members" | "events" | "about">("posts");
  const [compose, setCompose] = useState(false);
  const [leave, setLeave] = useState(false);
  const [report, setReport] = useState(false);
  const isMod = cm.mods.includes(h.s.me);
  const posts = h.s.posts.filter((p) => p.community === cm.id);
  const pinned = posts.filter((p) => cm.pinned.includes(p.id));

  return (
    <div className="hq-wrap hq-page">
      <BackButton label="Communities" onClick={onBack} />
      <div className="hq-card" style={{ padding: 0, overflow: "hidden", marginTop: 12 }}>
        <div style={{ height: 120, background: `radial-gradient(90% 140% at 10% 0%, ${cm.color}66, transparent 62%), radial-gradient(80% 120% at 90% 20%, ${cm.color}33, transparent 60%), var(--surface-2)` }} />
        <div style={{ padding: 24, display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap", marginTop: -46 }}>
          <span className="hq-avatar" style={{ width: 82, height: 82, background: cm.color, fontSize: 26, borderRadius: 22, border: "4px solid var(--surface)" }}>{cm.initials}</span>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 className="hq-h1">{cm.name}</h1>
            <p className="hq-meta" style={{ marginTop: 4 }}>{cm.category} · {cm.members.length} members · {cm.activity}{cm.slowMode > 0 && ` · slow mode ${cm.slowMode}s`}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {cm.membership === "member" ? <>
              <button className="hq-btn hq-btn--primary hq-btn--sm" onClick={() => setCompose(true)}><SquarePen />Post</button>
              <button className="hq-btn hq-btn--sm" onClick={() => setLeave(true)}>Joined</button>
            </> : cm.membership === "pending" ? <span className="hq-badge" style={{ color: "var(--amber)" }}>Request pending</span>
              : <button className="hq-btn hq-btn--primary hq-btn--sm" onClick={() => { const r = h.joinCommunity(cm.id); if (!r.ok) h.toast(r.error, "err"); }}><UserPlus />{cm.visibility === "request" ? "Request access" : "Join"}</button>}
            <Menu trigger={(_o, t) => <button className="hq-btn hq-btn--icon hq-btn--sm" onClick={t} aria-label="Community options"><Ellipsis /></button>}
              items={[
                { label: "Copy link", icon: <Link2 />, on: () => { navigator.clipboard?.writeText(`${location.origin}/#/hub/communities/${cm.id}`); h.toast("Link copied"); } },
                { label: "Report community", icon: <Flag />, on: () => setReport(true), danger: true },
              ]} />
          </div>
        </div>
        <p className="hq-muted" style={{ padding: "0 24px 20px", fontSize: 14.5, lineHeight: 1.6 }}>{cm.desc}</p>
        <div className="hq-scroll" style={{ display: "flex", gap: 6, padding: "0 24px 18px", overflowX: "auto" }}>
          {(["posts", "channels", "resources", "members", "events", "about"] as const).map((t) => (
            <button key={t} className="hq-chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        {tab === "posts" && (
          posts.length === 0 ? <div className="hq-card"><Empty icon={<Newspaper size={26} />} title="No posts yet" body="Be the first to share something with this community." action={cm.membership === "member" ? <button className="hq-btn hq-btn--primary" onClick={() => setCompose(true)}>Create a post</button> : undefined} /></div>
            : <div style={{ display: "grid", gap: 20 }}>
              {pinned.length > 0 && <p className="hq-eyebrow" style={{ display: "flex", alignItems: "center", gap: 6 }}><Pin size={13} />Pinned</p>}
              {[...pinned, ...posts.filter((p) => !cm.pinned.includes(p.id))].map((p) => (
                <div key={p.id}>
                  <PostCard post={p} onProfile={onProfile} onCommunity={() => undefined} />
                  {isMod && <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    <button className="hq-btn hq-btn--sm hq-btn--ghost" onClick={() => h.pinPost(cm.id, p.id)}><Pin />{cm.pinned.includes(p.id) ? "Unpin" : "Pin"}</button>
                    <button className="hq-btn hq-btn--sm hq-btn--ghost" style={{ color: "var(--coral)" }} onClick={() => h.removePost(cm.id, p.id)}><Trash2 />Remove</button>
                  </div>}
                </div>
              ))}
            </div>
        )}

        {tab === "channels" && (
          <div style={{ display: "grid", gap: 10 }}>
            {cm.channels.map((ch) => (
              <div key={ch.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ display: "grid", placeItems: "center", width: 38, height: 38, borderRadius: 10, background: "var(--accent-soft)", color: "var(--accent)", fontWeight: 800 }}>#</span>
                <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 14.5 }}>{ch.name}</b><span className="hq-meta">{ch.topic}</span></span>
                <button className="hq-btn hq-btn--sm" onClick={() => h.toast("Community channels open in the group chat workspace")}>Open</button>
              </div>
            ))}
            <p className="hq-meta">Community membership and group-chat membership are separate. Joining here does not add you to a private conversation.</p>
          </div>
        )}

        {tab === "resources" && (
          cm.resources.length === 0 ? <div className="hq-card"><Empty icon={<FolderOpen size={26} />} title="No resources yet" body="Moderators can pin reference material here." /></div>
            : <div style={{ display: "grid", gap: 10 }}>{cm.resources.map((r) => (
              <div key={r.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <FolderOpen size={18} style={{ color: "var(--accent)" }} />
                <span style={{ flex: 1, fontSize: 14.5 }}>{r.title}</span>
                <span className="hq-badge">{r.kind}</span>
                <button className="hq-btn hq-btn--sm" onClick={() => h.toggleSave("resource", r.id, r.title)}>{h.isSaved(r.id) ? "Saved" : "Save"}</button>
              </div>))}</div>
        )}

        {tab === "members" && (
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
            {cm.members.map((mid) => {
              const p = h.student(mid);
              const role = mid === cm.owner ? "Owner" : cm.mods.includes(mid) ? "Moderator" : "Member";
              return (
                <button key={mid} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", cursor: "pointer" }} onClick={() => onProfile(mid)}>
                  <Avatar person={p} size={40} presence />
                  <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 14 }}>{p.name}</b><span className="hq-meta">@{p.username}</span></span>
                  <span className="hq-badge" style={role !== "Member" ? { color: "var(--accent)", borderColor: "var(--accent-line)" } : undefined}>{role}</span>
                </button>
              );
            })}
          </div>
        )}

        {tab === "events" && (
          cm.events.length === 0 ? <div className="hq-card"><Empty icon={<CalendarDays size={26} />} title="No events scheduled" body="Community events and study sessions appear here." /></div>
            : <div style={{ display: "grid", gap: 10 }}>{cm.events.map((e) => (
              <div key={e.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <CalendarDays size={18} style={{ color: "var(--accent)" }} />
                <span style={{ flex: 1, fontSize: 14.5 }}>{e.title}</span>
                <span className="hq-meta">{new Date(e.at).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </div>))}</div>
        )}

        {tab === "about" && (
          <div className="hq-card">
            <h2 className="hq-h2">Guidelines</h2>
            <ol style={{ marginTop: 12, paddingLeft: 20, display: "grid", gap: 8 }}>
              {cm.rules.map((r) => <li key={r} className="hq-muted" style={{ fontSize: 14.5 }}>{r}</li>)}
            </ol>
            {isMod && <>
              <hr className="hq-divider" />
              <h3 className="hq-h3">Moderation</h3>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
                <span className="hq-meta">Slow mode</span>
                {[0, 10, 30, 60].map((sec) => <button key={sec} className="hq-chip" aria-pressed={cm.slowMode === sec} onClick={() => { h.setSlowMode(cm.id, sec); h.toast(sec ? `Slow mode: ${sec}s` : "Slow mode off"); }}>{sec === 0 ? "Off" : `${sec}s`}</button>)}
              </div>
              <p className="hq-meta" style={{ marginTop: 12 }}>{h.s.reports.filter((r) => r.kind === "community").length} community reports submitted from your account.</p>
            </>}
          </div>
        )}
      </div>

      {compose && <Composer onClose={() => setCompose(false)} initialCommunity={cm.id} />}
      {leave && <Confirm title="Leave community?" body={`You will lose member access to ${cm.name}. Group chats are unaffected.`} confirm="Leave" danger onConfirm={() => h.leaveCommunity(cm.id)} onClose={() => setLeave(false)} />}
      {report && <ReportDialog kind="community" refId={cm.id} onClose={() => setReport(false)} />}
    </div>
  );
}

export { Sparkles as _Sparkles };
