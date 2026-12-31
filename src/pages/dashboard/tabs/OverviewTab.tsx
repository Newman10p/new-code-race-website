import { useState, type ReactNode } from "react";
import { CodeXml as CodeDaily, ArrowRight, BadgeCheck, CalendarDays, ChartNoAxesColumn, Crown, Star, Zap } from "lucide-react";
import { currentStudent } from "../../../data/dashboardData";
import { achievements, archiveStats, dailyQuestion as daily } from "../../../data/practiceData";
import { phaseFor, type Competition } from "../../../data/competitionsData";
import { useCompetitions } from "../../../lib/competitionStore";
import { usePractice } from "../../../lib/practiceStore";
import Artwork from "../../../components/dashboard/Artwork";

// Sample history for the frontend preview. Current practice gains are added below.
type Point = { label: string; value: number };

const xpSeries: Record<"7" | "30" | "all", Point[]> = {
  "7": [
    { label: "Mon", value: 40 },
    { label: "Tue", value: 85 },
    { label: "Wed", value: 60 },
    { label: "Thu", value: 130 },
    { label: "Fri", value: 95 },
    { label: "Sat", value: 175 },
    { label: "Sun", value: 210 },
  ],
  "30": [
    { label: "W1", value: 180 },
    { label: "W1", value: 260 },
    { label: "W2", value: 220 },
    { label: "W2", value: 340 },
    { label: "W3", value: 410 },
    { label: "W3", value: 380 },
    { label: "W4", value: 520 },
    { label: "W4", value: 610 },
    { label: "Now", value: 700 },
  ],
  all: [
    { label: "Sep", value: 120 },
    { label: "Oct", value: 340 },
    { label: "Nov", value: 520 },
    { label: "Dec", value: 480 },
    { label: "Jan", value: 890 },
    { label: "Feb", value: 1420 },
    { label: "Now", value: 2480 },
  ],
};

const solvedSeries: Record<"7" | "30" | "all", Point[]> = {
  "7": [
    { label: "Mon", value: 1 },
    { label: "Tue", value: 3 },
    { label: "Wed", value: 2 },
    { label: "Thu", value: 5 },
    { label: "Fri", value: 4 },
    { label: "Sat", value: 7 },
    { label: "Sun", value: 9 },
  ],
  "30": [
    { label: "W1", value: 8 },
    { label: "W1", value: 14 },
    { label: "W2", value: 12 },
    { label: "W2", value: 22 },
    { label: "W3", value: 28 },
    { label: "W3", value: 31 },
    { label: "W4", value: 44 },
    { label: "W4", value: 51 },
    { label: "Now", value: 58 },
  ],
  all: [
    { label: "Sep", value: 4 },
    { label: "Oct", value: 18 },
    { label: "Nov", value: 34 },
    { label: "Dec", value: 41 },
    { label: "Jan", value: 78 },
    { label: "Feb", value: 104 },
    { label: "Now", value: 126 },
  ],
};


const fmt = (n: number) => n.toLocaleString("en-US");
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Kampala"
});
const emblems = ["gold","silver","violet"] as const;
const badgeTitles = ["7-day streak", "100 problems", "School top 10", "Python builder", "Hard mode", "Finalist"];

export function Achievements() {
  return <section className="dq-badges">
    <h1>Achievements</h1>
    {achievements.map((item, i) => <article key={item.id} className="dq-card">
      <Artwork name={emblems[i % 3]}/>
      <div><h2>{badgeTitles[i]}</h2><p>{item.detail}</p></div>
      <b>{item.state === "earned" ? "Earned" : item.percent ? item.percent + "%" : "Locked"}</b>
    </article>)}
  </section>;
}

function Heading({children, open}: {children: ReactNode; open?: () => void}) {
  return <div className="dq-heading"><h2>{children}</h2>
    {open && <button onClick={open}>View all <ArrowRight/></button>}
  </div>;
}

function Progress() {
  const [range, setRange] = useState<keyof typeof xpSeries>("7");
  const [xp, setXp] = useState(true);
  const [point, setPoint] = useState<number | null>(null);
  const { stats, totalXp } = usePractice();
  const series = (xp ? xpSeries : solvedSeries)[range];
  const rows = series.map((row, i) => ({...row, value: row.value + (i === series.length-1 ?
    (xp ? totalXp - currentStudent.xp : stats.solved - archiveStats.solved) : 0)}));
  const max = Math.ceil(Math.max(...rows.map(p => p.value)) / 3) * 3;
  const coords = rows.map((row, i) => ({x: 42 + i * 300 / (rows.length - 1), y: 141 - row.value * 106 / max}));
  const path = coords.map(({x,y},i) => (i ? "L" : "M") + x + " " + y).join("");
  const sel = point ?? rows.length - 1;
  const label = fmt(rows[sel].value) + (xp ? " XP" : " solved");
  return <section className="dq-card dq-progress">
    <div className="dq-heading">
      <h2><ChartNoAxesColumn/>Your progress</h2>
      <div className="dq-period">
        {(["7","30","all"] as const).map(r => <button key={r} aria-pressed={r === range}
          onClick={() => {setRange(r);setPoint(null)}}>{r === "all" ? "All" : r+"D"}</button>)}
        <select aria-label="Progress metric" value={xp ? "XP" : "Solved"} onChange={e => setXp(e.target.value === "XP")}>
          <option>XP</option><option>Solved</option>
        </select>
      </div>
    </div>
    <div className="dq-chart">
      <div className="dq-rate"><div>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="44" stroke="var(--dq-line)" fill="none" strokeWidth="10"/>
          <circle cx="50" cy="50" r="44" stroke="var(--dq-bright)" fill="none" strokeWidth="10" strokeLinecap="round"
            pathLength="100" strokeDasharray={stats.successRate + " 100"} transform="rotate(-90 50 50)"/>
        </svg>
        <strong>{stats.successRate}%</strong></div>Success rate
      </div>
      <svg viewBox="0 0 360 170" aria-label={'Sample progress in ' + (xp ? 'XP' : 'solved challenges')}
        onMouseLeave={() => setPoint(null)} onBlur={() => setPoint(null)}>
        <defs><linearGradient id="dq-area" x2="0" y2="1">
          <stop stopColor="var(--dq-bright)" stopOpacity=".48"/><stop offset="1" stopColor="var(--dq-bright)" stopOpacity=".015"/>
        </linearGradient></defs>
        {[0,1,2,3].map(t => <g key={t} transform={'translate(0 ' + (141-t*106/3) + ')'}>
          <text x="32" y="4" textAnchor="end">{fmt(max*t/3)}</text>
          <path d="M42 0H354" stroke="var(--dq-line)" strokeDasharray="2 2"/>
        </g>)}
        <path d={path+" V141 H42Z"} fill="url(#dq-area)"/>
        <path d={path} fill="none" stroke="var(--dq-bright)" strokeWidth="3.4" strokeLinejoin="round"/>
        {coords.map(({x,y},i) => <g key={i} transform={'translate(' + x + ' 0)'} tabIndex={0}
          aria-label={rows[i].label+' '+rows[i].value} onFocus={() => setPoint(i)} onPointerEnter={() => setPoint(i)}>
          <path d="M0 35V141" stroke="var(--dq-line)" opacity=".52"/>
          <text y="163" textAnchor="middle">{rows[i].label}</text>
          <circle cy={y} r={sel === i ? 5.5 : 4.2} stroke="var(--dq-bright)" strokeWidth="3" fill="white"/>
          <rect x="-18" width="36" height="166" fill="transparent"/>
        </g>)}
        <g pointerEvents="none" transform={'translate(' + Math.min(311,coords[sel].x) + ' ' + (coords[sel].y - 22) + ')'}>
          <rect x="-43" y="-12" rx="5" width="86" height="23" fill="#163868"/>
          <text textAnchor="middle" y="4" style={{fill:"white"}}>{label}</text>
        </g>
      </svg>
    </div>
  </section>;
}

type Props = {onNavigate: (tab: string) => void; onOpenQuestion: (id: string) => void};
export default function OverviewTab({onNavigate: go, onOpenQuestion}: Props) {
  const {rank, stats, totalXp, mission, statuses} = usePractice();
  const {competitions, now, attemptFor} = useCompetitions();
  const available = competitions.filter(c => !attemptFor(c.id)?.submitted && !c.resultsPublished);
  const upcoming = available.filter(c => Date.parse(c.starts_at) > now)
    .sort((a,b) => Date.parse(a.starts_at)-Date.parse(b.starts_at)).slice(0,2);
  const live = available.find(c => phaseFor(c, now, false) === "live");
  const open = (c: Competition) => go("competitions/" + c.id);
  const left = Math.max(0, mission.target - mission.progress);
  const metrics = [
    ["points", totalXp, "Total XP", "leaderboard"], ["solved", stats.solved, "Challenges solved", "daily-practice"],
    ["medal", achievements.filter(a => a.state === "earned").length, "Badges earned", "achievements"],
    ["streak", stats.streakDays, "Day streak", "daily-practice"]
  ] as const;

  return <div className="dq-home">
    <section className="dq-welcome">
      <Artwork name="world"/>
      <div>
        <p>Welcome back,</p>
        <h1>{currentStudent.name}! <BadgeCheck aria-label="Verified" fill="#087bff" stroke="white"/></h1>
        <span>Keep coding. Keep competing.</span>
        <button className="dq-action" onClick={() => go("profile")}>View my profile <ArrowRight/></button>
      </div>
      <div className="dq-slogan"><strong>Code<span>Quest</span></strong>Inter-school coding<br/>competition</div>
    </section>
    <div className="dq-stats">{metrics.map(([icon, value, label, link]) =>
      <button className="dq-card" key={icon} onClick={() => go(link)}>
        <Artwork name={icon}/><span><b>{fmt(value)}</b>{label}</span>
      </button>)}</div>
    <div className="dq-activity">
      <Progress/>
      <section className="dq-card dq-events">
        <Heading open={() => go("competitions")}><CalendarDays/>Upcoming events</Heading>
        {upcoming.map((c, i) => <button key={c.id} onClick={() => open(c)}>
          <Artwork name={i ? "code" : "event"}/>
          <span><b>{c.title}</b><time dateTime={c.starts_at}>{date.format(new Date(c.starts_at))} EAT</time>
          <span className={i ? "dq-next" : "dq-action"}>{c.studentRegistered ? "View round" : "View details"}</span></span>
        </button>)}
        {!upcoming.length && <p>No upcoming rounds yet.</p>}
      </section>
      <section className="dq-card dq-ranking">
        <Heading open={() => go("leaderboard")}><ChartNoAxesColumn/>Leaderboard</Heading>
        {rank.board.slice(0,5).map(r => <button key={r.rank} className={r.you ? "is-me" : ""} onClick={() => go("leaderboard")}>
          <b>{r.rank}</b>{r.you ? <Artwork name="avatar"/> : (r.rank ?? 5) < 4 ? <Crown fill="currentColor"/> : <span>{r.name[0]}</span>}
          <span>{r.you ? currentStudent.name : r.name}{r.you && <em> (You)</em>}</span><span>{fmt(r.xp)} XP</span>
        </button>)}
      </section>
    </div>
    <div className="dq-rewards">
      <section className="dq-card dq-live">
        <Heading open={() => go("competitions")}><Zap fill="currentColor"/>Active competitions</Heading>
        <div><Artwork name="robot"/><div>
          <b>{live?.title ?? "Competition arena"}</b>
          <p>{live ? live.category+" · "+live.durationMinutes+" min" : "No rounds are live right now."}</p>
          <button className="dq-action" onClick={() => live ? open(live) : go("competitions")}>
            {live ? (attemptFor(live.id) ? "Continue" : "View live round") : "Browse rounds"}<ArrowRight/></button>
        </div></div>
      </section>
      <section className="dq-card dq-earned">
        <Heading open={() => go("achievements")}><Star fill="currentColor"/>Your achievements</Heading>
        <div>{emblems.map((name,i) => <button key={name} onClick={() => go("achievements")}>
          <Artwork name={name}/>{badgeTitles[i]}</button>)}</div>
      </section>
      <section className="dq-card dq-gift"><Artwork name="gift"/><div>
        <h2>{left ? "Weekly bonus" : "Goal reached!"}</h2>
        <p>{left ? "Solve "+left+" more "+(left === 1 ? "challenge" : "challenges")+" for "+mission.bonusXp+" bonus XP." : "You finished this week’s challenges."}</p>
        <button className="dq-action" onClick={() => go("daily-practice")}>{left ? "Start now" : "Practice"} <ArrowRight/></button>
      </div></section>
    </div>
    <section className="dq-card dq-daily"><CodeDaily/><div><h2>Question of the day · {daily.title}</h2>
      <p>{daily.difficulty} · {daily.estMinutes} min · {daily.points} XP</p></div>
      <button className="dq-action" onClick={() => onOpenQuestion(daily.id)}>{statuses[daily.id] === "COMPLETED" ? "Review" : "Solve"} <ArrowRight/></button>
    </section>
  </div>;
}
