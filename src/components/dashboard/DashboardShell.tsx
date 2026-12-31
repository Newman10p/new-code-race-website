import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  House, Trophy, CodeXml, ChartNoAxesColumn, Medal, UserRound, Mail, Settings, Headset,
  GraduationCap, Route, Play, Terminal, Sparkles, UploadCloud, Users, Megaphone,
  PanelLeft, X, Menu, Search, Bell, ChevronDown, Sun, Moon, ArrowRight, Ellipsis
} from "lucide-react";
import { Link, navigate } from "../../lib/router";
import { useTheme } from "../../lib/theme";
import { currentStudent } from "../../data/dashboardData";
import { useCommunications } from "../../lib/communicationsStore";
import { Wordmark } from "../Navbar";
import { LogoMark } from "../icons";
import CommandPalette from "./CommandPalette";
import NotificationPopover from "./NotificationPopover";
import Artwork from "./Artwork";
import "./dashboard.css";

const primary = [
  ["overview", "Dashboard", House], ["competitions", "Competitions", Trophy],
  ["daily-practice", "Challenges", CodeXml], ["leaderboard", "Leaderboard", ChartNoAxesColumn],
  ["achievements", "Achievements", Medal], ["courses", "Academy", GraduationCap],
  ["profile", "Profile", UserRound], ["/hub/messages", "Messages", Mail], ["settings", "Settings", Settings],
] as const;
const extra = [
  ["path", "My learning path", Route], ["continue", "Continue learning", Play],
  ["practice", "Code lab", Terminal], ["ai-tutor", "AI Tutor", Sparkles],
  ["submissions", "Submissions", UploadCloud], ["/hub/feed", "Student Hub", Users],
  ["announcements", "Announcements", Megaphone], ["/contact", "Help & support", Headset]
] as const;
const mobile = [primary[0], primary[5], primary[1], extra[3], extra[5]] as const;

export default function DashboardShell({activeTab, onTabChange, children}: {
  activeTab: string; onTabChange: (tab: string) => void; children: ReactNode;
}) {
  const [collapsed, collapse] = useState(false);
  const [more, expand] = useState(extra.some(([id]) => id === activeTab));
  const [search, setSearch] = useState(false);
  const [alerts, setAlerts] = useState(false);
  const [account, setAccount] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const { unread } = useCommunications();
  const { theme, toggle } = useTheme();
  const close = () => { drawer.current?.close(); setAccount(false); setAlerts(false); setSearch(false); };
  const go = (id: string) => {
    close();
    if (id.startsWith("/")) navigate(id);
    else if (id === "hub") navigate("/hub/feed");
    else onTabChange(id);
  };
  useEffect(() => {
    if (extra.some(([id]) => id === activeTab)) expand(true);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); drawer.current?.close(); setSearch(v => !v);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [activeTab]);

  function rail(small: boolean) {
    const compact = collapsed && !small;
    const item = ([id, label, Icon]: (typeof primary | typeof extra)[number]) =>
      <button key={id} aria-label={label} title={compact ? label : undefined}
        aria-current={id === activeTab ? "page" : undefined} onClick={() => go(id)}>
        <Icon/>{!compact && <>{label}{id === 'announcements' && unread > 0 && <small>{unread}</small>}</>}
      </button>;
    return <>
      <div className="dq-brand">
        {compact ? <Link aria-label="CodeQuest home" to="/"><LogoMark/></Link> :
          <><Wordmark/><span>Code · Compete · Innovate</span></>}
        {small && <button aria-label="Close menu" onClick={close}><X/></button>}
      </div>
      <nav aria-label="Student workspace">
        {primary.map(item)}
        <button aria-expanded={more} aria-label="More tools" onClick={() => expand(!more)}>
          <Ellipsis/>{!compact && <>More tools<ChevronDown size={15}/></>}
        </button>
        {more && extra.map(item)}
      </nav>
      {!compact && !more && <div className="dq-promo">
        <Artwork name="trophy"/><strong>Aim higher!</strong>
        <p>Enter your next coding competition.</p>
        <button className="dq-action" onClick={() => go("competitions")}>Find a round <ArrowRight/></button>
      </div>}
    </>;
  }

  return <div className={'dq-shell' + (collapsed ? " compact" : "")}>
    <aside className="dq-rail">{rail(false)}</aside>
    <dialog ref={drawer} className="dq-drawer" onClick={e => {if (e.target === drawer.current) close()}}>
      <div className="dq-rail">{rail(true)}</div>
    </dialog>
    <div className="dq-body">
      <header className="dq-bar">
        <button className="dq-collapse" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => collapse(!collapsed)}><PanelLeft/></button>
        <button className="dq-menu" aria-label="Open navigation drawer" onClick={() => drawer.current?.showModal()}><Menu/></button>
        <Link to="/" className="dq-pocket" aria-label="CodeQuest home"><LogoMark/></Link>
        <button className="dq-search" aria-label="Search competitions and challenges" onClick={() => setSearch(true)}>
          <Search/><span>Search for competitions, challenges…</span>
        </button>
        <button className="dq-theme" aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'} onClick={toggle}>
          <Sun/><Moon/>
        </button>
        <div className="relative dq-alert">
          <button aria-label="Notifications" aria-expanded={alerts} onClick={() => setAlerts(!alerts)}>
            <Bell/>{unread > 0 && <span>{unread}</span>}
          </button>
          <NotificationPopover open={alerts} onClose={() => setAlerts(false)} onNavigate={go}/>
        </div>
        <div className="relative">
          <button className="dq-user" aria-label="User profile menu" aria-expanded={account} onClick={() => setAccount(!account)}>
            <Artwork name="avatar"/><span>{currentStudent.name}<small>Competitor</small></span><ChevronDown size={18}/>
          </button>
          {account && <><div className="fixed inset-0" onClick={close}/><div className="dq-account">
            {([["profile","View profile"],["settings","Settings"],["announcements","Notifications"],["/login","Switch workspace"],["/","Sign out"]]).map(([id,name]) =>
              <button key={id} onClick={() => go(id)}>{name}</button>)}
          </div></>}
        </div>
      </header>
      <div className={["overview", "practice", "hub"].includes(activeTab) ? "" : "p-4 sm:p-6 lg:p-8"}>{children}</div>
    </div>
    <nav className="dq-bottom" aria-label="Quick access">{mobile.map(([id, label, Icon]) =>
      <button key={id} aria-current={activeTab === id ? "page" : undefined} onClick={() => go(id)}><Icon/>
        {id === "overview" ? "Home" : id === "competitions" ? "Compete" : id === "/hub/feed" ? "Hub" : label}</button>)}</nav>
    {search && <CommandPalette open onClose={() => setSearch(false)} onNavigate={go}/>}
  </div>;
}
