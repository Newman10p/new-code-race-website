import Sky from "../components/Sky";
import {Teasers,usePageMotion} from "../components/ScrollStory"
import Crystal,{Explore} from "../components/Crystal"
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { parseRoute, useRoute } from "../lib/router";
import { prefersReducedMotion, setGridEnergy } from "../lib/grid";
import {
  initialLeaderboard,
  stages,
  timelinePreview,
  type RankRow,
} from "../data";
import {
  ButtonLink,
  OctagonNode,
  Reveal,
  SectionHead,
  useAnimatedNumber,
} from "../components/ui";
import { ArrowRight } from "../components/icons";

/* ---------------- Hero ---------------- */

function SystemSection() {
  const [selected, setSelected] = useState(1);
  const stage = stages[selected];

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
      <SectionHead index="" label="Competition system" title="A season built in stages." />

      {/* Stage rail */}
      <Reveal>
        <div className="relative">
          <div className="absolute left-4 right-4 top-[20px] h-px bg-[var(--border)]" aria-hidden="true" />
          <div
            className="absolute left-4 top-[20px] h-px bg-[var(--blue)] transition-all duration-700"
            style={{ width: `calc((100% - 2rem) * ${selected / (stages.length - 1)})` }}
            aria-hidden="true"
          />
          <div className="relative flex gap-2 overflow-x-auto pb-3 md:justify-between md:overflow-visible">
            {stages.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                className="stage-control group flex min-w-[92px] flex-col items-center gap-3 focus-visible:outline-none"
              >
                <OctagonNode active={i === selected} size={40}>
                  <span className={cn("font-mono text-[10px] font-semibold", i === selected && "text-white")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </OctagonNode>
                <span
                  className={cn(
                    "mono-label transition-colors duration-300",
                    i === selected ? "text-[var(--blue)]" : "group-hover:text-[var(--text)]"
                  )}
                >
                  {s.short}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Detail panel */}
      <Reveal delay={140}>
        <div key={stage.id} className="panel clip-oct panel-in mt-8 p-7 sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl">
              <p className="mono-label mb-3 text-[var(--blue)]">
                Stage {String(selected + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}
              </p>
              <h3 className="display text-2xl font-bold uppercase tracking-tight sm:text-3xl">{stage.name}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-2)]">{stage.copy}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 md:max-w-[240px] md:justify-end">
              {stage.chips.map((c) => (
                <span
                  key={c}
                  className="clip-oct-sm border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-[11px] tracking-wider text-[var(--text-2)]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Features ---------------- */

function RankRowView({ row, rank, flash }: { row: RankRow; rank: number; flash: boolean }) {
  const pts = useAnimatedNumber(row.points, 800);
  return (
    <div
      className={cn(
        "rank-row grid grid-cols-[2.4rem_1fr_4.8rem_3rem] items-center gap-2 border-b border-[var(--border)] px-4 py-3.5 transition-colors last:border-b-0 sm:grid-cols-[2.4rem_1fr_7.5rem_5rem_3rem] sm:gap-3 sm:px-6",
        flash && "row-flash"
      )}
    >
      <span className={cn("font-mono text-xs", rank <= 3 ? "font-bold text-[var(--blue)]" : "text-[var(--text-3)]")}>
        {String(rank).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <p className="truncate font-display text-sm font-semibold">{row.name}</p>
        <p className="truncate font-mono text-[10.5px] tracking-wide text-[var(--text-3)]">{row.school}</p>
      </div>
      <span className="hidden text-right font-mono text-xs text-[var(--text-3)] sm:block">{row.lastRound} pts</span>
      <span className="text-right font-mono text-sm font-semibold tabular-nums text-[var(--text)]">
        {pts} <span className="text-[10px] font-normal text-[var(--text-3)]">pts</span>
      </span>
      <span
        className={cn(
          "text-right font-mono text-[11px] tabular-nums",
          row.delta > 0 ? "font-bold text-[var(--blue)]" : row.delta < 0 ? "text-[var(--down)]" : "text-[var(--text-3)]"
        )}
      >
        {row.delta > 0 ? `▲ ${row.delta}` : row.delta < 0 ? `▼ ${Math.abs(row.delta)}` : "—"}
      </span>
    </div>
  );
}

function LeaderboardSection() {
  const [rows, setRows] = useState<RankRow[]>(initialLeaderboard);
  const [flash, setFlash] = useState<Set<number>>(new Set());
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    const tick = () => {
      const prev = rowsRef.current;
      const next = prev.map((r) => ({ ...r }));
      const i = Math.floor(Math.random() * next.length);
      next[i].points += 4 + Math.floor(Math.random() * 12);
      next.sort((a, b) => b.points - a.points);
      next.forEach((r, idx) => {
        const oldRank = prev.findIndex((p) => p.id === r.id) + 1;
        r.delta = oldRank - (idx + 1);
      });
      setRows(next);
      setFlash(new Set([next[i].id]));
    };
    const id = window.setInterval(tick, 3800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (flash.size === 0) return;
    const t = window.setTimeout(() => setFlash(new Set()), 1300);
    return () => window.clearTimeout(t);
  }, [flash]);

  return (
    <section id="rankings" className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
      <SectionHead index="" label="Sample leaderboard" title="The field, ranked." />
      <Reveal>
        <div className="panel clip-oct overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-4 sm:px-6">
            <h3 className="mono-label text-[var(--text)]">CodeQuest Rankings</h3>
            <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[var(--blue)]">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--blue)]" />
              LIVE
            </span>
          </div>
          <div className="hidden grid-cols-[2.4rem_1fr_7.5rem_5rem_3rem] gap-3 border-b border-[var(--border)] px-6 py-2.5 sm:grid">
            {["Rank", "Student", "Last round", "Points", "Δ"].map((h) => (
              <span key={h} className="mono-label text-[10px] opacity-70">
                {h}
              </span>
            ))}
          </div>
          <div>
            {rows.map((r, i) => (
              <RankRowView key={r.id} row={r} rank={i + 1} flash={flash.has(r.id)} />
            ))}
          </div>
          <p className="border-t border-[var(--border)] px-6 py-3 font-mono text-[10.5px] tracking-wider text-[var(--text-3)]">
            Frontend preview — mock data. Live scoring arrives with Season 01.
          </p>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Season timeline preview ---------------- */

function SeasonSection() {
  return (
    <section id="season" className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
      <SectionHead index="" label="Season 01" title="The season at a glance." />
      <div className="relative">
        <div className="season-track absolute left-[20px] top-2 h-[calc(100%-16px)] w-px bg-[var(--border)] md:left-0 md:top-[20px] md:h-px md:w-full" aria-hidden="true" />
        <div className="flex flex-col gap-8 md:grid md:grid-cols-4 md:gap-4">
          {timelinePreview.map((t, i) => (
            <Reveal key={t.id} delay={i * 110}>
              <div className="season-stop relative flex gap-5 md:block">
                <div className="flex flex-col items-center">
                  <OctagonNode active={t.status === "active"} size={40}>
                    {t.status === "active" ? (
                      <span className="pulse-dot h-2 w-2 rounded-full bg-white" />
                    ) : (
                      <span className="h-2 w-2 bg-[var(--text-3)]" />
                    )}
                  </OctagonNode>
                  {i < timelinePreview.length - 1 && (
                    <span className="mt-2 hidden w-px flex-1 md:block" aria-hidden="true" />
                  )}
                </div>
                <div className="pb-2 md:mt-5">
                  <p className="mono-label mb-1.5">{t.date}</p>
                  <h3 className="display text-base font-bold uppercase tracking-wide">{t.title}</h3>
                  <p className="mt-1.5 max-w-[200px] text-[12.5px] leading-relaxed text-[var(--text-2)]">{t.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <Reveal delay={200}>
        <div className="mt-12">
          <ButtonLink to="/timeline" variant="ghost" size="lg">
            View Full Timeline
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- About preview ---------------- */

function FinalCta() {
  const ctaRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setGridEnergy(entry.isIntersecting ? 0.6 : 0.14),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ctaRef} className="relative z-10 mx-auto max-w-7xl px-5 pb-28 pt-8 sm:px-8 md:pb-36">
      <Reveal>
        <div className="final-quest panel clip-oct relative overflow-hidden px-6 py-16 text-center sm:px-12 md:py-24">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--blue)] to-transparent"
          />
          <p className="mono-label mb-6">Season 01 · Student registration</p>
          <h2 className="display mx-auto max-w-3xl text-4xl font-bold uppercase leading-[1.02] tracking-tight sm:text-5xl md:text-6xl">
            Ready to enter <span className="text-[var(--blue)]">the quest?</span>
          </h2>
          <div className="display mt-8 space-y-1 text-base font-medium text-[var(--text-2)] sm:text-lg">
            <p>Build your skills.</p>
            <p>Challenge yourself.</p>
            <p className="text-[var(--text)]">Compete with the best.</p>
          </div>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink to="/login?mode=join" size="lg" className="w-full sm:w-auto">
              Join CodeQuest
            </ButtonLink>
            <ButtonLink to="/timeline" variant="ghost" size="lg" className="w-full sm:w-auto">
              View Timeline
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Home ---------------- */

export default function Home() {
  usePageMotion()
  const route = useRoute();
  const { query } = parseRoute(route);

  useEffect(() => {
    const s = query.get("s");
    if (s) {
      window.requestAnimationFrame(() => {
        document.getElementById(s)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  useEffect(() => {
    setGridEnergy(0.2);
    return () => setGridEnergy(0.14);
  }, []);

  return (
    <div className="journey">
      <Sky />
      <Crystal /><Explore/>
      
      
      <SystemSection />
      
      <LeaderboardSection />
      <SeasonSection />
      
      <Teasers/>
      <FinalCta />
    </div>
  );
}
