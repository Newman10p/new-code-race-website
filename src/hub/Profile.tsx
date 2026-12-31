import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award, Bell, BellOff, BookOpen, Calendar, Check, Eye, GraduationCap, Image as ImageIcon,
  Lock, MessageCircle, Monitor, Moon, Palette, Pencil, RotateCcw, Shield, Sparkles,
  Sun, Trash2, UserRoundX, UserRoundPlus, UsersRound, Zap, Flag, Gauge, Send,
} from "lucide-react";
import { ACCENTS, INTERESTS, fullDate, timeAgo, useHub, type Prefs, type Student } from "./store";
import { ArtTile, Avatar, BackButton, Confirm, Dialog, Empty, Menu, ReportDialog, Segmented } from "./ui";
import { PostCard } from "./Discover";

/* ═══════════ AVATAR CROPPER ═══════════ */

function AvatarCropper({ file, onCancel, onSave }: { file: File; onCancel: () => void; onSave: (dataUrl: string) => void }) {
  const [url, setUrl] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    const im = new Image();
    im.onload = () => setNatural({ w: im.naturalWidth, h: im.naturalHeight });
    im.src = u;
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const move = (dx: number, dy: number) => setPos((p) => ({ x: p.x + dx, y: p.y + dy }));

  const exportImage = useCallback(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");
    const el = stage.current; const im = imgRef.current;
    if (!ctx || !el || !im) return;
    const box = el.getBoundingClientRect();
    const base = Math.max(box.width / natural.w, box.height / natural.h);
    const scale = base * zoom;
    const dw = natural.w * scale; const dh = natural.h * scale;
    const dx = (box.width - dw) / 2 + pos.x;
    const dy = (box.height - dh) / 2 + pos.y;
    const ratio = size / box.width;
    ctx.fillStyle = "#0d1015";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(im, dx * ratio, dy * ratio, dw * ratio, dh * ratio);
    onSave(canvas.toDataURL("image/jpeg", 0.86));
  }, [natural, zoom, pos, onSave]);

  return (
    <Dialog title="Adjust your photo" description="Drag to reposition · use the slider to zoom" onClose={onCancel}
      footer={<>
        <button className="hq-btn" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }); }}><RotateCcw />Reset</button>
        <span style={{ flex: 1 }} />
        <button className="hq-btn" onClick={onCancel}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={exportImage}><Check />Use photo</button>
      </>}>
      <div
        ref={stage} className="hq-crop-stage"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) { move(e.clientX - drag.current.x, e.clientY - drag.current.y); drag.current = { x: e.clientX, y: e.clientY }; } }}
        onPointerUp={() => { drag.current = null; }}
        onPointerLeave={() => { drag.current = null; }}
      >
        {url && <img ref={imgRef} src={url} alt="" draggable={false} style={{
          position: "absolute", left: "50%", top: "50%",
          width: natural.w >= natural.h ? "auto" : "100%",
          height: natural.w >= natural.h ? "100%" : "auto",
          transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) scale(${zoom})`,
          transformOrigin: "center", userSelect: "none", pointerEvents: "none",
        }} />}
        <div className="hq-crop-mask" />
      </div>
      <label style={{ display: "block", marginTop: 18 }}>
        <span className="hq-label">Zoom · {zoom.toFixed(2)}×</span>
        <input className="hq-range" type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
      </label>
    </Dialog>
  );
}

/* ═══════════ EDIT PROFILE ═══════════ */

function EditProfile({ onClose }: { onClose: () => void }) {
  const h = useHub();
  const [tab, setTab] = useState<"basic" | "about" | "skills" | "portfolio">("basic");
  const [name, setName] = useState(h.me.name);
  const [bio, setBio] = useState(h.me.bio);
  const [school, setSchool] = useState(h.me.school);
  const [skills, setSkills] = useState<string[]>(h.me.skills);
  const [interests, setInterests] = useState<string[]>(h.me.interests);
  const [avatar, setAvatar] = useState<string | null>(h.me.avatar);
  const [crop, setCrop] = useState<File | null>(null);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (f: File | null) => {
    if (!f) return;
    const v = h.validateUpload({ name: f.name, size: f.size });
    if (!v.ok) return setErr(v.error);
    if (!/^image\//.test(f.type)) return setErr("Choose an image file.");
    setCrop(f);
  };

  const save = () => {
    if (!name.trim()) return setErr("Your display name cannot be empty.");
    h.updateMe({ name: name.trim(), bio, school, skills, interests, avatar });
    h.toast("Profile updated");
    onClose();
  };

  const preview: Student = { ...h.me, name, bio, avatar, skills, interests };

  return (
    <>
      <Dialog title="Edit profile" description="Changes are visible to other students immediately." onClose={onClose} wide
        footer={<><button className="hq-btn" onClick={onClose}>Cancel</button><button className="hq-btn hq-btn--primary" onClick={save}><Check />Save changes</button></>}>
        <Segmented value={tab} onChange={setTab} label="Profile sections"
          options={[{ id: "basic", label: "Basic" }, { id: "about", label: "About" }, { id: "skills", label: "Skills" }, { id: "portfolio", label: "Portfolio" }]} />

        <div style={{ marginTop: 20 }}>
          {tab === "basic" && (
            <div style={{ display: "grid", gap: 18 }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <Avatar person={preview} size={78} />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="hq-btn hq-btn--sm" onClick={() => fileRef.current?.click()}><ImageIcon />Upload photo</button>
                  {avatar && <button className="hq-btn hq-btn--sm hq-btn--danger" onClick={() => setAvatar(null)}><Trash2 />Remove</button>}
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0] ?? null); e.target.value = ""; }} />
                </div>
              </div>
              <p className="hq-meta">Or keep your CodeQuest avatar — your initials on your accent colour.</p>
              <label><span className="hq-label">Display name</span><input className="hq-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></label>
              <label><span className="hq-label">Username</span><input className="hq-input" value={`@${h.me.username}`} readOnly style={{ opacity: 0.65 }} /></label>
              <label><span className="hq-label">School</span><input className="hq-input" value={school} onChange={(e) => setSchool(e.target.value)} /></label>
            </div>
          )}

          {tab === "about" && (
            <div style={{ display: "grid", gap: 16 }}>
              <label><span className="hq-label">Bio · {bio.length}/240</span>
                <textarea className="hq-textarea" rows={5} maxLength={240} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
              <div className="hq-card hq-card--tight">
                <span className="hq-label">Live preview</span>
                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <Avatar person={preview} size={48} />
                  <div><b style={{ fontSize: 15 }}>{name || "Your name"}</b><p className="hq-meta">@{h.me.username}</p>
                    <p className="hq-muted" style={{ fontSize: 14, marginTop: 6, lineHeight: 1.55 }}>{bio || "Your bio appears here."}</p></div>
                </div>
              </div>
            </div>
          )}

          {tab === "skills" && (
            <div style={{ display: "grid", gap: 20 }}>
              <div>
                <span className="hq-label">Skills · self-declared</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {INTERESTS.map((i) => (
                    <button key={i} className="hq-chip" aria-pressed={skills.includes(i)}
                      onClick={() => setSkills((s) => s.includes(i) ? s.filter((x) => x !== i) : [...s, i])}>{i}</button>
                  ))}
                </div>
                {h.me.verified.length > 0 && (
                  <p className="hq-meta" style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    <Shield size={13} style={{ color: "var(--mint)" }} />Verified by assessment: {h.me.verified.join(", ")}
                  </p>
                )}
              </div>
              <div>
                <span className="hq-label">Interests · used for recommendations</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {INTERESTS.map((i) => (
                    <button key={i} className="hq-chip" aria-pressed={interests.includes(i)}
                      onClick={() => setInterests((s) => s.includes(i) ? s.filter((x) => x !== i) : [...s, i])}>{i}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "portfolio" && (
            <div style={{ display: "grid", gap: 12 }}>
              {h.me.projects.length === 0 ? <p className="hq-meta">No projects yet. Projects you publish in Submissions appear here.</p>
                : h.me.projects.map((p) => (
                  <div key={p.id} className="hq-card hq-card--tight" style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ width: 44, height: 44, borderRadius: 12, background: `${p.tone}22`, border: `1px solid ${p.tone}55`, display: "grid", placeItems: "center", color: p.tone, fontWeight: 800 }}>{p.name.slice(0, 2).toUpperCase()}</span>
                    <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 14.5 }}>{p.name}</b><span className="hq-meta">{p.desc}</span></span>
                    <span className="hq-badge">{p.tags[0]}</span>
                  </div>
                ))}
              <p className="hq-meta">Portfolio items link to your Submissions workspace. Private submissions are never shown here.</p>
            </div>
          )}
        </div>
        {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 14 }}>{err}</p>}
      </Dialog>
      {crop && <AvatarCropper file={crop} onCancel={() => setCrop(null)} onSave={(d) => { setAvatar(d); setCrop(null); }} />}
    </>
  );
}

/* ═══════════ REQUEST TO CHAT ═══════════ */

function RequestDialog({ person, onClose }: { person: Student; onClose: () => void }) {
  const h = useHub();
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  return (
    <Dialog title={`Request to chat with ${person.name}`} description="They must accept before you can exchange messages." onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={() => { const r = h.requestChat(person.id, note); if (!r.ok) setErr(r.error); else onClose(); }}><Send />Send request</button>
      </>}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <Avatar person={person} size={48} presence />
        <div><b style={{ fontSize: 15 }}>{person.name}</b><p className="hq-meta">@{person.username} · {person.school}</p></div>
      </div>
      <label><span className="hq-label">Introduction</span>
        <textarea className="hq-textarea" autoFocus rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Say why you'd like to connect…" /></label>
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 10 }}>{err}</p>}
    </Dialog>
  );
}

/* ═══════════ PROFILE ═══════════ */

export function Profile({
  username, onBack, onCommunity, onChat,
}: { username: string; onBack: () => void; onCommunity: (id: string) => void; onChat: (id: string) => void }) {
  const h = useHub();
  const person = h.byUsername(username) ?? h.me;
  const isMe = person.id === h.s.me;
  const [tab, setTab] = useState<"overview" | "posts" | "projects" | "badges" | "activity">("overview");
  const [edit, setEdit] = useState(false);
  const [request, setRequest] = useState(false);
  const [report, setReport] = useState(false);
  const [block, setBlock] = useState(false);
  const following = h.s.following.includes(person.id);
  const blocked = h.s.blocked.includes(person.id);
  const conv = h.convWith(person.id);
  const pending = h.s.requests.find((r) => r.from === h.s.me && r.to === person.id && r.status === "pending");
  const posts = h.s.posts.filter((p) => p.author === person.id && p.visibility === "public");
  const communities = h.s.communities.filter((c) => c.members.includes(person.id) && c.visibility !== "invite");
  const mutual = h.s.connections.filter((c) => person.id !== h.s.me && h.s.students.find((s) => s.id === person.id) && c !== person.id);

  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 860 }}>
      <BackButton label="Back" onClick={onBack} />

      <div className="hq-card" style={{ padding: 0, overflow: "hidden", marginTop: 12 }}>
        <div className="hq-cover" />
        <div style={{ padding: "0 24px 24px", marginTop: -52 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <span style={{ border: "4px solid var(--surface)", borderRadius: 999, display: "inline-flex" }}>
              <Avatar person={person} size={104} presence />
            </span>
            <div style={{ flex: 1, minWidth: 200, paddingBottom: 6 }}>
              <h1 className="hq-h1">{person.name}</h1>
              <p className="hq-meta" style={{ marginTop: 2 }}>@{person.username} · {person.school}</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingBottom: 6 }}>
              {isMe ? (
                <button className="hq-btn hq-btn--primary" onClick={() => setEdit(true)}><Pencil />Edit profile</button>
              ) : (
                <>
                  <button className="hq-btn hq-btn--primary" onClick={() => h.toggleFollow(person.id)}>{following ? <Check /> : <UserRoundPlus />}{following ? "Following" : "Follow"}</button>
                  {conv ? <button className="hq-btn" onClick={() => onChat(conv.id)}><MessageCircle />Message</button>
                    : pending ? <button className="hq-btn" onClick={() => { h.cancelRequest(pending.id); h.toast("Request cancelled"); }}>Request sent</button>
                    : <button className="hq-btn" onClick={() => setRequest(true)} disabled={blocked}><MessageCircle />Request to chat</button>}
                  <Menu trigger={(_o, t) => <button className="hq-btn hq-btn--icon" onClick={t} aria-label="Profile options"><Shield /></button>}
                    items={[
                      { label: h.s.muted.includes(person.id) ? "Unmute" : "Mute posts", icon: <BellOff />, on: () => h.toggleMuteUser(person.id) },
                      { label: "Report profile", icon: <Flag />, on: () => setReport(true), danger: true },
                      { label: blocked ? "Unblock" : "Block", icon: <UserRoundX />, on: () => setBlock(true), danger: true },
                    ]} />
                </>
              )}
            </div>
          </div>

          <p className="hq-muted" style={{ marginTop: 16, fontSize: 15, lineHeight: 1.6, maxWidth: 620 }}>{person.bio}</p>

          <div style={{ display: "flex", gap: 20, marginTop: 16, flexWrap: "wrap" }}>
            <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Calendar size={14} />Joined {fullDate(person.joined)}</span>
            <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><UsersRound size={14} />{communities.length} communities</span>
            <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Award size={14} />{person.badges.length} badges</span>
            {!isMe && mutual.length > 0 && <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Sparkles size={14} />{mutual.length} mutual connections</span>}
          </div>

          <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
            {person.skills.map((sk) => (
              <span key={sk} className="hq-badge" style={person.verified.includes(sk) ? { color: "var(--mint)", borderColor: "color-mix(in srgb, var(--mint) 40%, transparent)" } : undefined}>
                {person.verified.includes(sk) && <Shield size={12} />}{sk}
              </span>
            ))}
          </div>
        </div>

        <div className="hq-scroll" style={{ display: "flex", gap: 6, padding: "0 24px 18px", overflowX: "auto" }}>
          {(["overview", "posts", "projects", "badges", "activity"] as const).map((t) => (
            <button key={t} className="hq-chip" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t === "badges" ? "Achievements" : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        {tab === "overview" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div className="hq-card">
              <h2 className="hq-h2">Featured projects</h2>
              {person.projects.length === 0 ? <p className="hq-meta" style={{ marginTop: 10 }}>No public projects yet.</p> : (
                <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", marginTop: 14 }}>
                  {person.projects.slice(0, 2).map((p) => (
                    <div key={p.id}>
                      <ArtTile tone={p.tone} label={p.name.toUpperCase()} ratio={1.6} />
                      <b style={{ display: "block", fontSize: 14.5, marginTop: 10 }}>{p.name}</b>
                      <p className="hq-muted" style={{ fontSize: 13.5, marginTop: 4, lineHeight: 1.5 }}>{p.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="hq-card">
              <h2 className="hq-h2">Communities</h2>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                {communities.map((c) => (
                  <button key={c.id} className="hq-chip" onClick={() => onCommunity(c.id)}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: c.color }} />{c.name}
                  </button>
                ))}
                {communities.length === 0 && <p className="hq-meta">No visible communities.</p>}
              </div>
              <p className="hq-meta" style={{ marginTop: 12 }}>Private communities and conversations are never shown on a profile.</p>
            </div>
          </div>
        )}

        {tab === "posts" && (
          posts.length === 0 ? <div className="hq-card"><Empty icon={<MessageCircle size={26} />} title="No posts yet" body={isMe ? "Share a project or ask a question to get started." : `${person.name} hasn't posted publicly yet.`} /></div>
            : <div style={{ display: "grid", gap: 20 }}>{posts.map((p) => <PostCard key={p.id} post={p} onProfile={() => undefined} onCommunity={onCommunity} />)}</div>
        )}

        {tab === "projects" && (
          person.projects.length === 0 ? <div className="hq-card"><Empty icon={<Zap size={26} />} title="No projects yet" body="Published projects from Submissions appear here." /></div>
            : <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
              {person.projects.map((p) => (
                <div key={p.id} className="hq-card">
                  <ArtTile tone={p.tone} label={p.name.toUpperCase()} ratio={1.5} />
                  <b style={{ display: "block", fontSize: 15, marginTop: 12 }}>{p.name}</b>
                  <p className="hq-muted" style={{ fontSize: 13.5, marginTop: 6, lineHeight: 1.55 }}>{p.desc}</p>
                  <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>{p.tags.map((t) => <span key={t} className="hq-badge">{t}</span>)}</div>
                </div>
              ))}
            </div>
        )}

        {tab === "badges" && (
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
            {person.badges.map((b) => (
              <div key={b.id} className="hq-card hq-card--tight" style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 14, background: "var(--accent-soft)", color: "var(--accent)", border: "1px solid var(--accent-line)" }}><Award size={20} /></span>
                <span><b style={{ display: "block", fontSize: 14.5 }}>{b.name}</b><span className="hq-meta">{b.why}</span></span>
              </div>
            ))}
            {person.badges.length === 0 && <p className="hq-meta">No badges earned yet.</p>}
          </div>
        )}

        {tab === "activity" && (
          h.s.prefs.showActivity || isMe ? (
            <div className="hq-card">
              <h2 className="hq-h2">Recent activity</h2>
              <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
                {posts.slice(0, 5).map((p) => (
                  <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--accent)", marginTop: 7, flexShrink: 0 }} />
                    <span style={{ flex: 1 }}><span className="hq-meta">Posted in {p.topic} · {timeAgo(p.at)} ago</span>
                      <p className="hq-muted" style={{ fontSize: 14, marginTop: 2 }}>{p.text.slice(0, 110)}…</p></span>
                  </div>
                ))}
                {posts.length === 0 && <p className="hq-meta">No public activity.</p>}
              </div>
            </div>
          ) : <div className="hq-card"><Empty icon={<Eye size={26} />} title="Activity is private" body={`${person.name} has chosen not to share recent activity.`} /></div>
        )}
      </div>

      {edit && <EditProfile onClose={() => setEdit(false)} />}
      {request && <RequestDialog person={person} onClose={() => setRequest(false)} />}
      {report && <ReportDialog kind="profile" refId={person.id} onClose={() => setReport(false)} />}
      {block && <Confirm title={blocked ? "Unblock student?" : "Block student?"}
        body={blocked ? "They will be able to send you a new chat request." : "They will not be able to send chat requests or interact with your posts."}
        confirm={blocked ? "Unblock" : "Block"} danger onConfirm={() => h.toggleBlock(person.id)} onClose={() => setBlock(false)} />}
    </div>
  );
}

/* ═══════════ SETTINGS ═══════════ */

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", cursor: "pointer", borderBottom: "1px solid var(--line)", minHeight: 44 }}>
      <span style={{ flex: 1 }}>
        <span style={{ display: "block", fontSize: 14.5, fontWeight: 600 }}>{label}</span>
        {hint && <span className="hq-meta" style={{ display: "block", marginTop: 2 }}>{hint}</span>}
      </span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--accent)", flexShrink: 0 }} />
    </label>
  );
}

export function Settings() {
  const h = useHub();
  const [tab, setTab] = useState<"appearance" | "privacy" | "notifications" | "safety" | "about">("appearance");
  const p = h.s.prefs;
  const set = (patch: Partial<Prefs>) => h.setPrefs(patch);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 780 }}>
      <header style={{ marginBottom: 20 }}>
        <p className="hq-eyebrow">Your Hub</p>
        <h1 className="hq-h1" style={{ marginTop: 6 }}>Settings</h1>
        <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5 }}>Appearance, privacy, notifications and safety — all saved to this device.</p>
      </header>

      <div className="hq-scroll" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 20 }}>
        {([["appearance", "Appearance", <Palette size={15} key="a" />], ["privacy", "Privacy", <Lock size={15} key="p" />], ["notifications", "Notifications", <Bell size={15} key="n" />], ["safety", "Safety", <Shield size={15} key="s" />], ["about", "About", <BookOpen size={15} key="b" />]] as const).map(([id, label, icon]) => (
          <button key={id} className="hq-chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{icon}{label}</button>
        ))}
      </div>

      {tab === "appearance" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="hq-card">
            <h2 className="hq-h2">Theme</h2>
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", marginTop: 14 }}>
              {([["dark", "Dark", <Moon size={18} key="d" />], ["light", "Light", <Sun size={18} key="l" />], ["system", "System", <Monitor size={18} key="s" />]] as const).map(([id, label, icon]) => (
                <button key={id} onClick={() => set({ theme: id })} aria-pressed={p.theme === id} style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 18, minHeight: 44,
                  borderRadius: 14, cursor: "pointer", fontWeight: 650, fontSize: 14,
                  border: `1px solid ${p.theme === id ? "var(--accent)" : "var(--line)"}`,
                  background: p.theme === id ? "var(--accent-soft)" : "var(--surface-2)",
                  color: p.theme === id ? "var(--accent)" : "var(--fg-2)",
                }}>{icon}{label}</button>
              ))}
            </div>
          </div>

          <div className="hq-card">
            <h2 className="hq-h2">Accent colour</h2>
            <p className="hq-meta" style={{ marginTop: 4 }}>Applies across buttons, bubbles, badges and highlights.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              {ACCENTS.map((a) => (
                <button key={a.id} onClick={() => set({ accent: a.id })} aria-pressed={p.accent === a.id} title={a.label}
                  style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "8px 14px 8px 8px", minHeight: 44, borderRadius: 999, cursor: "pointer",
                    border: `1px solid ${p.accent === a.id ? a.hex : "var(--line)"}`, background: p.accent === a.id ? `${a.hex}22` : "var(--surface-2)",
                    color: p.accent === a.id ? a.hex : "var(--fg-2)", fontSize: 13, fontWeight: 650,
                  }}>
                  <span style={{ width: 24, height: 24, borderRadius: 999, background: a.hex, display: "grid", placeItems: "center", color: "#08111e" }}>{p.accent === a.id && <Check size={14} />}</span>
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hq-card">
            <h2 className="hq-h2">Density & motion</h2>
            <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <Gauge size={18} style={{ color: "var(--fg-3)" }} />
                <span style={{ flex: 1, fontSize: 14.5, fontWeight: 600 }}>Spacing</span>
                <Segmented value={p.density} onChange={(v) => set({ density: v })} label="Density"
                  options={[{ id: "comfortable", label: "Comfortable" }, { id: "compact", label: "Compact" }]} />
              </div>
              <Toggle on={p.motion === "reduced"} onChange={(v) => set({ motion: v ? "reduced" : "full" })} label="Reduce motion" hint="Minimise animations and transitions across the Hub." />
            </div>
          </div>
        </div>
      )}

      {tab === "privacy" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="hq-card">
            <h2 className="hq-h2">Who can reach you</h2>
            <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
              <label><span className="hq-label">Chat requests</span>
                <select className="hq-select" value={p.whoCanRequest} onChange={(e) => set({ whoCanRequest: e.target.value as Prefs["whoCanRequest"] })}>
                  <option value="everyone">Anyone in the Hub</option><option value="followers">People I follow</option><option value="nobody">Nobody</option>
                </select></label>
              <label><span className="hq-label">Profile visibility</span>
                <select className="hq-select" value={p.profileVisibility} onChange={(e) => set({ profileVisibility: e.target.value as Prefs["profileVisibility"] })}>
                  <option value="everyone">Everyone</option><option value="students">Verified students</option><option value="connections">Connections only</option>
                </select></label>
              <label><span className="hq-label">Who can follow you</span>
                <select className="hq-select" value={p.whoCanFollow} onChange={(e) => set({ whoCanFollow: e.target.value as Prefs["whoCanFollow"] })}>
                  <option value="everyone">Anyone</option><option value="approval">Requires approval</option>
                </select></label>
            </div>
          </div>
          <div className="hq-card">
            <h2 className="hq-h2">What others can see</h2>
            <div style={{ marginTop: 8 }}>
              <Toggle on={p.showPresence} onChange={(v) => set({ showPresence: v })} label="Show online status" hint="When off, you appear offline and cannot see others' presence." />
              <Toggle on={p.readReceipts} onChange={(v) => set({ readReceipts: v })} label="Read receipts" hint="Blue double ticks. Turning this off also hides others' receipts from you." />
              <Toggle on={p.showActivity} onChange={(v) => set({ showActivity: v })} label="Show recent activity" />
              <Toggle on={p.showProjects} onChange={(v) => set({ showProjects: v })} label="Show portfolio projects" />
              <Toggle on={p.discoverable} onChange={(v) => set({ discoverable: v })} label="Appear in student search" />
            </div>
            <label style={{ display: "block", marginTop: 16 }}><span className="hq-label">Your presence</span>
              <select className="hq-select" value={p.presence} onChange={(e) => set({ presence: e.target.value as Prefs["presence"] })}>
                <option value="online">Online</option><option value="away">Away</option><option value="busy">Do not disturb</option><option value="invisible">Invisible</option>
              </select></label>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="hq-card">
            <h2 className="hq-h2">Delivery</h2>
            <div style={{ marginTop: 8 }}>
              <Toggle on={p.notifInApp} onChange={(v) => set({ notifInApp: v })} label="In-app notifications" />
              <Toggle on={p.notifEmail} onChange={(v) => set({ notifEmail: v })} label="Email digest" hint="Requires a connected mail service." />
              <Toggle on={p.notifBrowser} onChange={async (v) => {
                if (!v) return set({ notifBrowser: false });
                if (!("Notification" in window)) return h.toast("This browser does not support notifications", "err");
                const perm = await Notification.requestPermission();
                set({ notifBrowser: perm === "granted" });
                h.toast(perm === "granted" ? "Browser permission granted — delivery needs the push service" : "Permission not granted", perm === "granted" ? "ok" : "err");
              }} label="Browser notifications" hint={"Notification" in window ? `Permission: ${Notification.permission}` : "Unsupported"} />
            </div>
          </div>
          <div className="hq-card">
            <h2 className="hq-h2">Quiet hours</h2>
            <Toggle on={p.dnd} onChange={(v) => set({ dnd: v })} label="Do not disturb" hint="Pauses non-urgent notifications. Security alerts still arrive." />
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr", marginTop: 14 }}>
              <label><span className="hq-label">From</span><input className="hq-input" type="time" value={p.quietFrom} onChange={(e) => set({ quietFrom: e.target.value })} /></label>
              <label><span className="hq-label">Until</span><input className="hq-input" type="time" value={p.quietTo} onChange={(e) => set({ quietTo: e.target.value })} /></label>
            </div>
          </div>
          <div className="hq-card">
            <h2 className="hq-h2">Muted conversations</h2>
            {h.s.conversations.filter((c) => c.muted).length === 0 ? <p className="hq-meta" style={{ marginTop: 8 }}>Nothing muted.</p> : (
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                {h.s.conversations.filter((c) => c.muted).map((c) => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <BellOff size={16} style={{ color: "var(--fg-3)" }} /><span style={{ flex: 1, fontSize: 14 }}>{c.name}</span>
                    <button className="hq-btn hq-btn--sm" onClick={() => h.toggleConvMute(c.id)}>Unmute</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "safety" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="hq-card">
            <h2 className="hq-h2">Blocked accounts · {h.s.blocked.length}</h2>
            {h.s.blocked.length === 0 ? <p className="hq-meta" style={{ marginTop: 8 }}>You haven't blocked anyone.</p> : (
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                {h.s.blocked.map((id) => (
                  <div key={id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar person={h.student(id)} size={32} /><span style={{ flex: 1, fontSize: 14 }}>{h.student(id).name}</span>
                    <button className="hq-btn hq-btn--sm" onClick={() => h.toggleBlock(id)}>Unblock</button>
                  </div>
                ))}
              </div>
            )}
            <p className="hq-meta" style={{ marginTop: 12 }}>Blocking prevents new chat requests and hides their posts from your feed.</p>
          </div>
          <div className="hq-card">
            <h2 className="hq-h2">Muted accounts · {h.s.muted.length}</h2>
            {h.s.muted.length === 0 ? <p className="hq-meta" style={{ marginTop: 8 }}>No muted accounts.</p> : (
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                {h.s.muted.map((id) => (
                  <div key={id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar person={h.student(id)} size={32} /><span style={{ flex: 1, fontSize: 14 }}>{h.student(id).name}</span>
                    <button className="hq-btn hq-btn--sm" onClick={() => h.toggleMuteUser(id)}>Unmute</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="hq-card">
            <h2 className="hq-h2">Your reports · {h.s.reports.length}</h2>
            {h.s.reports.length === 0 ? <p className="hq-meta" style={{ marginTop: 8 }}>No reports submitted.</p> : (
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                {h.s.reports.slice(0, 8).map((r) => (
                  <div key={r.id} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13.5 }}>
                    <Flag size={14} style={{ color: "var(--coral)" }} /><span style={{ flex: 1 }}>{r.kind} · {r.reason}</span>
                    <span className="hq-meta">{timeAgo(r.at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "about" && (
        <div className="hq-card">
          <h2 className="hq-h2">About this Hub</h2>
          <p className="hq-muted" style={{ marginTop: 10, fontSize: 14.5, lineHeight: 1.65 }}>
            The Student Hub is CodeQuest's social application. It shares your CodeQuest identity but runs its own navigation,
            messaging, communities and Battle Arena.
          </p>
          <div className="hq-card hq-card--tight" style={{ marginTop: 16, borderColor: "color-mix(in srgb, var(--amber) 40%, transparent)" }}>
            <b style={{ fontSize: 14, color: "var(--amber)" }}>Frontend prototype</b>
            <p className="hq-muted" style={{ fontSize: 13.5, marginTop: 6, lineHeight: 1.6 }}>
              Messages, posts and preferences are stored in this browser. Delivery ticks, presence and typing are local
              simulations. Production requires the Hub backend for real-time delivery, durable storage, server-side
              permissions and authoritative battle scoring.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            <button className="hq-btn hq-btn--danger" onClick={() => setResetOpen(true)}><RotateCcw />Reset demo data</button>
          </div>
        </div>
      )}

      {resetOpen && <Confirm title="Reset Hub data?" body="This restores the original sample students, conversations, posts and communities." confirm="Reset" danger onConfirm={h.reset} onClose={() => setResetOpen(false)} />}
    </div>
  );
}

export { GraduationCap as _Grad };
