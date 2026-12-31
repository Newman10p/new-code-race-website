import {
  useCallback, useEffect, useId, useRef, useState, type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle, Check, CheckCheck, ChevronLeft, Copy, Download, Expand, Flag,
  Play, X,
} from "lucide-react";
import { useHub, type Student } from "./store";

/* ═══════════ Avatar ═══════════ */

export function Avatar({
  person, size = 40, presence = false, ring = false, onClick,
}: { person: Student; size?: number; presence?: boolean; ring?: boolean; onClick?: () => void }) {
  const { s } = useHub();
  const show = presence && s.prefs.showPresence && person.presence !== "invisible";
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      {...(onClick ? { onClick, type: "button" as const, "aria-label": `Open ${person.name}'s profile` } : {})}
      className="hq-avatar"
      style={{ width: size, height: size, background: person.color, fontSize: Math.max(10, size * 0.36), cursor: onClick ? "pointer" : undefined }}
    >
      {ring && <span className="hq-avatar__ring" />}
      {person.avatar
        ? <img src={person.avatar} alt="" width={size} height={size} loading="lazy" />
        : person.initials}
      {show && <span className="hq-presence" data-state={person.presence} title={person.presence} />}
    </Tag>
  );
}

/* ═══════════ Overlays ═══════════ */

function useDismiss(onClose: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
}

export function Dialog({
  title, description, onClose, children, wide, footer,
}: { title: string; description?: string; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const id = useId();
  useDismiss(onClose);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("input,textarea,button,select")?.focus(); }, []);
  return createPortal(
    <div className="hq-scrim hq-scrim--center" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className={`hq-dialog hq-scroll${wide ? " hq-dialog--wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={id}>
        <div className="hq-overlay-head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id={id} className="hq-h2">{title}</h2>
            {description && <p className="hq-meta" style={{ marginTop: 2 }}>{description}</p>}
          </div>
          <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={onClose} aria-label="Close dialog"><X /></button>
        </div>
        <div className="hq-overlay-body">{children}</div>
        {footer && <div className="hq-overlay-head" style={{ position: "sticky", top: "auto", bottom: 0, borderBottom: 0, borderTop: "1px solid var(--line)", justifyContent: "flex-end", gap: 8 }}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Sheet({
  title, description, onClose, children, footer,
}: { title: string; description?: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const id = useId();
  useDismiss(onClose);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  return createPortal(
    <div className="hq-scrim hq-scrim--bottom" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        className="hq-sheet hq-scroll" role="dialog" aria-modal="true" aria-labelledby={id}
        style={{ transform: drag ? `translateY(${drag}px)` : undefined, transition: start.current === null ? "transform .22s ease" : undefined }}
      >
        <div
          onTouchStart={(e) => { start.current = e.touches[0].clientY; }}
          onTouchMove={(e) => { if (start.current !== null) setDrag(Math.max(0, e.touches[0].clientY - start.current)); }}
          onTouchEnd={() => { if (drag > 110) onClose(); else setDrag(0); start.current = null; }}
          style={{ touchAction: "none", padding: "2px 0 6px" }}
        >
          <div className="hq-sheet__grip" />
        </div>
        <div className="hq-overlay-head" style={{ paddingTop: 4 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id={id} className="hq-h2">{title}</h2>
            {description && <p className="hq-meta" style={{ marginTop: 2 }}>{description}</p>}
          </div>
          <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={onClose} aria-label="Close sheet"><X /></button>
        </div>
        <div className="hq-overlay-body">{children}</div>
        {footer && <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "0 24px 24px" }}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  useDismiss(onClose);
  return createPortal(
    <div className="hq-scrim hq-scrim--right" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="hq-drawer hq-scroll" role="dialog" aria-modal="true" aria-labelledby={id}>
        <div className="hq-overlay-head">
          <h2 id={id} className="hq-h2" style={{ flex: 1 }}>{title}</h2>
          <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={onClose} aria-label="Close panel"><X /></button>
        </div>
        <div className="hq-overlay-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Confirm({
  title, body, confirm = "Confirm", danger, onConfirm, onClose,
}: { title: string; body: string; confirm?: string; danger?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className={`hq-btn ${danger ? "hq-btn--danger" : "hq-btn--primary"}`} onClick={() => { onConfirm(); onClose(); }}>{confirm}</button>
      </>}>
      <p className="hq-muted" style={{ fontSize: 14.5, lineHeight: 1.6 }}>{body}</p>
    </Dialog>
  );
}

/* ═══════════ Menu ═══════════ */

export function Menu({
  trigger, items, align = "right",
}: {
  trigger: (open: boolean, toggle: () => void) => ReactNode;
  items: ({ label: string; icon?: ReactNode; on: () => void; danger?: boolean } | "sep")[];
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      {trigger(open, () => setOpen((v) => !v))}
      {open && (
        <div className="hq-menu" role="menu" style={{ position: "absolute", top: "calc(100% + 6px)", [align]: 0 } as React.CSSProperties}>
          {items.map((it, i) => it === "sep"
            ? <hr key={i} />
            : <button key={i} role="menuitem" data-danger={it.danger || undefined} onClick={() => { it.on(); setOpen(false); }}>{it.icon}{it.label}</button>)}
        </div>
      )}
    </div>
  );
}

/* ═══════════ Small parts ═══════════ */

export function Segmented<T extends string>({
  value, onChange, options, label,
}: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div className="hq-seg" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Empty({
  icon, title, body, action,
}: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "56px 24px", gap: 12 }}>
      <div style={{
        width: 60, height: 60, display: "grid", placeItems: "center", borderRadius: 18,
        background: "var(--accent-soft)", color: "var(--accent)", border: "1px solid var(--accent-line)",
      }}>{icon}</div>
      <h3 className="hq-h2">{title}</h3>
      <p className="hq-muted" style={{ maxWidth: 380, fontSize: 14.5, lineHeight: 1.6 }}>{body}</p>
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

export function Skeleton({ h = 16, w = "100%", r }: { h?: number; w?: number | string; r?: number }) {
  return <div className="hq-skel" style={{ height: h, width: w, borderRadius: r }} />;
}

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="hq-btn hq-btn--ghost hq-btn--sm" onClick={onClick} style={{ paddingLeft: 6 }}>
      <ChevronLeft />{label}
    </button>
  );
}

export function Ticks({ state }: { state: string }) {
  if (state === "sending") return <span aria-label="Sending" title="Sending" style={{ display: "inline-flex", width: 15, height: 15, alignItems: "center", justifyContent: "center", fontSize: 10 }}>◷</span>;
  if (state === "failed") return <AlertTriangle aria-label="Failed to send" style={{ color: "var(--coral)" }} />;
  if (state === "sent") return <Check aria-label="Sent" />;
  if (state === "read") return <CheckCheck className="hq-tick--read" aria-label="Read" />;
  return <CheckCheck aria-label="Delivered" />;
}

export function Toasts() {
  const { toasts, dismissToast } = useHub();
  if (!toasts.length) return null;
  return createPortal(
    <div className="hq-toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="hq-toast" data-tone={t.tone}>
          <span style={{ color: t.tone === "err" ? "var(--coral)" : t.tone === "ok" ? "var(--mint)" : "var(--accent)", display: "inline-flex" }}>
            {t.tone === "err" ? <AlertTriangle /> : <Check />}
          </span>
          <span style={{ flex: 1 }}>{t.text}</span>
          {t.undo && <button className="hq-btn hq-btn--sm" onClick={() => { t.undo!(); dismissToast(t.id); }}>Undo</button>}
          <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" onClick={() => dismissToast(t.id)} aria-label="Dismiss"><X /></button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/* ═══════════ Generated media (no stock imagery) ═══════════ */

export function ArtTile({
  tone, label, ratio = 1.5, onClick, tall,
}: { tone: string; label: string; ratio?: number; onClick?: () => void; tall?: boolean }) {
  const seed = label.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const bars = Array.from({ length: 7 }, (_, i) => 24 + ((seed * (i + 3)) % 66));
  return (
    <button
      type="button" onClick={onClick} className="hq-media"
      style={{ display: "block", width: "100%", aspectRatio: tall ? "0.85" : String(ratio), cursor: onClick ? "zoom-in" : "default", border: onClick ? undefined : "1px solid var(--line)", padding: 0 }}
      aria-label={onClick ? `Open ${label}` : label}
    >
      <span style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 120% at 12% 0%, ${tone}44, transparent 62%), radial-gradient(80% 100% at 100% 100%, ${tone}22, transparent 60%)` }} />
      <svg viewBox="0 0 300 180" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
        <defs>
          <pattern id={`hex${seed}`} width="30" height="52" patternUnits="userSpaceOnUse">
            <path d="M15 1l13 7.5v15L15 31 2 23.5v-15z" fill="none" stroke={tone} strokeOpacity="0.22" />
          </pattern>
        </defs>
        <rect width="300" height="180" fill={`url(#hex${seed})`} />
        {bars.map((h, i) => (
          <rect key={i} x={26 + i * 36} y={150 - h} width="20" height={h} rx="3" fill={tone} opacity={i === bars.length - 1 ? 0.9 : 0.32} />
        ))}
      </svg>
      <span style={{ position: "absolute", left: 12, bottom: 10, fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", color: tone, textTransform: "uppercase" }}>{label}</span>
      {onClick && <span style={{ position: "absolute", right: 10, top: 10, display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: 999, background: "rgba(0,0,0,.42)", color: "#fff" }}><Expand size={14} /></span>}
    </button>
  );
}

export function MediaViewer({
  images, index, onClose,
}: { images: { id: string; tone: string; label: string; ratio: number }[]; index: number; onClose: () => void }) {
  const [i, setI] = useState(index);
  useDismiss(onClose);
  const go = useCallback((d: number) => setI((v) => (v + d + images.length) % images.length), [images.length]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go]);
  const cur = images[i];
  return createPortal(
    <div className="hq-scrim hq-scrim--center" style={{ background: "rgba(0,0,0,.92)", flexDirection: "column", gap: 16 }} onClick={onClose}>
      <div style={{ position: "absolute", top: "calc(16px + var(--safe-t))", right: 16, display: "flex", gap: 8 }}>
        <span className="hq-badge" style={{ background: "rgba(255,255,255,.1)", color: "#fff", borderColor: "rgba(255,255,255,.2)" }}>{i + 1} / {images.length}</span>
        <button className="hq-btn hq-btn--icon" onClick={onClose} aria-label="Close viewer" style={{ background: "rgba(255,255,255,.1)", color: "#fff", borderColor: "rgba(255,255,255,.2)" }}><X /></button>
      </div>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "min(920px, 92vw)" }}>
        <ArtTile tone={cur.tone} label={cur.label} ratio={cur.ratio} />
      </div>
      {images.length > 1 && (
        <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 8 }}>
          <button className="hq-btn" onClick={() => go(-1)} aria-label="Previous image"><ChevronLeft />Prev</button>
          <button className="hq-btn" onClick={() => go(1)} aria-label="Next image">Next</button>
        </div>
      )}
    </div>,
    document.body,
  );
}

/* ═══════════ Code: highlighting + real sandboxed execution ═══════════ */

const KEYWORDS = /\b(def|return|if|elif|else|for|while|in|import|from|as|class|try|except|finally|with|lambda|None|True|False|and|or|not|const|let|var|function|new|await|async|export|default|typeof|instanceof|throw|catch|switch|case|break|continue|this|null|undefined|true|false)\b/;

function highlight(code: string, lang: string) {
  const out: ReactNode[] = [];
  const lines = code.split("\n");
  lines.forEach((line, li) => {
    const parts: ReactNode[] = [];
    let rest = line;
    let k = 0;
    const commentToken = lang === "python" ? "#" : "//";
    const ci = rest.indexOf(commentToken);
    let comment = "";
    if (ci >= 0 && !rest.slice(0, ci).includes('"') && !rest.slice(0, ci).includes("'")) {
      comment = rest.slice(ci); rest = rest.slice(0, ci);
    }
    const re = /("[^"]*"|'[^']*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+|[^\sA-Za-z_\d]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(rest))) {
      const [tok, str, num, fn, word] = m;
      if (str) parts.push(<span key={k++} className="hq-tok-str">{tok}</span>);
      else if (num) parts.push(<span key={k++} className="hq-tok-num">{tok}</span>);
      else if (fn) parts.push(<span key={k++} className={KEYWORDS.test(tok) ? "hq-tok-key" : "hq-tok-fn"}>{tok}</span>);
      else if (word) parts.push(<span key={k++} className={KEYWORDS.test(tok) ? "hq-tok-key" : undefined}>{tok}</span>);
      else parts.push(<span key={k++}>{tok}</span>);
    }
    if (comment) parts.push(<span key={k++} className="hq-tok-com">{comment}</span>);
    out.push(<span key={li}>{parts.length ? parts : " "}{"\n"}</span>);
  });
  return out;
}

type RunResult = { lines: string[]; error?: string; ms: number } | null;

/** Runs JavaScript in a sandboxed iframe with no same-origin access. */
function runSandboxed(code: string, onDone: (r: RunResult) => void) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.display = "none";
  const token = Math.random().toString(36).slice(2);
  const t0 = performance.now();
  let done = false;
  const finish = (r: RunResult) => {
    if (done) return;
    done = true;
    window.removeEventListener("message", onMsg);
    frame.remove();
    onDone(r);
  };
  const onMsg = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow) return;
    const d = e.data as { token?: string; lines?: string[]; error?: string };
    if (d?.token !== token) return;
    finish({ lines: d.lines ?? [], error: d.error, ms: performance.now() - t0 });
  };
  window.addEventListener("message", onMsg);
  const harness = `<!doctype html><meta charset="utf-8"><script>
  (function(){
    var lines=[];
    function fmt(v){ try{ return typeof v==="object"&&v!==null?JSON.stringify(v):String(v);}catch(e){return String(v);} }
    var c={log:function(){lines.push([].map.call(arguments,fmt).join(" "))},
           error:function(){lines.push("✕ "+[].map.call(arguments,fmt).join(" "))},
           warn:function(){lines.push("⚠ "+[].map.call(arguments,fmt).join(" "))},
           info:function(){lines.push([].map.call(arguments,fmt).join(" "))}};
    var err;
    try{
      var fn=new Function("console", ${JSON.stringify(code)});
      fn(c);
    }catch(e){ err=(e&&e.name?e.name+": ":"")+String(e&&e.message||e); }
    parent.postMessage({token:${JSON.stringify(token)},lines:lines,error:err},"*");
  })();
  <\/script>`;
  frame.srcdoc = harness;
  document.body.appendChild(frame);
  window.setTimeout(() => finish({ lines: [], error: "Execution timed out after 2000 ms", ms: 2000 }), 2000);
}

export function CodeBlock({
  language, title, code, collapsible = true, runnable,
}: { language: string; title?: string; code: string; collapsible?: boolean; runnable?: boolean }) {
  const { toast } = useHub();
  const [open, setOpen] = useState(!collapsible || code.split("\n").length <= 14);
  const [result, setResult] = useState<RunResult>(undefined as unknown as RunResult);
  const [running, setRunning] = useState(false);
  const canRun = runnable ?? /^(js|javascript|jsx|typescript|ts)$/i.test(language);

  const copy = () => { navigator.clipboard?.writeText(code); toast("Code copied to clipboard"); };
  const run = () => {
    setRunning(true);
    setResult(null);
    runSandboxed(code, (r) => { setResult(r); setRunning(false); });
  };

  return (
    <div className="hq-code">
      <div className="hq-code__bar">
        <span style={{ color: "var(--accent)" }}>{language}</span>
        {title && <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 600, color: "#7d8ea6", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>· {title}</span>}
        <span style={{ flex: 1 }} />
        {canRun && (
          <button onClick={run} disabled={running} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: 0, color: "#9ce6a0", cursor: "pointer", font: "inherit", fontSize: 11, fontWeight: 700 }}>
            <Play size={13} />{running ? "Running" : "Run"}
          </button>
        )}
        <button onClick={copy} aria-label="Copy code" style={{ display: "inline-flex", background: "none", border: 0, color: "#9fb3cc", cursor: "pointer" }}><Copy size={14} /></button>
        {collapsible && (
          <button onClick={() => setOpen((v) => !v)} style={{ background: "none", border: 0, color: "#9fb3cc", cursor: "pointer", font: "inherit", fontSize: 11, fontWeight: 700 }}>
            {open ? "Collapse" : "Expand"}
          </button>
        )}
      </div>
      {open && <pre className="hq-scroll"><code>{highlight(code, language.toLowerCase())}</code></pre>}
      {result && (
        <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", padding: "10px 13px", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, color: "#7d8ea6", fontSize: 10.5, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>
            Output · sandboxed · {result.ms.toFixed(0)} ms
          </div>
          {result.error && <div style={{ color: "#ff9a9a" }}>{result.error}</div>}
          {result.lines.length === 0 && !result.error && <div style={{ color: "#6b7c93" }}>(no output)</div>}
          {result.lines.map((l, i) => <div key={i} style={{ color: "#dbe6f3", whiteSpace: "pre-wrap" }}>{l}</div>)}
        </div>
      )}
    </div>
  );
}

/* ═══════════ Report dialog ═══════════ */

export function ReportDialog({
  kind, refId, onClose,
}: { kind: string; refId: string; onClose: () => void }) {
  const { report } = useHub();
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const reasons = ["Spam or advertising", "Harassment or bullying", "Inappropriate content", "Sharing live-round solutions", "Something else"];
  return (
    <Dialog title="Report content" description="Reports go to platform moderators and are reviewed against the community guidelines." onClose={onClose}
      footer={<>
        <button className="hq-btn" onClick={onClose}>Cancel</button>
        <button className="hq-btn hq-btn--primary" onClick={() => { const r = report(kind, refId, reason); if (!r.ok) setErr(r.error); else onClose(); }}>
          <Flag />Submit report
        </button>
      </>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {reasons.map((r) => (
          <label key={r} className="hq-chip" style={{ justifyContent: "flex-start", minHeight: 44, borderRadius: 12, width: "100%" }} aria-pressed={reason === r}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} style={{ accentColor: "var(--accent)" }} />
            {r}
          </label>
        ))}
        {reason === "Something else" && <textarea className="hq-textarea" rows={3} placeholder="Tell us what happened…" onChange={(e) => setReason(e.target.value)} />}
      </div>
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 10 }}>{err}</p>}
    </Dialog>
  );
}

export function FileChip({ name, size, ext }: { name: string; size: number; ext: string }) {
  const { toast } = useHub();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.09)" }}>
      <span style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 9, background: "var(--accent)", color: "var(--accent-ink)", fontSize: 10, fontWeight: 800, textTransform: "uppercase" }}>{ext}</span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", fontSize: 13.5, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
        <span style={{ fontSize: 11.5, opacity: 0.7 }}>{(size / 1000).toFixed(0)} KB</span>
      </span>
      <button className="hq-btn hq-btn--ghost hq-btn--icon hq-btn--sm" aria-label={`Download ${name}`} onClick={() => toast("Downloads are handled by the platform file service")}><Download /></button>
    </div>
  );
}
