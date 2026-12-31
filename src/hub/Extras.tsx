import { useMemo, useRef, useState } from "react";
import {
  ArrowRight, Award, Bell, Check, Code2, Compass, Image as ImageIcon, MessageCircle,
  MessagesSquare, Newspaper, Search, ShieldCheck, Sparkles, Swords, Trophy,
  UserRoundPlus, UsersRound, X, Flag, Lock, BookOpen,
} from "lucide-react";
import { INTERESTS, timeAgo, useHub } from "./store";
import { Avatar, Dialog, Empty } from "./ui";

/* ═══════════ ONBOARDING ═══════════ */

export function Onboarding({ onDone }: { onDone: () => void }) {
  const h = useHub();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(h.me.name);
  const [bio, setBio] = useState(h.me.bio);
  const [avatar, setAvatar] = useState<string | null>(h.me.avatar);
  const [interests, setInterests] = useState<string[]>(h.me.interests);
  const [comms, setComms] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const steps = ["Introduce yourself", "Choose interests", "Find communities", "Explore"];

  const recommended = h.s.communities.filter((c) => c.visibility === "open" &&
    (interests.some((i) => c.category.includes(i) || i.includes(c.category)) || interests.length === 0)).slice(0, 4);

  const finish = () => { h.finishOnboarding({ name, bio, interests, avatar, communities: comms }); onDone(); };

  return (
    <div className="hq-scrim hq-scrim--center" style={{ zIndex: 150 }}>
      <div className="hq-dialog hq-dialog--wide hq-scroll" role="dialog" aria-modal="true" aria-label="Welcome to the Student Hub">
        <div style={{ padding: "28px 28px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ display: "grid", placeItems: "center", width: 38, height: 38, borderRadius: 12, background: "var(--accent)", color: "var(--accent-ink)" }}><Sparkles size={19} /></span>
            <div style={{ flex: 1 }}>
              <p className="hq-eyebrow">Welcome to the Hub</p>
              <p className="hq-meta">Step {step + 1} of 4 · {steps[step]}</p>
            </div>
            <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={finish}>Skip</button>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 18 }}>
            {steps.map((s, i) => <span key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? "var(--accent)" : "var(--line)" }} />)}
          </div>
        </div>

        <div style={{ padding: 28 }}>
          {step === 0 && (
            <div style={{ display: "grid", gap: 18 }}>
              <h2 className="hq-h1">Introduce yourself</h2>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <Avatar person={{ ...h.me, name, avatar }} size={78} />
                <div>
                  <button className="hq-btn hq-btn--sm" onClick={() => fileRef.current?.click()}><ImageIcon />Upload a photo</button>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => {
                    const f = e.target.files?.[0]; if (!f) return;
                    const r = new FileReader();
                    r.onload = () => setAvatar(String(r.result));
                    r.readAsDataURL(f);
                    e.target.value = "";
                  }} />
                  <p className="hq-meta" style={{ marginTop: 8 }}>Or keep your initials avatar — you can change it later.</p>
                </div>
              </div>
              <label><span className="hq-label">Display name</span><input className="hq-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></label>
              <label><span className="hq-label">Short bio (optional)</span><textarea className="hq-textarea" rows={3} maxLength={240} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="What are you learning or building?" /></label>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="hq-h1">What are you into?</h2>
              <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5 }}>Pick a few. We use these to recommend posts and communities — never to grade you.</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
                {INTERESTS.map((i) => (
                  <button key={i} className="hq-chip" aria-pressed={interests.includes(i)} style={{ minHeight: 42 }}
                    onClick={() => setInterests((s) => s.includes(i) ? s.filter((x) => x !== i) : [...s, i])}>
                    {interests.includes(i) && <Check size={14} />}{i}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="hq-h1">Find your people</h2>
              <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5 }}>Based on your interests. You can leave any community at any time.</p>
              <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
                {recommended.map((c) => (
                  <button key={c.id} onClick={() => setComms((s) => s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id])}
                    className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", cursor: "pointer", borderColor: comms.includes(c.id) ? "var(--accent)" : undefined, background: comms.includes(c.id) ? "var(--accent-soft)" : undefined }}>
                    <span className="hq-avatar" style={{ width: 42, height: 42, background: c.color, fontSize: 14, borderRadius: 13 }}>{c.initials}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ display: "block", fontSize: 14.5 }}>{c.name}</b>
                      <span className="hq-meta">{c.members.length} members · {c.category}</span>
                    </span>
                    {comms.includes(c.id) ? <Check size={18} style={{ color: "var(--accent)" }} /> : <UserRoundPlus size={18} style={{ color: "var(--fg-3)" }} />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="hq-h1">Four places to start</h2>
              <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginTop: 20 }}>
                {[
                  { icon: <Newspaper size={20} />, title: "Feed", body: "Projects, questions and results from students across CodeQuest." },
                  { icon: <MessagesSquare size={20} />, title: "Chats", body: "Group channels and private conversations — private chats need an accepted request." },
                  { icon: <UsersRound size={20} />, title: "Communities", body: "Topic spaces with posts, resources, members and events." },
                  { icon: <Swords size={20} />, title: "Battle Arena", body: "Friendly timed coding battles you can host yourself." },
                ].map((c) => (
                  <div key={c.title} className="hq-card hq-card--tight">
                    <span style={{ color: "var(--accent)" }}>{c.icon}</span>
                    <b style={{ display: "block", fontSize: 14.5, marginTop: 10 }}>{c.title}</b>
                    <p className="hq-muted" style={{ fontSize: 13.5, marginTop: 5, lineHeight: 1.55 }}>{c.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, padding: "0 28px 28px", justifyContent: "space-between" }}>
          <button className="hq-btn" onClick={() => (step === 0 ? finish() : setStep(step - 1))}>{step === 0 ? "Skip for now" : "Back"}</button>
          <button className="hq-btn hq-btn--primary" onClick={() => (step === 3 ? finish() : setStep(step + 1))}>
            {step === 3 ? "Enter the Hub" : "Continue"}<ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════ NOTIFICATIONS ═══════════ */

const NOTIF_ICON = {
  request: <UserRoundPlus size={16} />, message: <MessageCircle size={16} />, mention: <Sparkles size={16} />,
  post: <Newspaper size={16} />, community: <UsersRound size={16} />, battle: <Swords size={16} />,
  badge: <Award size={16} />, course: <BookOpen size={16} />,
};

export function Notifications({ go }: { go: (route: string) => void }) {
  const h = useHub();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const list = h.s.notifs.filter((n) => filter === "all" || !n.read);

  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 720 }}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <p className="hq-eyebrow">Activity</p>
          <h1 className="hq-h1" style={{ marginTop: 6 }}>Notifications</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="hq-chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
          <button className="hq-chip" aria-pressed={filter === "unread"} onClick={() => setFilter("unread")}>Unread {h.unreadNotifs > 0 && `· ${h.unreadNotifs}`}</button>
          <button className="hq-btn hq-btn--sm" onClick={h.readAllNotifs}><Check />Mark all read</button>
        </div>
      </header>

      {list.length === 0 ? (
        <div className="hq-card"><Empty icon={<Bell size={26} />} title="You're all caught up" body="New messages, mentions and battle results will appear here." /></div>
      ) : (
        <div className="hq-card" style={{ padding: 0, overflow: "hidden" }}>
          {list.map((n) => (
            <button key={n.id} onClick={() => { h.readNotif(n.id); go(n.route); }} style={{
              display: "flex", gap: 12, width: "100%", padding: 16, textAlign: "left", cursor: "pointer",
              border: 0, borderBottom: "1px solid var(--line)", background: n.read ? "transparent" : "var(--accent-soft)",
              alignItems: "flex-start", minHeight: 44,
            }}>
              <span style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 11, background: "var(--surface-2)", color: "var(--accent)", flexShrink: 0 }}>{NOTIF_ICON[n.kind]}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 14.5, fontWeight: n.read ? 600 : 750 }}>{n.title}</span>
                <span className="hq-muted" style={{ display: "block", fontSize: 13.5, marginTop: 2, lineHeight: 1.5 }}>{n.body}</span>
                <span className="hq-meta" style={{ display: "block", marginTop: 4 }}>{timeAgo(n.at)} ago</span>
              </span>
              {!n.read && <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--accent)", marginTop: 6, flexShrink: 0 }} />}
            </button>
          ))}
        </div>
      )}
      <p className="hq-meta" style={{ marginTop: 14 }}>Security and account alerts are never muted by quiet hours.</p>
    </div>
  );
}

/* ═══════════ SEARCH ═══════════ */

export function SearchOverlay({
  onClose, go, onProfile, onCommunity, onChat,
}: { onClose: () => void; go: (r: string) => void; onProfile: (u: string) => void; onCommunity: (id: string) => void; onChat: (id: string) => void }) {
  const h = useHub();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const term = q.trim().toLowerCase();

  const res = useMemo(() => {
    if (!term) return null;
    const m = (s: string) => s.toLowerCase().includes(term);
    return {
      students: h.s.students.filter((s) => s.id !== h.s.me && !h.s.blocked.includes(s.id) && (h.s.prefs.discoverable || s.id === h.s.me) && (m(s.name) || m(s.username) || m(s.school))),
      posts: h.s.posts.filter((p) => p.visibility === "public" && m(p.text)).slice(0, 5),
      communities: h.s.communities.filter((c) => c.visibility !== "invite" && (m(c.name) || m(c.desc))),
      chats: h.s.conversations.filter((c) => c.kind === "group" && m(c.name)),
      battles: h.s.battles.filter((b) => b.visibility !== "invite" && m(b.title)),
    };
  }, [term, h.s]);

  const run = (fn: () => void) => { if (q.trim()) setRecent((r) => [q.trim(), ...r.filter((x) => x !== q.trim())].slice(0, 5)); fn(); onClose(); };

  const Group = ({ label, count, children }: { label: string; count: number; children: React.ReactNode }) => (
    <div style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
      <p className="hq-label">{label} · {count}</p>
      {count === 0 ? <p className="hq-meta">No matches</p> : <div style={{ display: "grid", gap: 2 }}>{children}</div>}
    </div>
  );

  const item = (key: string, icon: React.ReactNode, title: string, sub: string, on: () => void) => (
    <button key={key} onClick={() => run(on)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 8px", border: 0, borderRadius: 10, background: "none", cursor: "pointer", textAlign: "left", minHeight: 44 }}>
      {icon}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        <span className="hq-meta" style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>
      </span>
    </button>
  );

  return (
    <Dialog title="Search the Hub" description="Students, posts, communities, your groups and public battles." onClose={onClose} wide>
      <div style={{ position: "relative" }}>
        <Search size={18} style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)" }} />
        <input className="hq-input" autoFocus style={{ paddingLeft: 42, fontSize: 16 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “graph”, “Python”, “Sarah”…" aria-label="Search the Hub" />
      </div>

      {!res ? (
        <div style={{ marginTop: 18 }}>
          {recent.length > 0 && <>
            <p className="hq-label">Recent</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
              {recent.map((r) => <button key={r} className="hq-chip" onClick={() => setQ(r)}>{r}</button>)}
            </div>
          </>}
          <p className="hq-label">Try searching for</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["Python", "Dijkstra", "system design", "scrimmage", "Sarah"].map((s) => <button key={s} className="hq-chip" onClick={() => setQ(s)}>{s}</button>)}
          </div>
          <p className="hq-meta" style={{ marginTop: 18, display: "flex", gap: 6, alignItems: "center" }}>
            <Lock size={13} />Private conversations, invite-only communities and hidden posts never appear in search.
          </p>
        </div>
      ) : (
        <div style={{ marginTop: 8 }}>
          <Group label="Students" count={res.students.length}>
            {res.students.map((s) => item(s.id, <Avatar person={s} size={30} />, s.name, `@${s.username} · ${s.school}`, () => onProfile(s.username)))}
          </Group>
          <Group label="Posts" count={res.posts.length}>
            {res.posts.map((p) => item(p.id, <Newspaper size={18} style={{ color: "var(--fg-3)" }} />, p.text.slice(0, 60), `${h.student(p.author).name} · ${p.topic}`, () => go("/hub/feed")))}
          </Group>
          <Group label="Communities" count={res.communities.length}>
            {res.communities.map((c) => item(c.id, <span className="hq-avatar" style={{ width: 30, height: 30, background: c.color, fontSize: 11, borderRadius: 9 }}>{c.initials}</span>, c.name, `${c.members.length} members · ${c.category}`, () => onCommunity(c.id)))}
          </Group>
          <Group label="Your group chats" count={res.chats.length}>
            {res.chats.map((c) => item(c.id, <MessagesSquare size={18} style={{ color: "var(--fg-3)" }} />, c.name, `${c.members.length} members`, () => onChat(c.id)))}
          </Group>
          <Group label="Public battles" count={res.battles.length}>
            {res.battles.map((b) => item(b.id, <Swords size={18} style={{ color: "var(--fg-3)" }} />, b.title, `${b.status} · ${b.language}`, () => go(`/hub/battles/${b.id}`)))}
          </Group>
        </div>
      )}
    </Dialog>
  );
}

/* ═══════════ HELP & SAFETY ═══════════ */

export function Help({ go }: { go: (r: string) => void }) {
  const h = useHub();
  const cards = [
    { icon: <ShieldCheck size={20} />, title: "Community guidelines", body: "Be constructive, credit sources, and never share live-round solutions. Moderators enforce these rules in every community." },
    { icon: <Lock size={20} />, title: "Private messaging", body: "A direct conversation only opens after the recipient accepts your request. Following, sharing a community or being in a group never grants messaging permission." },
    { icon: <Flag size={20} />, title: "Reporting", body: "Every post, comment, message, community and profile has a Report action. Reports go to platform moderators, not community moderators." },
    { icon: <Trophy size={20} />, title: "Battles vs competitions", body: "Arena battles are friendly student-run sessions. They never contribute to official CodeQuest rankings or scores." },
    { icon: <Code2 size={20} />, title: "Code execution", body: "JavaScript runs in an isolated sandbox with no access to your account, storage or the network. Hidden test data is never sent to the browser." },
    { icon: <Compass size={20} />, title: "Discovery", body: "Search respects permissions. Private conversations, invite-only communities and non-public posts are excluded from results." },
  ];
  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 860 }}>
      <header style={{ marginBottom: 24 }}>
        <p className="hq-eyebrow">Support</p>
        <h1 className="hq-h1" style={{ marginTop: 6 }}>Help & Safety</h1>
        <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5, maxWidth: 560 }}>How the Hub protects your privacy, handles moderation, and keeps competition fair.</p>
      </header>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {cards.map((c) => (
          <div key={c.title} className="hq-card">
            <span style={{ color: "var(--accent)" }}>{c.icon}</span>
            <h2 className="hq-h3" style={{ marginTop: 12 }}>{c.title}</h2>
            <p className="hq-muted" style={{ fontSize: 14, marginTop: 8, lineHeight: 1.6 }}>{c.body}</p>
          </div>
        ))}
      </div>
      <div className="hq-card" style={{ marginTop: 20 }}>
        <h2 className="hq-h2">Your safety records</h2>
        <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5 }}>
          {h.s.reports.length} report{h.s.reports.length === 1 ? "" : "s"} submitted · {h.s.blocked.length} blocked account{h.s.blocked.length === 1 ? "" : "s"} · {h.s.muted.length} muted
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          <button className="hq-btn hq-btn--primary" onClick={() => go("/hub/settings")}>Privacy settings</button>
          <button className="hq-btn" onClick={() => go("/hub/requests")}>Message requests</button>
        </div>
      </div>
    </div>
  );
}

export { X as _X };
