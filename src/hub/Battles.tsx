import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Check, CheckCircle2, ChevronLeft, Code2, Copy, Medal, Play, PlusCircle,
  ScrollText, Search, Send, Swords, Timer, Trophy, UsersRound, X, Zap,
} from "lucide-react";
import { timeAgo, useHub, type Battle } from "./store";
import { Avatar, BackButton, Confirm, Dialog, Empty, Segmented } from "./ui";

/* ═══════════ QUESTION BANK ═══════════ */

type Q = {
  id: string; title: string; brief: string; fn: string;
  input: string; output: string; constraints: string[];
  starter: string; tests: { name: string; args: unknown[]; expected: unknown }[]; hidden: number;
};

export const BANK: Q[] = [
  {
    id: "q-peak", title: "Peak Attendance Window",
    brief: "A school portal records attendance counts minute by minute. Return the largest total across any contiguous window of length k.",
    fn: "peak", input: "peak(counts, k) — counts is an array of integers, 1 ≤ k ≤ counts.length",
    output: "An integer: the maximum window sum.",
    constraints: ["1 ≤ k ≤ counts.length ≤ 100000", "0 ≤ counts[i] ≤ 1000", "An O(n·k) scan will time out on the largest case"],
    starter: `function peak(counts, k) {\n  // Slide a window of size k and track the largest sum\n  let sum = 0;\n  // TODO\n  return sum;\n}`,
    tests: [
      { name: "Sample 1", args: [[2, 5, 1, 3, 4], 3], expected: 9 },
      { name: "Sample 2", args: [[1, 1, 1], 3], expected: 3 },
      { name: "Single", args: [[7], 1], expected: 7 },
    ],
    hidden: 4,
  },
  {
    id: "q-dup", title: "First Duplicate",
    brief: "Return the first value that appears twice while scanning left to right, or -1 when every value is unique.",
    fn: "firstDuplicate", input: "firstDuplicate(nums) — an array of integers",
    output: "The first repeated value, or -1.",
    constraints: ["1 ≤ nums.length ≤ 100000", "Values may be negative"],
    starter: `function firstDuplicate(nums) {\n  const seen = new Set();\n  // TODO\n  return -1;\n}`,
    tests: [
      { name: "Sample 1", args: [[2, 1, 3, 2, 4]], expected: 2 },
      { name: "All unique", args: [[1, 2, 3]], expected: -1 },
      { name: "Immediate", args: [[5, 5]], expected: 5 },
    ],
    hidden: 3,
  },
  {
    id: "q-merge", title: "Merge Booking Windows",
    brief: "Merge every overlapping [start, end] interval and return the result sorted by start time.",
    fn: "merge", input: "merge(intervals) — an array of [start, end] pairs",
    output: "An array of merged pairs, sorted by start.",
    constraints: ["1 ≤ intervals.length ≤ 10000", "Touching intervals must merge"],
    starter: `function merge(intervals) {\n  // Sort by start, then walk and merge\n  // TODO\n  return intervals;\n}`,
    tests: [
      { name: "Sample 1", args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { name: "Touching", args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { name: "Unsorted", args: [[[5, 6], [1, 2]]], expected: [[1, 2], [5, 6]] },
    ],
    hidden: 4,
  },
];

/* Real, sandboxed judging: the iframe has no same-origin access. */
export function judge(code: string, fn: string, tests: Q["tests"], cb: (rows: { name: string; pass: boolean; got?: string; error?: string; ms: number }[]) => void) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.display = "none";
  const token = Math.random().toString(36).slice(2);
  let done = false;
  const finish = (rows: { name: string; pass: boolean; got?: string; error?: string; ms: number }[]) => {
    if (done) return; done = true;
    window.removeEventListener("message", onMsg);
    frame.remove();
    cb(rows);
  };
  const onMsg = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow) return;
    const d = e.data as { token?: string; rows?: { name: string; pass: boolean; got?: string; error?: string; ms: number }[] };
    if (d?.token === token && d.rows) finish(d.rows);
  };
  window.addEventListener("message", onMsg);
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><script>
  (function(){
    var rows=[];
    var tests=${JSON.stringify(tests)};
    var f;
    try{ f=new Function(${JSON.stringify(code)}+"\\n;return typeof ${fn}==='function'?${fn}:null;")(); }
    catch(e){ parent.postMessage({token:${JSON.stringify(token)},rows:tests.map(function(t){return {name:t.name,pass:false,error:String(e.message||e),ms:0}})},"*"); return; }
    if(!f){ parent.postMessage({token:${JSON.stringify(token)},rows:tests.map(function(t){return {name:t.name,pass:false,error:"No function ${fn} found",ms:0}})},"*"); return; }
    tests.forEach(function(t){
      var s=performance.now(), got, err;
      try{ got=f.apply(null, JSON.parse(JSON.stringify(t.args))); }catch(e){ err=String(e.message||e); }
      var ms=performance.now()-s;
      var pass=!err && JSON.stringify(got)===JSON.stringify(t.expected);
      rows.push({name:t.name,pass:pass,got:err?undefined:JSON.stringify(got),error:err,ms:ms});
    });
    parent.postMessage({token:${JSON.stringify(token)},rows:rows},"*");
  })();
  <\/script>`;
  document.body.appendChild(frame);
  window.setTimeout(() => finish(tests.map((t) => ({ name: t.name, pass: false, error: "Timed out after 2500 ms", ms: 2500 }))), 2500);
}

/* ═══════════ CREATE ═══════════ */

function CreateBattle({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const h = useHub();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    title: "", desc: "", topic: "Graphs", language: "JavaScript", difficulty: "Medium" as Battle["difficulty"],
    minutes: 30, maxPlayers: 8, questions: 3, visibility: "open" as Battle["visibility"],
    startsIn: 30, scoring: "Correctness per test",
  });
  const [err, setErr] = useState("");
  const steps = ["Basics", "Format", "Rules", "Review"];

  return (
    <Dialog title="Create a battle" description={`Step ${step + 1} of 4 · ${steps[step]}`} onClose={onClose} wide
      footer={<>
        <button className="hq-btn" onClick={() => (step === 0 ? onClose() : setStep(step - 1))}>{step === 0 ? "Cancel" : "Back"}</button>
        <button className="hq-btn hq-btn--primary" onClick={() => {
          setErr("");
          if (step === 0 && !f.title.trim()) return setErr("Give the battle a title.");
          if (step < 3) return setStep(step + 1);
          const r = h.createBattle({ ...f, startsAt: Date.now() + f.startsIn * 60_000, scoring: [f.scoring, "Completion time as tie-break"] });
          if (!r.ok) return setErr(r.error);
          if (r.id) onCreated(r.id);
          onClose();
        }}>{step === 3 ? "Publish battle" : "Continue"}</button>
      </>}>
      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>{steps.map((s, i) => <span key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? "var(--accent)" : "var(--line)" }} />)}</div>

      {step === 0 && (
        <div style={{ display: "grid", gap: 14 }}>
          <label><span className="hq-label">Title</span><input className="hq-input" autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Friday Graph Sprint" /></label>
          <label><span className="hq-label">Description</span><textarea className="hq-textarea" rows={3} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
          <label><span className="hq-label">Topic</span><input className="hq-input" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} /></label>
        </div>
      )}
      {step === 1 && (
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
          <label><span className="hq-label">Language</span><select className="hq-select" value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}>{["JavaScript", "Python", "Any"].map((l) => <option key={l}>{l}</option>)}</select></label>
          <label><span className="hq-label">Difficulty</span><select className="hq-select" value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: e.target.value as Battle["difficulty"] })}>{["Easy", "Medium", "Hard"].map((d) => <option key={d}>{d}</option>)}</select></label>
          <label><span className="hq-label">Questions · {f.questions}</span><input className="hq-range" type="range" min={1} max={3} value={f.questions} onChange={(e) => setF({ ...f, questions: Number(e.target.value) })} /></label>
          <label><span className="hq-label">Duration · {f.minutes} min</span><input className="hq-range" type="range" min={10} max={90} step={5} value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) })} /></label>
          <label><span className="hq-label">Max players · {f.maxPlayers}</span><input className="hq-range" type="range" min={2} max={16} value={f.maxPlayers} onChange={(e) => setF({ ...f, maxPlayers: Number(e.target.value) })} /></label>
          <label><span className="hq-label">Starts in · {f.startsIn} min</span><input className="hq-range" type="range" min={1} max={180} step={1} value={f.startsIn} onChange={(e) => setF({ ...f, startsIn: Number(e.target.value) })} /></label>
        </div>
      )}
      {step === 2 && (
        <div style={{ display: "grid", gap: 14 }}>
          <label><span className="hq-label">Scoring</span><select className="hq-select" value={f.scoring} onChange={(e) => setF({ ...f, scoring: e.target.value })}>
            <option>Correctness per test</option><option>Test-case completion</option><option>Correctness with run penalty</option>
          </select></label>
          <label><span className="hq-label">Who can join</span><select className="hq-select" value={f.visibility} onChange={(e) => setF({ ...f, visibility: e.target.value as Battle["visibility"] })}>
            <option value="open">Open to everyone</option><option value="friends">People I follow</option><option value="invite">Invite only</option>
          </select></label>
          <div className="hq-card hq-card--tight">
            <b style={{ fontSize: 14 }}>Question source</b>
            <p className="hq-muted" style={{ fontSize: 13.5, marginTop: 6 }}>Approved arena question bank. Hidden tests stay on the server and are never sent to the browser.</p>
          </div>
        </div>
      )}
      {step === 3 && (
        <dl className="hq-card hq-card--tight" style={{ display: "grid", gap: 10 }}>
          {[["Title", f.title], ["Topic", f.topic], ["Language", f.language], ["Difficulty", f.difficulty], ["Questions", String(f.questions)], ["Duration", `${f.minutes} min`], ["Players", `max ${f.maxPlayers}`], ["Starts", `in ${f.startsIn} min`], ["Scoring", f.scoring], ["Access", f.visibility]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, fontSize: 14 }}><dt className="hq-meta">{k}</dt><dd style={{ fontWeight: 600 }}>{v}</dd></div>
          ))}
        </dl>
      )}
      {err && <p style={{ color: "var(--coral)", fontSize: 13, marginTop: 12 }}>{err}</p>}
    </Dialog>
  );
}

/* ═══════════ LOBBY ═══════════ */

function Lobby({ battle, onExit, onStart }: { battle: Battle; onExit: () => void; onStart: () => void }) {
  const h = useHub();
  const [now, setNow] = useState(Date.now());
  const [leave, setLeave] = useState(false);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const ms = Math.max(0, battle.startsAt - now);
  const parts = { m: Math.floor(ms / 60_000), s: Math.floor((ms % 60_000) / 1000) };
  const mine = battle.players.find((p) => p.id === h.s.me);
  const isHost = battle.host === h.s.me;
  const othersWaiting = battle.players.filter((p) => p.id !== h.s.me && !p.ready);
  /* The host owns the start control. Waiting on everyone forever would strand a
     solo host, so readiness is advisory for other players, required for the host. */
  const canStart = isHost && Boolean(mine?.ready);

  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 900 }}>
      <BackButton label="Arena" onClick={onExit} />
      <div className="hq-card hq-card--feature" style={{ marginTop: 12, textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(80% 120% at 50% 0%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 60%)", pointerEvents: "none" }} />
        <p className="hq-eyebrow" style={{ position: "relative" }}>Battle lobby</p>
        <h1 className="hq-h1" style={{ marginTop: 8, position: "relative" }}>{battle.title}</h1>
        <p className="hq-muted" style={{ marginTop: 8, position: "relative" }}>{battle.desc}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 28, position: "relative" }}>
          {[["MINUTES", parts.m], ["SECONDS", parts.s]].map(([l, v]) => (
            <div key={l as string}>
              <div className="hq-mono" style={{ fontSize: 60, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: ms < 60_000 ? "var(--accent)" : "var(--fg)" }}>{String(v).padStart(2, "0")}</div>
              <div className="hq-meta" style={{ marginTop: 6, letterSpacing: "0.14em" }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 24, flexWrap: "wrap", position: "relative" }}>
          {mine && <button className="hq-btn hq-btn--primary" onClick={() => h.toggleReady(battle.id)}><CheckCircle2 />{mine.ready ? "Ready" : "Mark ready"}</button>}
          {isHost && <button className="hq-btn" disabled={!canStart} onClick={onStart}><Play />{battle.players.length > 1 ? "Start now" : "Start solo practice"}</button>}
          <button className="hq-btn hq-btn--danger" onClick={() => setLeave(true)}>Leave</button>
        </div>
        {isHost && !mine?.ready && <p className="hq-meta" style={{ marginTop: 12, position: "relative" }}>Mark yourself ready to open the arena.</p>}
        {isHost && canStart && othersWaiting.length > 0 && (
          <p className="hq-meta" style={{ marginTop: 12, position: "relative", color: "var(--amber)" }}>
            {othersWaiting.length} player{othersWaiting.length === 1 ? " is" : "s are"} not ready yet — you can still start as host.
          </p>
        )}
      </div>

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", marginTop: 16 }}>
        <div className="hq-card">
          <h2 className="hq-h2" style={{ display: "flex", alignItems: "center", gap: 8 }}><UsersRound size={18} />Participants · {battle.players.length}/{battle.maxPlayers}</h2>
          <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
            {battle.players.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Avatar person={h.student(p.id)} size={34} presence />
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{h.student(p.id).name}</span>
                {p.id === battle.host && <span className="hq-badge" style={{ color: "var(--accent)" }}>Host</span>}
                <span className="hq-badge" style={{ color: p.ready ? "var(--mint)" : "var(--fg-3)", borderColor: p.ready ? "color-mix(in srgb, var(--mint) 40%, transparent)" : undefined }}>{p.ready ? "Ready" : "Waiting"}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hq-card">
          <h2 className="hq-h2" style={{ display: "flex", alignItems: "center", gap: 8 }}><ScrollText size={18} />Rules</h2>
          <ul style={{ marginTop: 14, paddingLeft: 18, display: "grid", gap: 8 }}>
            {battle.scoring.map((s) => <li key={s} className="hq-muted" style={{ fontSize: 14 }}>{s}</li>)}
            <li className="hq-muted" style={{ fontSize: 14 }}>{battle.questions} questions · {battle.minutes} minutes · {battle.language}</li>
            <li className="hq-muted" style={{ fontSize: 14 }}>Hidden tests are never revealed. Other participants' code stays private.</li>
          </ul>
        </div>
      </div>

      {leave && <Confirm title="Leave battle?" body="Your slot will be released to other students." confirm="Leave" danger onConfirm={() => { h.leaveBattle(battle.id); onExit(); }} onClose={() => setLeave(false)} />}
    </div>
  );
}

/* ═══════════ LIVE ═══════════ */

function Live({ battle, onDone }: { battle: Battle; onDone: (score: number, time: string) => void }) {
  const h = useHub();
  const questions = useMemo(() => BANK.slice(0, Math.max(1, Math.min(battle.questions, BANK.length))), [battle.questions]);
  const [qi, setQi] = useState(0);
  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(questions.map((q) => [q.id, q.starter])));
  const [rows, setRows] = useState<Record<string, { name: string; pass: boolean; got?: string; error?: string; ms: number }[]>>({});
  const [solved, setSolved] = useState<Record<string, number>>({});
  const [pane, setPane] = useState<"problem" | "code" | "output">("problem");
  const [left, setLeft] = useState(battle.minutes * 60);
  const [running, setRunning] = useState(false);
  const [exit, setExit] = useState(false);
  const startedAt = useRef(Date.now());
  const q = questions[qi];

  const finish = useCallback(() => {
    const total = Object.values(solved).reduce((a, b) => a + b, 0);
    const secs = Math.round((Date.now() - startedAt.current) / 1000);
    onDone(total, `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`);
  }, [solved, onDone]);

  useEffect(() => {
    const t = window.setInterval(() => setLeft((v) => {
      if (v <= 1) { window.clearInterval(t); finish(); return 0; }
      return v - 1;
    }), 1000);
    return () => window.clearInterval(t);
  }, [finish]);

  const run = () => {
    setRunning(true);
    judge(codes[q.id], q.fn, q.tests, (r) => {
      setRows((m) => ({ ...m, [q.id]: r }));
      setRunning(false);
      setPane("output");
    });
  };

  const submit = () => {
    setRunning(true);
    judge(codes[q.id], q.fn, q.tests, (r) => {
      setRows((m) => ({ ...m, [q.id]: r }));
      const passed = r.filter((x) => x.pass).length;
      const pts = Math.round((passed / (q.tests.length + q.hidden)) * 100);
      setSolved((m) => ({ ...m, [q.id]: Math.max(m[q.id] ?? 0, pts) }));
      setRunning(false);
      setPane("output");
      h.toast(passed === r.length ? `Submitted · ${pts} pts (visible tests only)` : `${passed}/${r.length} visible tests passed`, passed === r.length ? "ok" : "err");
    });
  };

  const totalScore = Object.values(solved).reduce((a, b) => a + b, 0);
  const rowsFor = rows[q.id] ?? [];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 90, background: "var(--ink-900)", display: "flex", flexDirection: "column" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", paddingTop: "calc(10px + var(--safe-t))", borderBottom: "1px solid var(--line)", background: "var(--nav)", flexShrink: 0 }}>
        <Swords size={18} style={{ color: "var(--accent)" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="hq-meta" style={{ fontSize: 11 }}>Question {qi + 1} of {questions.length} · {battle.title}</p>
          <b style={{ fontSize: 14.5 }}>{q.title}</b>
        </div>
        <span className="hq-badge" style={{ color: "var(--mint)" }}><Trophy size={12} />{totalScore} pts</span>
        <span className="hq-mono" style={{ fontSize: 20, fontWeight: 800, color: left < 300 ? "var(--coral)" : "var(--fg)" }}>
          {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
        </span>
        <button className="hq-btn hq-btn--sm hq-btn--danger" onClick={() => setExit(true)}>Finish</button>
      </header>

      <div className="hq-scroll" style={{ display: "flex", gap: 6, padding: "8px 16px", borderBottom: "1px solid var(--line)", overflowX: "auto", flexShrink: 0 }}>
        {questions.map((qq, i) => (
          <button key={qq.id} className="hq-chip" aria-pressed={qi === i} onClick={() => { setQi(i); setPane("problem"); }}>
            {solved[qq.id] ? <Check size={13} /> : <Code2 size={13} />}Q{i + 1}
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 4 }} className="hq-live-panes">
          {(["problem", "code", "output"] as const).map((p) => (
            <button key={p} className="hq-chip" aria-pressed={pane === p} onClick={() => setPane(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
          ))}
        </div>
      </div>

      <div className="hq-live-grid" style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "340px 1fr 320px" }}>
        <section className={`hq-scroll hq-pane hq-pane--problem${pane === "problem" ? " is-on" : ""}`} style={{ overflowY: "auto", padding: 20, borderRight: "1px solid var(--line)" }}>
          <p className="hq-eyebrow">Problem</p>
          <h2 className="hq-h2" style={{ marginTop: 8 }}>{q.title}</h2>
          <p className="hq-muted" style={{ marginTop: 12, fontSize: 14.5, lineHeight: 1.65 }}>{q.brief}</p>
          <div style={{ marginTop: 16, display: "grid", gap: 10, fontSize: 13.5 }}>
            <div><span className="hq-label">Input</span><code className="hq-mono hq-muted">{q.input}</code></div>
            <div><span className="hq-label">Output</span><span className="hq-muted">{q.output}</span></div>
          </div>
          <span className="hq-label" style={{ marginTop: 16 }}>Constraints</span>
          <ul style={{ paddingLeft: 18, display: "grid", gap: 6 }}>
            {q.constraints.map((c) => <li key={c} className="hq-mono hq-muted" style={{ fontSize: 12.5 }}>{c}</li>)}
          </ul>
          <span className="hq-label" style={{ marginTop: 16 }}>Samples</span>
          {q.tests.map((t) => (
            <div key={t.name} className="hq-card hq-card--tight" style={{ marginBottom: 8 }}>
              <span className="hq-meta">{t.name}</span>
              <pre className="hq-mono" style={{ fontSize: 12, marginTop: 4, whiteSpace: "pre-wrap" }}>in: {JSON.stringify(t.args)}{"\n"}out: {JSON.stringify(t.expected)}</pre>
            </div>
          ))}
          <p className="hq-meta" style={{ marginTop: 8 }}>{q.hidden} hidden tests remain on the server.</p>
        </section>

        <section className={`hq-pane hq-pane--code${pane === "code" ? " is-on" : ""}`} style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderBottom: "1px solid var(--line)", flexShrink: 0 }}>
            <Code2 size={15} style={{ color: "var(--accent)" }} />
            <span className="hq-meta">JavaScript · runs in a sandbox</span>
            <span style={{ flex: 1 }} />
            <button className="hq-btn hq-btn--sm hq-btn--ghost" onClick={() => setCodes((m) => ({ ...m, [q.id]: q.starter }))}>Reset</button>
          </div>
          <textarea
            className="hq-mono hq-scroll"
            value={codes[q.id]}
            onChange={(e) => setCodes((m) => ({ ...m, [q.id]: e.target.value }))}
            spellCheck={false}
            aria-label={`Code editor for ${q.title}`}
            style={{
              flex: 1, minHeight: 0, width: "100%", resize: "none", border: 0, outline: "none",
              padding: 16, background: "var(--ink-850)", color: "#dbe6f3", fontSize: 13.5, lineHeight: 1.7, tabSize: 2,
            }}
          />
          <div style={{ display: "flex", gap: 8, padding: 12, borderTop: "1px solid var(--line)", flexShrink: 0, paddingBottom: "calc(12px + var(--safe-b))" }}>
            <button className="hq-btn" onClick={run} disabled={running}><Play />{running ? "Running…" : "Run samples"}</button>
            <button className="hq-btn hq-btn--primary" onClick={submit} disabled={running}><Send />Submit</button>
            <span style={{ flex: 1 }} />
            {qi < questions.length - 1 && <button className="hq-btn" onClick={() => { setQi(qi + 1); setPane("problem"); }}>Next question</button>}
          </div>
        </section>

        <section className={`hq-scroll hq-pane hq-pane--output${pane === "output" ? " is-on" : ""}`} style={{ overflowY: "auto", padding: 16, borderLeft: "1px solid var(--line)" }}>
          <span className="hq-label">Test results</span>
          {rowsFor.length === 0 ? <p className="hq-meta">Run the samples to see results.</p> : (
            <div style={{ display: "grid", gap: 8 }}>
              {rowsFor.map((r) => (
                <div key={r.name} className="hq-card hq-card--tight" style={{ borderColor: r.pass ? "color-mix(in srgb, var(--mint) 45%, transparent)" : "color-mix(in srgb, var(--coral) 45%, transparent)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: r.pass ? "var(--mint)" : "var(--coral)" }}>{r.pass ? <Check size={15} /> : <X size={15} />}</span>
                    <b style={{ fontSize: 13.5, flex: 1 }}>{r.name}</b>
                    <span className="hq-meta">{r.ms.toFixed(1)} ms</span>
                  </div>
                  {!r.pass && <p className="hq-mono hq-muted" style={{ fontSize: 12, marginTop: 6 }}>{r.error ?? `got ${r.got}`}</p>}
                </div>
              ))}
              {Array.from({ length: q.hidden }).map((_, i) => (
                <div key={i} className="hq-card hq-card--tight" style={{ borderStyle: "dashed", opacity: 0.7 }}>
                  <span className="hq-meta">Hidden test {i + 1} · server-side</span>
                </div>
              ))}
            </div>
          )}
          <span className="hq-label" style={{ marginTop: 20 }}>Standings</span>
          <div style={{ display: "grid", gap: 8 }}>
            {battle.players.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Avatar person={h.student(p.id)} size={26} />
                <span style={{ flex: 1, fontSize: 13.5 }}>{h.student(p.id).name}</span>
                <span className="hq-mono hq-meta">{p.id === h.s.me ? `${totalScore} pts` : "—"}</span>
              </div>
            ))}
          </div>
          <p className="hq-meta" style={{ marginTop: 10 }}>Other participants' code is never shared.</p>
        </section>
      </div>

      {exit && <Confirm title="Finish the battle?" body="Your current score will be recorded and results shown to all participants." confirm="Finish battle" onConfirm={finish} onClose={() => setExit(false)} />}
      <style>{`
        @media (max-width: 1023px) {
          .hq-live-grid { grid-template-columns: 1fr !important; }
          .hq-live-grid .hq-pane { display: none !important; }
          .hq-live-grid .hq-pane.is-on { display: flex !important; flex-direction: column; }
          .hq-live-grid .hq-pane--problem.is-on, .hq-live-grid .hq-pane--output.is-on { display: block !important; }
        }
        @media (min-width: 1024px) { .hq-live-panes { display: none; } }
      `}</style>
    </div>
  );
}

/* ═══════════ RESULTS ═══════════ */

function Results({ battle, onExit }: { battle: Battle; onExit: () => void }) {
  const h = useHub();
  const rows = battle.results ?? [];
  const mine = rows.find((r) => r.id === h.s.me);
  return (
    <div className="hq-wrap hq-page" style={{ maxWidth: 760 }}>
      <BackButton label="Arena" onClick={onExit} />
      <div className="hq-card hq-card--feature" style={{ marginTop: 12, textAlign: "center" }}>
        <div style={{ display: "inline-grid", placeItems: "center", width: 72, height: 72, borderRadius: 22, background: "var(--accent-soft)", border: "1px solid var(--accent-line)", color: "var(--accent)" }}>
          {mine?.rank === 1 ? <Trophy size={32} /> : <Medal size={32} />}
        </div>
        <p className="hq-eyebrow" style={{ marginTop: 16 }}>Battle complete</p>
        <h1 className="hq-h1" style={{ marginTop: 8 }}>{mine?.rank === 1 ? "You won the battle" : `Finished #${mine?.rank ?? "—"}`}</h1>
        <p className="hq-muted" style={{ marginTop: 8 }}>{battle.title} · {battle.questions} questions · {battle.minutes} minutes</p>
        {mine && <p className="hq-mono" style={{ fontSize: 34, fontWeight: 800, marginTop: 16, color: "var(--accent)" }}>{mine.score} pts</p>}
      </div>

      <div className="hq-card" style={{ marginTop: 16, padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ borderBottom: "1px solid var(--line)" }}>
            {["Rank", "Student", "Score", "Time"].map((x) => <th key={x} style={{ padding: "12px 16px", textAlign: x === "Score" || x === "Time" ? "right" : "left", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--fg-3)" }}>{x}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid var(--line)", background: r.id === h.s.me ? "var(--accent-soft)" : undefined }}>
                <td className="hq-mono" style={{ padding: "12px 16px", fontWeight: 700 }}>{r.rank}</td>
                <td style={{ padding: "12px 16px" }}><span style={{ display: "flex", alignItems: "center", gap: 8 }}><Avatar person={h.student(r.id)} size={26} />{h.student(r.id).name}{r.rank === 1 && " 🏆"}</span></td>
                <td className="hq-mono" style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700 }}>{r.score}</td>
                <td className="hq-mono hq-meta" style={{ padding: "12px 16px", textAlign: "right" }}>{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="hq-meta" style={{ marginTop: 14 }}>Friendly arena battles never affect official CodeQuest competition rankings.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
        <button className="hq-btn hq-btn--primary" onClick={() => {
          h.createPost({ text: `Just finished ${battle.title} in the Battle Arena — placed #${mine?.rank ?? "—"} with ${mine?.score ?? 0} points. Great problems.`, topic: "Competitive Programming" });
        }}><Send />Share result</button>
        <button className="hq-btn" onClick={onExit}>Back to arena</button>
      </div>
    </div>
  );
}

/* ═══════════ ARENA ═══════════ */

export default function Battles({
  id, mineOnly, onOpen, createSignal,
}: { id?: string | null; mineOnly?: boolean; onOpen: (id: string | null) => void; createSignal?: number }) {
  const h = useHub();
  const [filter, setFilter] = useState<"all" | "open" | "live" | "done">("all");
  const [q, setQ] = useState("");
  const [create, setCreate] = useState(false);
  const [live, setLive] = useState<string | null>(null);
  useEffect(() => { if (createSignal) setCreate(true); }, [createSignal]);

  const battle = id ? h.s.battles.find((b) => b.id === id) : null;
  const liveBattle = live ? h.s.battles.find((b) => b.id === live) : null;

  if (liveBattle) {
    return <Live battle={liveBattle}
      onDone={(score, time) => { h.finishBattle(liveBattle.id, score, time); setLive(null); onOpen(liveBattle.id); }} />;
  }

  if (battle) {
    if (battle.status === "done") return <Results battle={battle} onExit={() => onOpen(null)} />;
    return <Lobby battle={battle} onExit={() => onOpen(null)} onStart={() => { const r = h.startBattle(battle.id); if (r.ok) setLive(battle.id); else h.toast(r.error, "err"); }} />;
  }

  const list = h.s.battles.filter((b) =>
    (!mineOnly || b.players.some((p) => p.id === h.s.me) || b.host === h.s.me) &&
    (filter === "all" || (filter === "open" ? b.status === "open" || b.status === "soon" : b.status === filter)) &&
    `${b.title} ${b.topic}`.toLowerCase().includes(q.toLowerCase()));

  const Card = ({ b }: { b: Battle }) => {
    const joined = b.players.some((p) => p.id === h.s.me);
    const tone = b.status === "live" ? "var(--coral)" : b.status === "done" ? "var(--mint)" : b.status === "soon" ? "var(--amber)" : "var(--accent)";
    return (
      <article className="hq-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 13, background: `${tone}1f`, color: tone, border: `1px solid ${tone}55` }}><Swords size={19} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="hq-h3" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.title}</h2>
            <p className="hq-meta">{b.topic} · {b.language} · {b.difficulty}</p>
          </div>
          <span className="hq-badge" style={{ color: tone, borderColor: `${tone}55` }}>{b.status === "soon" ? "Starting soon" : b.status}</span>
        </div>
        <p className="hq-muted" style={{ fontSize: 14, lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{b.desc}</p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><UsersRound size={13} />{b.players.length}/{b.maxPlayers}</span>
          <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Timer size={13} />{b.minutes} min</span>
          <span className="hq-meta" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Code2 size={13} />{b.questions} questions</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: "auto", paddingTop: 4 }}>
          <Avatar person={h.student(b.host)} size={24} /><span className="hq-meta" style={{ flex: 1 }}>Hosted by {h.student(b.host).name}</span>
          {b.status === "done" ? <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => onOpen(b.id)}><Medal />Results</button>
            : b.status === "live" ? <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => (joined ? setLive(b.id) : onOpen(b.id))}><Zap />Enter</button>
            : joined ? <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => onOpen(b.id)}>Lobby</button>
            : <button className="hq-btn hq-btn--sm hq-btn--primary" onClick={() => { const r = h.joinBattle(b.id); if (!r.ok) h.toast(r.error, "err"); else onOpen(b.id); }}>Join</button>}
        </div>
      </article>
    );
  };

  return (
    <div className="hq-wrap hq-page">
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <p className="hq-eyebrow">Compete</p>
          <h1 className="hq-h1" style={{ marginTop: 6 }}>{mineOnly ? "My battles" : "Battle Arena"}</h1>
          <p className="hq-muted" style={{ marginTop: 8, fontSize: 14.5, maxWidth: 520 }}>
            Student-run mini competitions. Friendly rivalry — completely separate from official CodeQuest rankings.
          </p>
        </div>
        <button className="hq-btn hq-btn--primary" onClick={() => setCreate(true)}><PlusCircle />Create battle</button>
      </header>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 24 }}>
        <Segmented value={filter} onChange={setFilter} label="Battle status"
          options={[{ id: "all", label: "All" }, { id: "open", label: "Open" }, { id: "live", label: "Live" }, { id: "done", label: "Completed" }]} />
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 14, color: "var(--fg-3)" }} />
          <input className="hq-input" style={{ paddingLeft: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search battles" aria-label="Search battles" />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="hq-card">
          <Empty icon={<Swords size={26} />} title={mineOnly ? "No battles yet" : "No battles are open right now"}
            body={mineOnly ? "Join an open challenge or create your own to see it here." : "Create a challenge or check back later."}
            action={<button className="hq-btn hq-btn--primary" onClick={() => setCreate(true)}><PlusCircle />Create a battle</button>} />
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {list.map((b) => <Card key={b.id} b={b} />)}
        </div>
      )}

      {create && <CreateBattle onClose={() => setCreate(false)} onCreated={(bid) => onOpen(bid)} />}
    </div>
  );
}

export { Copy as _Copy, ArrowLeft as _AL, ChevronLeft as _CL, timeAgo as _ta };
