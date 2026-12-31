import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, BellOff, Bell, Check, ChevronLeft, Code2, Copy, Ellipsis, FileText,
  Forward, ImagePlus, LogOut, MessageCircle, MessagesSquare, Paperclip, Pencil,
  Pin, PinOff, Reply, Search, Send, Smile, SquarePen, Trash2, UserRoundPlus,
  UserRoundX, UsersRound, X, Link2, ShieldCheck, Flag,
} from "lucide-react";
import {
  REACTIONS, clock, dayLabel, timeAgo, uid, useHub,
  type Attachment, type Conversation, type Message,
} from "./store";
import {
  ArtTile, Avatar, CodeBlock, Confirm, Dialog, Drawer, Empty, FileChip,
  MediaViewer, Menu, ReportDialog, Sheet, Ticks,
} from "./ui";

const GROUP_COLORS = ["#4d9cff", "#5dd39e", "#aa8cff", "#f2c94c", "#5dd3c5", "#ff6b6b"];
const EMOJI = ["😀", "😂", "🙂", "😍", "", "😮", "🎉", "🔥", "💡", "🙌", "👍", "❤️", "🚀", "⬡", "✅", "👀"];

/* ═══════════ NEW GROUP ═══════════ */

function NewGroup({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const h = useHub();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [color, setColor] = useState(GROUP_COLORS[0]);
  const [rules, setRules] = useState("Be constructive\nNo live-round spoilers");
  const [err, setErr] = useState("");
  const steps = ["Identity", "People", "Guidelines", "Review"];

  const next = () => {
    setErr("");
    if (step === 0 && !name.trim()) return setErr("Give the group a name.");
    if (step === 1 && !members.length) return setErr("Invite at least one student.");
    if (step < 3) return setStep(step + 1);
    const r = h.createGroup({ name, topic, members, color, guidelines: rules.split("\n") });
    if (!r.ok) return setErr(r.error);
    if (r.id) onCreated(r.id);
    onClose();
  };

  return (
    <Dialog title="New group chat" description={`Step ${step + 1} of 4 · ${steps[step]}`} onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={() => (step === 0 ? onClose() : setStep(step - 1))}>{step === 0 ? "Cancel" : "Back"}</button>
        <button className="hq-btn hq-btn--primary" onClick={next}>{step === 3 ? "Create group" : "Continue"}</button>
      </>}>
      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {steps.map((s, i) => <span key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? "var(--accent)" : "var(--line)" }} />)}
      </div>

      {step === 0 && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="hq-avatar" style={{ width: 56, height: 56, background: color, fontSize: 19 }}>{name.trim().slice(0, 2).toUpperCase() || "CG"}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {GROUP_COLORS.map((c) => (
                <button key={c} onClick={() => setColor(c)} aria-label={`Colour ${c}`}
                  style={{ width: 26, height: 26, borderRadius: 999, background: c, border: color === c ? "2px solid var(--fg)" : "2px solid transparent", cursor: "pointer" }} />
              ))}
            </div>
          </div>
          <label><span className="hq-label">Group name</span>
            <input className="hq-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Graph Study Group" maxLength={40} /></label>
          <label><span className="hq-label">Topic</span>
            <input className="hq-input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="What is this group for?" maxLength={90} /></label>
        </div>
      )}

      {step === 1 && (
        <div>
          <span className="hq-label">Invite students · {members.length} selected</span>
          <div className="hq-scroll" style={{ maxHeight: 300, overflowY: "auto", display: "grid", gap: 6 }}>
            {h.s.students.filter((x) => x.id !== h.s.me && !h.s.blocked.includes(x.id)).map((p) => {
              const on = members.includes(p.id);
              return (
                <label key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12, cursor: "pointer",
                  border: `1px solid ${on ? "var(--accent-line)" : "var(--line)"}`, background: on ? "var(--accent-soft)" : "var(--surface-2)", minHeight: 44,
                }}>
                  <input type="checkbox" checked={on} onChange={() => setMembers((m) => on ? m.filter((x) => x !== p.id) : [...m, p.id])} style={{ accentColor: "var(--accent)", width: 18, height: 18 }} />
                  <Avatar person={p} size={32} presence />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 14, fontWeight: 650 }}>{p.name}</span>
                    <span className="hq-meta">@{p.username} · {p.school}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <label><span className="hq-label">Group guidelines · one per line</span>
          <textarea className="hq-textarea" rows={6} value={rules} onChange={(e) => setRules(e.target.value)} /></label>
      )}

      {step === 3 && (
        <dl className="hq-card hq-card--tight" style={{ display: "grid", gap: 10 }}>
          {[["Name", name], ["Topic", topic || "—"], ["Members", `${members.length + 1} including you`], ["Your role", "Owner"], ["Invite link", "Generated · expires in 7 days"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, fontSize: 14 }}>
              <dt className="hq-meta">{k}</dt><dd style={{ fontWeight: 600, textAlign: "right" }}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 12 }}>{err}</p>}
    </Dialog>
  );
}

/* ═══════════ CODE MESSAGE COMPOSER ═══════════ */

function CodeComposer({ onClose, onSend }: { onClose: () => void; onSend: (a: Attachment, text: string) => void }) {
  const [language, setLanguage] = useState("python");
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  return (
    <Dialog title="Share a code message" description="Syntax highlighted, copyable, and runnable in a sandbox for JavaScript." onClose={onClose} wide
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={() => {
          if (!code.trim()) return setErr("Paste or write some code first.");
          onSend({ kind: "code", language, title: title || "Snippet", code }, note);
          onClose();
        }}><Send />Send code</button>
      </>}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr 1fr" }}>
        <label><span className="hq-label">Language</span>
          <select className="hq-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {["python", "javascript", "typescript", "css", "html", "java", "cpp", "sql"].map((l) => <option key={l} value={l}>{l}</option>)}
          </select></label>
        <label><span className="hq-label">Title</span>
          <input className="hq-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Two-pointer scan" /></label>
      </div>
      <label style={{ display: "block", marginTop: 14 }}><span className="hq-label">Code</span>
        <textarea className="hq-textarea hq-mono" rows={9} value={code} onChange={(e) => setCode(e.target.value)} placeholder="def solve(nums):&#10;    ..." style={{ fontSize: 13 }} /></label>
      <label style={{ display: "block", marginTop: 14 }}><span className="hq-label">Message (optional)</span>
        <input className="hq-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Here's the approach I mentioned" /></label>
      {code.trim() && <div style={{ marginTop: 14 }}><span className="hq-label">Preview</span><CodeBlock language={language} title={title || "Snippet"} code={code} collapsible={false} /></div>}
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 10 }}>{err}</p>}
    </Dialog>
  );
}

/* ═══════════ COMPOSER ═══════════ */

function Composer({
  conv, replyTo, onClearReply,
}: { conv: Conversation; replyTo: Message | null; onClearReply: () => void }) {
  const h = useHub();
  const [text, setText] = useState(h.s.drafts[conv.id] ?? "");
  const [emoji, setEmoji] = useState(false);
  const [attach, setAttach] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState({ url: "", title: "" });
  const [upload, setUpload] = useState<{ name: string; pct: number } | null>(null);
  const [err, setErr] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const blocked = conv.peer ? h.s.blocked.includes(conv.peer) : false;

  useEffect(() => { setText(h.s.drafts[conv.id] ?? ""); setErr(""); }, [conv.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = ta.current; if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(132, el.scrollHeight)}px`;
  }, [text]);
  useEffect(() => { const t = window.setTimeout(() => h.saveDraft(conv.id, text), 400); return () => window.clearTimeout(t); }, [text, conv.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (a?: Attachment, override?: string) => {
    const body = override ?? text;
    const r = h.send(conv.id, body, a, replyTo?.id);
    if (!r.ok) return setErr(r.error);
    setText(""); setErr(""); setAttach(false); onClearReply();
    ta.current?.focus();
  };

  const pickFile = (files: FileList | null) => {
    const f = files?.[0]; if (!f) return;
    const v = h.validateUpload({ name: f.name, size: f.size });
    if (!v.ok) return setErr(v.error);
    setUpload({ name: f.name, pct: 0 });
    let pct = 0;
    const t = window.setInterval(() => {
      pct = Math.min(100, pct + 22);
      setUpload({ name: f.name, pct });
      if (pct >= 100) {
        window.clearInterval(t);
        setUpload(null);
        submit({ kind: "file", name: f.name, size: f.size, ext: f.name.split(".").pop() ?? "file" });
      }
    }, 170);
  };

  if (blocked) {
    return (
      <div className="hq-composer">
        <p style={{ textAlign: "center", fontSize: 13.5, color: "var(--coral)" }}>
          You blocked this student. Unblock them in Settings to continue the conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="hq-composer">
      {replyTo && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, padding: "8px 12px", borderRadius: 12, background: "var(--surface-2)", borderLeft: "3px solid var(--accent)" }}>
          <Reply size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 12, fontWeight: 800, color: "var(--accent)" }}>{h.student(replyTo.from).name}</span>
            <span className="hq-meta" style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{replyTo.text || "Attachment"}</span>
          </span>
          <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={onClearReply} aria-label="Cancel reply"><X /></button>
        </div>
      )}

      {upload && (
        <div style={{ marginBottom: 8, padding: "8px 12px", borderRadius: 12, background: "var(--surface-2)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}><span>{upload.name}</span><span className="hq-meta">{upload.pct}%</span></div>
          <div style={{ height: 4, borderRadius: 2, background: "var(--line)" }}><div style={{ height: "100%", width: `${upload.pct}%`, borderRadius: 2, background: "var(--accent)", transition: "width .16s" }} /></div>
        </div>
      )}
      {err && <p role="alert" style={{ color: "var(--coral)", fontSize: 12.5, marginBottom: 8 }}>{err}</p>}

      <div className="hq-composer__row">
        <div style={{ position: "relative" }}>
          <button className="hq-btn hq-btn--ghost hq-btn--icon" onClick={() => { setAttach((v) => !v); setEmoji(false); }} aria-label="Attach" aria-expanded={attach}><Paperclip /></button>
          {attach && (
            <>
              <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setAttach(false)} />
              <div className="hq-menu" style={{ position: "absolute", bottom: "calc(100% + 8px)", left: 0 }}>
                <button onClick={() => { setAttach(false); setCodeOpen(true); }}><Code2 />Code message</button>
                <button onClick={() => { setAttach(false); submit({ kind: "images", images: [{ id: uid("i"), tone: "#4d9cff", label: "SHARED SNAPSHOT", ratio: 1.5 }] }); }}><ImagePlus />Image</button>
                <button onClick={() => { setAttach(false); fileRef.current?.click(); }}><FileText />File</button>
                <button onClick={() => { setAttach(false); setLinkOpen(true); }}><Link2 />Link</button>
              </div>
            </>
          )}
          <input ref={fileRef} type="file" hidden onChange={(e) => { pickFile(e.target.files); e.target.value = ""; }} />
        </div>

        <div className="hq-composer__field">
          <textarea
            ref={ta} rows={1} value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            placeholder={`Message ${conv.name}`}
            aria-label={`Message ${conv.name}`}
          />
          <div style={{ position: "relative" }}>
            <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={() => { setEmoji((v) => !v); setAttach(false); }} aria-label="Emoji" aria-expanded={emoji}><Smile /></button>
            {emoji && (
              <>
                <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setEmoji(false)} />
                <div className="hq-menu" style={{ position: "absolute", bottom: "calc(100% + 8px)", right: 0, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 2, minWidth: 296 }}>
                  {EMOJI.map((e) => (
                    <button key={e} onClick={() => { setText((t) => t + e); setEmoji(false); ta.current?.focus(); }}
                      style={{ width: 34, height: 34, minHeight: 34, justifyContent: "center", fontSize: 19, padding: 0 }}>{e}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <button className="hq-send" onClick={() => submit()} disabled={!text.trim()} aria-label="Send message"><Send /></button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, padding: "0 4px" }}>
        <span className="hq-meta" style={{ fontSize: 11 }}>Enter to send · Shift + Enter for a new line</span>
        <span className="hq-meta" style={{ fontSize: 11 }}>{text.length > 0 && `${text.length}/4000`}</span>
      </div>

      {codeOpen && <CodeComposer onClose={() => setCodeOpen(false)} onSend={(a, note) => submit(a, note)} />}
      {linkOpen && (
        <Dialog title="Share a link" onClose={() => setLinkOpen(false)}
          footer={<>
            <button className="hq-btn" onClick={() => setLinkOpen(false)}>Cancel</button>
            <button className="hq-btn hq-btn--primary" onClick={() => {
              if (!/^https?:\/\/\S+/.test(link.url)) return;
              let host = "link"; try { host = new URL(link.url).host; } catch { /* keep */ }
              submit({ kind: "link", url: link.url, title: link.title || host, host });
              setLink({ url: "", title: "" }); setLinkOpen(false);
            }}>Share</button>
          </>}>
          <label style={{ display: "block" }}><span className="hq-label">URL</span><input className="hq-input" autoFocus value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} placeholder="https://" /></label>
          <label style={{ display: "block", marginTop: 14 }}><span className="hq-label">Title</span><input className="hq-input" value={link.title} onChange={(e) => setLink({ ...link, title: e.target.value })} placeholder="Practice problem" /></label>
        </Dialog>
      )}
    </div>
  );
}

/* ═══════════ MESSAGE ROW ═══════════ */

function Row({
  m, conv, prev, onReply, onProfile, onMedia, onForward,
}: {
  m: Message; conv: Conversation; prev?: Message;
  onReply: (m: Message) => void; onProfile: (id: string) => void;
  onMedia: (images: { id: string; tone: string; label: string; ratio: number }[], i: number) => void;
  onForward: (m: Message) => void;
}) {
  const h = useHub();
  const mine = m.from === h.s.me;
  const person = h.student(m.from);
  const grouped = Boolean(prev && prev.from === m.from && !prev.deleted && m.at - prev.at < 5 * 60_000 && new Date(prev.at).toDateString() === new Date(m.at).toDateString());
  const [picker, setPicker] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(m.text);
  const [report, setReport] = useState(false);
  const [pop, setPop] = useState<string | null>(null);
  const [swipe, setSwipe] = useState(0);
  const [pressing, setPressing] = useState(false);
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const holdTimer = useRef<number | null>(null);
  /* Ref drives the decision so a fast swipe never depends on a render landing. */
  const swipeRef = useRef(0);
  const parent = m.replyTo ? conv.messages.find((x) => x.id === m.replyTo) : undefined;
  const pinned = conv.pinnedIds.includes(m.id);

  /* Touch affordances: long-press opens reactions, swipe-right replies.
     Every one of these also has a permanently visible button. */
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, t: Date.now() };
    setPressing(true);
    holdTimer.current = window.setTimeout(() => { setPicker(true); setPressing(false); }, 450);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      setPressing(false);
    }
    if (Math.abs(dx) > Math.abs(dy) && dx > 0) {
      swipeRef.current = Math.min(64, dx);
      setSwipe(swipeRef.current);
    }
  };
  const onTouchEnd = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    setPressing(false);
    if (swipeRef.current > 44) onReply(m);
    swipeRef.current = 0;
    setSwipe(0);
    touch.current = null;
  };

  if (m.deleted) {
    return (
      <div className={`hq-row ${mine ? "hq-row--out" : "hq-row--in"}`}>
        {!mine && <span className="hq-row__gutter" />}
        <div className="hq-bubble hq-bubble--deleted">This message was deleted</div>
      </div>
    );
  }

  return (
    <>
      <div className={`hq-row ${mine ? "hq-row--out" : "hq-row--in"}${grouped ? "" : " hq-row--gap"}${grouped ? " hq-row--mid" : ""}`}>
        {!mine && (
          <span className="hq-row__gutter">
            {!grouped && <Avatar person={person} size={30} onClick={() => onProfile(person.id)} />}
          </span>
        )}

        <div style={{ maxWidth: "100%", minWidth: 0, display: "flex", flexDirection: "column", alignItems: mine ? "flex-end" : "flex-start" }}>
          <div
            className={`hq-bubble${m.state === "failed" ? " hq-bubble--failed" : ""}`}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
            onDoubleClick={() => setPicker(true)}
            style={swipe ? { transform: `translateX(${swipe}px)`, transition: "none" } : undefined}
          >
            {pressing && <span className="hq-longpress-ring" aria-hidden="true" />}
            {swipe > 12 && (
              <span className="hq-swipehint" style={{ left: -34 }} aria-hidden="true"><Reply size={14} /></span>
            )}
            {!mine && !grouped && conv.kind === "group" && (
              <div className="hq-bubble__name" style={{ color: person.color }}>{person.name}</div>
            )}
            {pinned && <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 800, opacity: 0.75, marginBottom: 3 }}><Pin size={11} />PINNED</div>}
            {parent && (
              <div className="hq-reply-quote">
                <b>{h.student(parent.from).name}</b>
                {parent.text.slice(0, 90) || "Attachment"}
              </div>
            )}

            {editing ? (
              <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
                <textarea className="hq-textarea" rows={2} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} style={{ background: "rgba(0,0,0,.2)", color: "inherit", minHeight: 40 }} />
                <button className="hq-btn hq-btn--sm" onClick={() => { h.editMsg(conv.id, m.id, draft); setEditing(false); }}>Save</button>
                <button className="hq-btn hq-btn--sm hq-btn--ghost" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            ) : m.text && <div className="hq-bubble__text">{m.text}</div>}

            {m.attachment?.kind === "code" && (
              <div style={{ marginTop: m.text ? 8 : 0, minWidth: "min(420px, 68vw)" }}>
                <CodeBlock language={m.attachment.language} title={m.attachment.title} code={m.attachment.code} />
              </div>
            )}
            {m.attachment?.kind === "images" && (() => {
              const imgs = m.attachment.images;
              return (
                <div style={{ marginTop: m.text ? 8 : 0, display: "grid", gap: 4, gridTemplateColumns: imgs.length > 1 ? "1fr 1fr" : "1fr", width: "min(400px, 70vw)" }}>
                  {imgs.map((im, i) => (
                    <ArtTile key={im.id} tone={im.tone} label={im.label} ratio={imgs.length > 1 ? 1 : im.ratio} onClick={() => onMedia(imgs, i)} />
                  ))}
                </div>
              );
            })()}
            {m.attachment?.kind === "file" && <div style={{ marginTop: m.text ? 8 : 0, minWidth: "min(300px, 64vw)" }}><FileChip name={m.attachment.name} size={m.attachment.size} ext={m.attachment.ext} /></div>}
            {m.attachment?.kind === "link" && (
              <a href={m.attachment.url} style={{ display: "block", marginTop: m.text ? 8 : 0, padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.1)", textDecoration: "none", color: "inherit", minWidth: "min(280px, 62vw)" }}>
                <span style={{ display: "block", fontSize: 13.5, fontWeight: 700 }}>{m.attachment.title}</span>
                <span style={{ fontSize: 11.5, opacity: 0.7 }}>{m.attachment.host}</span>
              </a>
            )}

            <div className="hq-bubble__foot">
              {m.edited && <span>edited</span>}
              <span>{clock(m.at)}</span>
              {mine && <Ticks state={m.state} />}
            </div>

            {picker && (
              <>
                <div style={{ position: "fixed", inset: 0, zIndex: 30 }} onClick={() => setPicker(false)} />
                <div className="hq-reactbar" style={{ position: "absolute", bottom: "calc(100% + 6px)", [mine ? "right" : "left"]: 0, zIndex: 31 }}>
                  {REACTIONS.map((r) => (
                    <button key={r.emoji} title={r.label} aria-label={r.label}
                      onClick={() => { h.react(conv.id, m.id, r.emoji); setPop(r.emoji); setPicker(false); window.setTimeout(() => setPop(null), 450); }}>
                      {r.emoji}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {m.reactions.length > 0 && (
            <div className="hq-reactions" style={{ marginTop: 4 }}>
              {m.reactions.map((r) => (
                <button key={r.emoji} className={`hq-react${pop === r.emoji ? " hq-react--pop" : ""}`} data-mine={r.by.includes(h.s.me)}
                  onClick={() => h.react(conv.id, m.id, r.emoji)}
                  title={r.by.map((b) => h.student(b).name).join(", ")}>
                  <span>{r.emoji}</span><span>{r.by.length}</span>
                </button>
              ))}
            </div>
          )}

          {m.state === "failed" && mine && (
            <button className="hq-btn hq-btn--sm hq-btn--danger" style={{ marginTop: 4 }} onClick={() => h.retry(conv.id, m.id)}>Failed · Retry</button>
          )}
        </div>

        <div className="hq-rowtools">
          <button onClick={() => setPicker(true)} aria-label="Add reaction"><Smile /></button>
          <button onClick={() => onReply(m)} aria-label="Reply"><Reply /></button>
          <Menu
            align={mine ? "right" : "left"}
            trigger={(_o, t) => <button onClick={t} aria-label="Message actions"><Ellipsis /></button>}
            items={[
              { label: "Reply", icon: <Reply />, on: () => onReply(m) },
              { label: "Forward", icon: <Forward />, on: () => onForward(m) },
              { label: "Copy text", icon: <Copy />, on: () => { navigator.clipboard?.writeText(m.text); h.toast("Copied"); } },
              { label: pinned ? "Unpin" : "Pin message", icon: pinned ? <PinOff /> : <Pin />, on: () => h.pinMsg(conv.id, m.id) },
              ...(mine ? [
                { label: "Edit", icon: <Pencil />, on: () => { setDraft(m.text); setEditing(true); } },
                { label: "Delete", icon: <Trash2 />, on: () => h.deleteMsg(conv.id, m.id), danger: true },
              ] : [{ label: "Report", icon: <Flag />, on: () => setReport(true), danger: true }]),
            ]}
          />
        </div>
      </div>
      {report && <ReportDialog kind="message" refId={m.id} onClose={() => setReport(false)} />}
    </>
  );
}

/* ═══════════ DETAILS DRAWER ═══════════ */

function Details({ conv, onClose, onProfile }: { conv: Conversation; onClose: () => void; onProfile: (id: string) => void }) {
  const h = useHub();
  const [leave, setLeave] = useState(false);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(conv.name);
  const [topic, setTopic] = useState(conv.topic);
  const isOwner = conv.owner === h.s.me;
  const media = conv.messages.flatMap((m) => m.attachment?.kind === "images" ? m.attachment.images : []);
  const files = conv.messages.filter((m) => m.attachment?.kind === "file");
  const codes = conv.messages.filter((m) => m.attachment?.kind === "code");

  return (
    <Drawer title={conv.kind === "group" ? "Group info" : "Contact info"} onClose={onClose}>
      <div style={{ textAlign: "center", paddingBottom: 20 }}>
        <span className="hq-avatar" style={{ width: 84, height: 84, background: conv.color, fontSize: 28, margin: "0 auto" }}>{conv.initials}</span>
        <h3 className="hq-h2" style={{ marginTop: 12 }}>{conv.name}</h3>
        {conv.kind === "group"
          ? <p className="hq-meta">{conv.members.length} members · created {timeAgo(conv.createdAt)} ago</p>
          : <p className="hq-meta">@{h.student(conv.peer ?? "").username} · {h.student(conv.peer ?? "").school}</p>}
        {conv.topic && <p className="hq-muted" style={{ fontSize: 14, marginTop: 10, lineHeight: 1.55 }}>{conv.topic}</p>}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
          <button className="hq-btn hq-btn--sm" onClick={() => h.toggleConvMute(conv.id)}>{conv.muted ? <Bell /> : <BellOff />}{conv.muted ? "Unmute" : "Mute"}</button>
          <button className="hq-btn hq-btn--sm" onClick={() => h.toggleConvPin(conv.id)}><Pin />{conv.pinned ? "Unpin" : "Pin"}</button>
          {conv.kind === "group" && isOwner && <button className="hq-btn hq-btn--sm" onClick={() => setEdit(true)}><Pencil />Edit</button>}
        </div>
      </div>

      {conv.kind === "group" && (
        <>
          <hr className="hq-divider" />
          <h4 className="hq-label">Members</h4>
          <div style={{ display: "grid", gap: 4 }}>
            {conv.members.map((id) => {
              const p = h.student(id);
              const role = id === conv.owner ? "Owner" : conv.admins.includes(id) ? "Moderator" : "Member";
              return (
                <button key={id} onClick={() => onProfile(id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 6px", border: 0, background: "none", borderRadius: 10, cursor: "pointer", textAlign: "left", minHeight: 44 }}>
                  <Avatar person={p} size={34} presence />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 14, fontWeight: 600 }}>{p.name}{id === h.s.me && " (you)"}</span>
                    <span className="hq-meta">@{p.username}</span>
                  </span>
                  <span className="hq-badge" style={role !== "Member" ? { color: "var(--accent)", borderColor: "var(--accent-line)" } : undefined}>{role}</span>
                </button>
              );
            })}
          </div>

          {conv.guidelines && conv.guidelines.length > 0 && (
            <>
              <hr className="hq-divider" />
              <h4 className="hq-label">Guidelines</h4>
              <ul style={{ display: "grid", gap: 6, paddingLeft: 0, listStyle: "none" }}>
                {conv.guidelines.map((g) => <li key={g} className="hq-muted" style={{ fontSize: 13.5, display: "flex", gap: 8 }}><ShieldCheck size={15} style={{ color: "var(--mint)", flexShrink: 0, marginTop: 3 }} />{g}</li>)}
              </ul>
            </>
          )}

          {conv.invite && (
            <>
              <hr className="hq-divider" />
              <h4 className="hq-label">Invite link</h4>
              <div className="hq-card hq-card--tight">
                <code className="hq-mono" style={{ fontSize: 13, color: conv.invite.revoked ? "var(--coral)" : "var(--accent)", textDecoration: conv.invite.revoked ? "line-through" : undefined }}>{conv.invite.code}</code>
                <p className="hq-meta" style={{ marginTop: 4 }}>{conv.invite.revoked ? "Revoked" : `Expires ${new Date(conv.invite.expires).toLocaleDateString()}`}</p>
                <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                  <button className="hq-btn hq-btn--sm" onClick={() => { navigator.clipboard?.writeText(conv.invite!.code); h.toast("Invite code copied"); }}><Copy />Copy</button>
                  {isOwner && <button className="hq-btn hq-btn--sm" onClick={() => { h.regenInvite(conv.id); h.toast("New invite generated — the old one no longer works"); }}>Regenerate</button>}
                  {isOwner && !conv.invite.revoked && <button className="hq-btn hq-btn--sm hq-btn--danger" onClick={() => h.revokeInvite(conv.id)}>Revoke</button>}
                </div>
              </div>
            </>
          )}
        </>
      )}

      <hr className="hq-divider" />
      <h4 className="hq-label">Pinned · {conv.pinnedIds.length}</h4>
      {conv.pinnedIds.length === 0 ? <p className="hq-meta">Nothing pinned yet.</p> : conv.pinnedIds.map((id) => {
        const m = conv.messages.find((x) => x.id === id);
        return m ? <div key={id} className="hq-card hq-card--tight" style={{ marginBottom: 6, fontSize: 13.5 }}>
          <b style={{ fontSize: 12, color: "var(--accent)" }}>{h.student(m.from).name}</b>
          <p className="hq-muted" style={{ marginTop: 2 }}>{m.text.slice(0, 120) || "Attachment"}</p>
        </div> : null;
      })}

      <hr className="hq-divider" />
      <h4 className="hq-label">Shared media · {media.length}</h4>
      {media.length === 0 ? <p className="hq-meta">No images shared yet.</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
          {media.slice(0, 9).map((im) => <ArtTile key={im.id} tone={im.tone} label="" ratio={1} />)}
        </div>
      )}

      <hr className="hq-divider" />
      <h4 className="hq-label">Files & code · {files.length + codes.length}</h4>
      <div style={{ display: "grid", gap: 6 }}>
        {files.map((m) => m.attachment?.kind === "file" && <FileChip key={m.id} name={m.attachment.name} size={m.attachment.size} ext={m.attachment.ext} />)}
        {codes.map((m) => m.attachment?.kind === "code" && (
          <div key={m.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Code2 size={16} style={{ color: "var(--accent)" }} />
            <span style={{ flex: 1, fontSize: 13.5 }}>{m.attachment.title}</span>
            <span className="hq-badge">{m.attachment.language}</span>
          </div>
        ))}
        {files.length + codes.length === 0 && <p className="hq-meta">Nothing shared yet.</p>}
      </div>

      <hr className="hq-divider" />
      <button className="hq-btn hq-btn--danger" style={{ width: "100%" }} onClick={() => setLeave(true)}>
        <LogOut />{conv.kind === "group" ? "Leave group" : "Delete conversation"}
      </button>

      {leave && <Confirm title={conv.kind === "group" ? "Leave group?" : "Delete conversation?"}
        body={conv.kind === "group" ? `You will lose access to ${conv.name}. You can undo this immediately from the toast.` : "This removes the conversation from your list. You can undo immediately."}
        confirm="Leave" danger onConfirm={() => { h.leaveConv(conv.id); onClose(); }} onClose={() => setLeave(false)} />}

      {edit && (
        <Dialog title="Edit group" onClose={() => setEdit(false)}
          footer={<>
            <button className="hq-btn" onClick={() => setEdit(false)}>Cancel</button>
            <button className="hq-btn hq-btn--primary" onClick={() => { h.updateGroup(conv.id, { name, topic, initials: name.slice(0, 2).toUpperCase() }); setEdit(false); h.toast("Group updated"); }}>Save</button>
          </>}>
          <label style={{ display: "block" }}><span className="hq-label">Name</span><input className="hq-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label style={{ display: "block", marginTop: 14 }}><span className="hq-label">Topic</span><input className="hq-input" value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
        </Dialog>
      )}
    </Drawer>
  );
}

/* ═══════════ THREAD ═══════════ */

function Thread({
  conv, onBack, onProfile,
}: { conv: Conversation; onBack: () => void; onProfile: (id: string) => void }) {
  const h = useHub();
  const [reply, setReply] = useState<Message | null>(null);
  const [details, setDetails] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [pins, setPins] = useState(false);
  const [media, setMedia] = useState<{ images: { id: string; tone: string; label: string; ratio: number }[]; i: number } | null>(null);
  const [forward, setForward] = useState<Message | null>(null);
  const [atBottom, setAtBottom] = useState(true);
  const stream = useRef<HTMLDivElement>(null);
  const firstUnread = useRef<number>(conv.unread);
  const peer = conv.peer ? h.student(conv.peer) : null;
  const isTyping = h.typing.includes(conv.id);

  useEffect(() => { firstUnread.current = conv.unread; h.readConv(conv.id); }, [conv.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = stream.current;
    if (el && atBottom) el.scrollTop = el.scrollHeight;
  }, [conv.messages.length, isTyping, atBottom]);

  const visible = q.trim()
    ? conv.messages.filter((m) => m.text.toLowerCase().includes(q.toLowerCase()) || (m.attachment?.kind === "code" && m.attachment.code.toLowerCase().includes(q.toLowerCase())))
    : conv.messages;

  const unreadFrom = firstUnread.current > 0 ? conv.messages.length - firstUnread.current : -1;

  return (
    <section className="hq-thread" style={{ position: "relative" }}>
      <header className="hq-thread__head">
        <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm hq-mobile-back" onClick={onBack} aria-label="Back to conversations"><ChevronLeft /></button>
        {peer
          ? <Avatar person={peer} size={40} presence onClick={() => onProfile(peer.id)} />
          : <span className="hq-avatar" style={{ width: 40, height: 40, background: conv.color, fontSize: 14 }}>{conv.initials}</span>}
        <button onClick={() => (peer ? onProfile(peer.id) : setDetails(true))} style={{ flex: 1, minWidth: 0, textAlign: "left", background: "none", border: 0, cursor: "pointer" }}>
          <span style={{ display: "block", fontSize: 15.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{conv.name}</span>
          <span className="hq-meta" style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {isTyping ? <span style={{ color: "var(--accent)" }}>typing…</span>
              : peer ? (h.s.prefs.showPresence && peer.presence !== "invisible" ? peer.presence : `@${peer.username}`)
              : `${conv.members.length} members · ${conv.topic}`}
          </span>
        </button>
        <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={() => { setSearch((v) => !v); setQ(""); }} aria-label="Search conversation"><Search /></button>
        <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={() => setPins(true)} aria-label="Pinned messages" style={{ position: "relative" }}>
          <Pin />{conv.pinnedIds.length > 0 && <span style={{ position: "absolute", top: 4, right: 4, width: 6, height: 6, borderRadius: 999, background: "var(--accent)" }} />}
        </button>
        <Menu
          trigger={(_o, t) => <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={t} aria-label="Conversation options"><Ellipsis /></button>}
          items={[
            { label: conv.kind === "group" ? "Group info" : "Contact info", icon: <UsersRound />, on: () => setDetails(true) },
            { label: conv.muted ? "Unmute" : "Mute notifications", icon: conv.muted ? <Bell /> : <BellOff />, on: () => h.toggleConvMute(conv.id) },
            { label: conv.pinned ? "Unpin conversation" : "Pin conversation", icon: <Pin />, on: () => h.toggleConvPin(conv.id) },
            { label: "Simulate a reply", icon: <MessageCircle />, on: () => h.simulateReply(conv.id) },
            "sep",
            ...(conv.peer ? [{ label: h.s.blocked.includes(conv.peer) ? "Unblock student" : "Block student", icon: <UserRoundX />, on: () => h.toggleBlock(conv.peer!), danger: true }] : []),
            { label: conv.kind === "group" ? "Leave group" : "Delete conversation", icon: <LogOut />, on: () => h.leaveConv(conv.id), danger: true },
          ]}
        />
      </header>

      {search && (
        <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--line)", background: "var(--nav)" }}>
          <input className="hq-input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in this conversation…" aria-label="Search in conversation" />
          {q && <p className="hq-meta" style={{ marginTop: 6 }}>{visible.length} result{visible.length === 1 ? "" : "s"}</p>}
        </div>
      )}

      <div
        ref={stream} className="hq-stream hq-scroll"
        onScroll={(e) => {
          const el = e.currentTarget;
          setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
        }}
      >
        {visible.length === 0 && <Empty icon={<Search size={26} />} title="No messages found" body="Try a different search term." />}
        {visible.map((m, i) => {
          const prev = visible[i - 1];
          const newDay = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString();
          const showUnread = !q && i === unreadFrom && unreadFrom > 0;
          return (
            <div key={m.id}>
              {newDay && <div className="hq-daysep"><span>{dayLabel(m.at)}</span></div>}
              {showUnread && <div className="hq-newsep">Unread messages</div>}
              <Row m={m} conv={conv} prev={newDay ? undefined : prev} onReply={setReply} onProfile={onProfile}
                onMedia={(images, idx) => setMedia({ images, i: idx })} onForward={setForward} />
            </div>
          );
        })}
        {isTyping && (
          <div className="hq-row hq-row--in hq-row--gap">
            <span className="hq-row__gutter" />
            <div className="hq-bubble" style={{ padding: 0 }}>
              <span className="hq-typing" aria-label="Someone is typing"><i /><i /><i /></span>
            </div>
          </div>
        )}
      </div>

      {!atBottom && (
        <button className="hq-jump" onClick={() => { const el = stream.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }} aria-label="Jump to latest messages">
          <ArrowDown size={18} />
        </button>
      )}

      <Composer conv={conv} replyTo={reply} onClearReply={() => setReply(null)} />

      {details && <Details conv={conv} onClose={() => setDetails(false)} onProfile={(id) => { setDetails(false); onProfile(id); }} />}
      {media && <MediaViewer images={media.images} index={media.i} onClose={() => setMedia(null)} />}
      {pins && (
        <Sheet title="Pinned messages" description={`${conv.pinnedIds.length} pinned in ${conv.name}`} onClose={() => setPins(false)}>
          {conv.pinnedIds.length === 0
            ? <Empty icon={<Pin size={26} />} title="Nothing pinned" body="Pin an important message from its ••• menu to keep it here." />
            : <div style={{ display: "grid", gap: 10 }}>
              {conv.pinnedIds.map((id) => {
                const m = conv.messages.find((x) => x.id === id);
                if (!m) return null;
                return (
                  <div key={id} className="hq-card hq-card--tight">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <Avatar person={h.student(m.from)} size={24} />
                      <b style={{ fontSize: 13 }}>{h.student(m.from).name}</b>
                      <span className="hq-meta">{timeAgo(m.at)}</span>
                      <button className="hq-btn hq-btn--ghost hq-btn--sm" style={{ marginLeft: "auto" }} onClick={() => h.pinMsg(conv.id, id)}>Unpin</button>
                    </div>
                    <p className="hq-muted" style={{ fontSize: 14 }}>{m.text || "Attachment"}</p>
                  </div>
                );
              })}
            </div>}
        </Sheet>
      )}
      {forward && (
        <Sheet title="Forward message" description="Choose a conversation" onClose={() => setForward(null)}>
          <div style={{ display: "grid", gap: 6 }}>
            {h.s.conversations.filter((c) => c.id !== conv.id).map((c) => (
              <button key={c.id} className="hq-conv" style={{ borderRadius: 12 }} onClick={() => {
                const r = h.forwardMsg(forward.id, conv.id, c.id);
                h.toast(r.ok ? `Forwarded to ${c.name}` : r.error, r.ok ? "ok" : "err");
                setForward(null);
              }}>
                <span className="hq-avatar" style={{ width: 38, height: 38, background: c.color, fontSize: 13 }}>{c.initials}</span>
                <span style={{ flex: 1, minWidth: 0 }}><span className="hq-conv__name">{c.name}</span></span>
                <Send size={16} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </section>
  );
}

/* ═══════════ REQUESTS ═══════════ */

export function Requests({ onProfile, onOpenConv }: { onProfile: (id: string) => void; onOpenConv: (id: string) => void }) {
  const h = useHub();
  const [compose, setCompose] = useState(false);
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [report, setReport] = useState<string | null>(null);

  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <p className="hq-eyebrow">Connect</p>
          <h1 className="hq-h1" style={{ marginTop: 6 }}>Message requests</h1>
          <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5, maxWidth: 520 }}>
            Private conversations only begin once the other student accepts. Following someone, sharing a community or being in a group never grants messaging permission.
          </p>
        </div>
        <button className="hq-btn hq-btn--primary" onClick={() => setCompose(true)}><SquarePen />New request</button>
      </div>

      <h2 className="hq-h2" style={{ marginBottom: 12 }}>Incoming · {h.incoming.length}</h2>
      {h.incoming.length === 0 ? (
        <div className="hq-card"><Empty icon={<UserRoundPlus size={26} />} title="You're all caught up" body="New chat requests will appear here." /></div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {h.incoming.map((r) => {
            const p = h.student(r.from);
            return (
              <div key={r.id} className="hq-card">
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <Avatar person={p} size={46} presence onClick={() => onProfile(p.id)} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <button onClick={() => onProfile(p.id)} style={{ background: "none", border: 0, padding: 0, fontSize: 15.5, fontWeight: 700, cursor: "pointer" }}>{p.name}</button>
                    <p className="hq-meta">@{p.username} · {p.school} · {timeAgo(r.at)} ago</p>
                    <p className="hq-muted" style={{ marginTop: 10, fontSize: 14.5, lineHeight: 1.55, borderLeft: "3px solid var(--accent)", paddingLeft: 12 }}>{r.note}</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                  <button className="hq-btn hq-btn--primary hq-btn--sm" onClick={() => {
                    const res = h.acceptRequest(r.id);
                    if (res.ok) { h.toast(`You can now message ${p.name}`); if (res.id) onOpenConv(res.id); }
                    else h.toast(res.error, "err");
                  }}><Check />Accept</button>
                  <button className="hq-btn hq-btn--sm" onClick={() => h.declineRequest(r.id)}>Decline</button>
                  <button className="hq-btn hq-btn--sm hq-btn--danger" onClick={() => h.blockRequest(r.id)}><UserRoundX />Block</button>
                  <button className="hq-btn hq-btn--sm hq-btn--ghost" style={{ marginLeft: "auto" }} onClick={() => setReport(r.id)}><Flag />Report</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2 className="hq-h2" style={{ margin: "32px 0 12px" }}>Sent · {h.outgoing.length}</h2>
      {h.outgoing.length === 0 ? <p className="hq-meta">No outgoing requests waiting for a response.</p> : (
        <div style={{ display: "grid", gap: 8 }}>
          {h.outgoing.map((r) => (
            <div key={r.id} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Avatar person={h.student(r.to)} size={36} />
              <span style={{ flex: 1, minWidth: 140 }}>
                <span style={{ display: "block", fontSize: 14, fontWeight: 650 }}>{h.student(r.to).name}</span>
                <span className="hq-meta" style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.note}</span>
              </span>
              <span className="hq-badge" style={{ color: "var(--amber)", borderColor: "color-mix(in srgb, var(--amber) 40%, transparent)" }}>Waiting</span>
              <button className="hq-btn hq-btn--sm" onClick={() => { h.cancelRequest(r.id); h.toast("Request cancelled"); }}>Cancel</button>
            </div>
          ))}
        </div>
      )}

      {compose && (
        <Dialog title="Request to chat" description="The student must accept before you can exchange messages." onClose={() => setCompose(false)}
          footer={<>
            <button className="hq-btn" onClick={() => setCompose(false)}>Cancel</button>
            <button className="hq-btn hq-btn--primary" onClick={() => {
              const r = h.requestChat(to || h.s.students.find((x) => x.id !== h.s.me)!.id, note);
              if (!r.ok) return setErr(r.error);
              setCompose(false); setNote("");
            }}><Send />Send request</button>
          </>}>
          <label style={{ display: "block" }}><span className="hq-label">Student</span>
            <select className="hq-select" value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">Choose a student…</option>
              {h.s.students.filter((x) => x.id !== h.s.me && !h.canDM(x.id)).map((x) => <option key={x.id} value={x.id}>{x.name} · {x.school}</option>)}
            </select></label>
          <label style={{ display: "block", marginTop: 14 }}><span className="hq-label">Introduction</span>
            <textarea className="hq-textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Say why you'd like to connect…" /></label>
          <p className="hq-meta" style={{ marginTop: 10 }}>Maximum 5 pending requests. Blocked students cannot receive new requests.</p>
          {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 8 }}>{err}</p>}
        </Dialog>
      )}
      {report && <ReportDialog kind="request" refId={report} onClose={() => setReport(null)} />}
    </div>
  );
}

/* ═══════════ MAIN CHATS ═══════════ */

export default function Chats({
  conversationId, mode, onOpen, onProfile,
}: {
  conversationId?: string | null;
  mode: "all" | "group" | "dm";
  onOpen: (id: string | null) => void;
  onProfile: (id: string) => void;
}) {
  const h = useHub();
  const [filter, setFilter] = useState<"all" | "group" | "dm" | "unread">(mode === "all" ? "all" : mode);
  const [q, setQ] = useState("");
  const [newGroup, setNewGroup] = useState(false);
  useEffect(() => { setFilter(mode === "all" ? "all" : mode); }, [mode]);

  const active = h.s.conversations.find((c) => c.id === conversationId) ?? null;

  const list = useMemo(() => h.s.conversations
    .filter((c) => (filter === "unread" ? c.unread > 0 : filter === "all" ? true : c.kind === filter))
    .filter((c) => `${c.name} ${c.topic}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.messages.at(-1)?.at ?? b.createdAt) - (a.messages.at(-1)?.at ?? a.createdAt)),
  [h.s.conversations, filter, q]);

  return (
    <div className={`hq-chat ${active ? "hq-chat--thread" : "hq-chat--list"}`}>
      <aside className="hq-chatlist">
        <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
            <h1 className="hq-h2">Chats</h1>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="hq-btn hq-btn--sm hq-btn--icon" onClick={() => setNewGroup(true)} aria-label="New group"><UsersRound /></button>
              <button className="hq-btn hq-btn--sm hq-btn--primary hq-btn--icon" onClick={() => onOpen("__new__")} aria-label="New message request"><SquarePen /></button>
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: 14, color: "var(--fg-3)" }} />
            <input className="hq-input" style={{ paddingLeft: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conversations" aria-label="Search conversations" />
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 10, overflowX: "auto" }} className="hq-scroll">
            {([["all", "All"], ["group", "Groups"], ["dm", "Direct"], ["unread", "Unread"]] as const).map(([id, label]) => (
              <button key={id} className="hq-chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          {h.incoming.length > 0 && (
            <button onClick={() => onOpen("__requests__")} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%", marginTop: 12, padding: "10px 12px",
              borderRadius: 12, border: "1px solid var(--accent-line)", background: "var(--accent-soft)", color: "var(--accent)",
              cursor: "pointer", fontSize: 13.5, fontWeight: 700, minHeight: 44,
            }}>
              <UserRoundPlus size={18} />{h.incoming.length} message request{h.incoming.length === 1 ? "" : "s"}
            </button>
          )}
        </div>

        <div className="hq-scroll" style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
          {list.length === 0 ? (
            <Empty icon={<MessagesSquare size={26} />} title="No conversations yet"
              body="Your conversations will appear here. Join a group or connect with another student to get started."
              action={<button className="hq-btn hq-btn--primary" onClick={() => setNewGroup(true)}>Create a group</button>} />
          ) : list.map((c) => {
            const last = c.messages.at(-1);
            const peer = c.peer ? h.student(c.peer) : null;
            return (
              <button key={c.id} className="hq-conv" aria-current={c.id === conversationId} onClick={() => onOpen(c.id)}>
                {peer ? <Avatar person={peer} size={46} presence /> : <span className="hq-avatar" style={{ width: 46, height: 46, background: c.color, fontSize: 15 }}>{c.initials}</span>}
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="hq-conv__name" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                    {c.pinned && <Pin size={12} style={{ color: "var(--accent)", flexShrink: 0 }} />}
                    {c.muted && <BellOff size={12} style={{ color: "var(--fg-3)", flexShrink: 0 }} />}
                    <span className="hq-meta" style={{ flexShrink: 0 }}>{last ? timeAgo(last.at) : ""}</span>
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                    {last?.from === h.s.me && last && !last.deleted && <span style={{ display: "inline-flex", color: last.state === "read" ? "var(--accent)" : "var(--fg-3)" }}><Ticks state={last.state} /></span>}
                    <span className="hq-conv__preview" style={{ flex: 1 }}>
                      {h.s.drafts[c.id] ? <span style={{ color: "var(--coral)" }}>Draft: {h.s.drafts[c.id]}</span>
                        : last?.deleted ? "Message deleted"
                        : last?.text || (last?.attachment?.kind === "code" ? "Code snippet" : last?.attachment?.kind === "images" ? "Photo" : last?.attachment?.kind === "file" ? "File" : "No messages yet")}
                    </span>
                    {c.unread > 0 && <span className="hq-unreadpill">{c.unread}</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {active ? (
        <Thread conv={active} onBack={() => onOpen(null)} onProfile={onProfile} />
      ) : (
        <section className="hq-thread" style={{ alignItems: "center", justifyContent: "center" }}>
          <Empty icon={<MessageCircle size={28} />} title="Your messages live here"
            body="Pick a conversation to continue, or start a new group with classmates. Private chats unlock once a request is accepted."
            action={<div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button className="hq-btn hq-btn--primary" onClick={() => setNewGroup(true)}><UsersRound />New group</button>
              <button className="hq-btn" onClick={() => onOpen("__requests__")}><UserRoundPlus />Message requests</button>
            </div>} />
        </section>
      )}

      {newGroup && <NewGroup onClose={() => setNewGroup(false)} onCreated={(id) => id && onOpen(id)} />}
      <style>{`@media (min-width: 1024px) { .hq-mobile-back { display: none !important; } }`}</style>
    </div>
  );
}
