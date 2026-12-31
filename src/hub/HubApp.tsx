import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft, Bell, Bookmark, CircleUserRound, Compass, MessagesSquare,
  Newspaper, Plus, Search, ShieldCheck, SlidersHorizontal, SquarePen, Swords,
  Trophy, UserRoundPlus, UsersRound, MessageCircle, Code2, Hash,
} from "lucide-react";
import { navigate, parseRoute, useRoute } from "../lib/router";
import { HubProvider, useHub } from "./store";
import { Avatar, Menu, Toasts } from "./ui";
import Chats, { Requests } from "./Chats";
import { Communities, Feed, Composer } from "./Discover";
import { Profile, Settings } from "./Profile";
import Battles from "./Battles";
import { Help, Notifications, Onboarding, SearchOverlay } from "./Extras";
import "./hub.css";

type NavItem = { id: string; label: string; icon: ReactNode; route: string; badge?: number };

const TITLE: Record<string, string> = {
  feed: "Feed", chats: "Chats", messages: "Direct messages", requests: "Message requests",
  communities: "Communities", saved: "Saved", battles: "Battle Arena", "my-battles": "My battles",
  profile: "Profile", settings: "Settings", notifications: "Notifications", help: "Help & Safety",
};

function HubInner() {
  const h = useHub();
  const route = useRoute();
  const { path } = parseRoute(route);
  const parts = path.replace(/^\/hub\/?/, "").split("/").filter(Boolean);
  const section = parts[0] || "feed";
  const param = parts[1] ?? null;

  const [search, setSearch] = useState(false);
  const [composeSignal, setComposeSignal] = useState(0);
  const [communitySignal, setCommunitySignal] = useState(0);
  const [battleSignal, setBattleSignal] = useState(0);
  const [composer, setComposer] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(!h.s.onboarded);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    if (path === "/hub" || path === "/hub/") navigate("/hub/feed");
  }, [path]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const theme = h.s.prefs.theme === "system" ? (systemDark ? "dark" : "light") : h.s.prefs.theme;
  const go = useCallback((r: string) => navigate(r.startsWith("/") ? r : `/hub/${r}`), []);
  const openProfile = useCallback((usernameOrId: string) => {
    const s = h.s.students.find((x) => x.username === usernameOrId || x.id === usernameOrId);
    navigate(`/hub/profile/${s?.username ?? usernameOrId}`);
  }, [h.s.students]);
  const openCommunity = useCallback((id: string) => navigate(`/hub/communities/${id}`), []);
  const openChat = useCallback((id: string | null) => {
    if (id === "__requests__") return navigate("/hub/requests");
    if (id === "__new__") return navigate("/hub/requests");
    navigate(id ? `/hub/chats/${id}` : "/hub/chats");
  }, []);

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: "Connect",
      items: [
        { id: "chats", label: "Group Chats", icon: <MessagesSquare />, route: "/hub/chats", badge: h.s.conversations.filter((c) => c.kind === "group").reduce((a, c) => a + c.unread, 0) },
        { id: "messages", label: "Direct Messages", icon: <MessageCircle />, route: "/hub/messages", badge: h.s.conversations.filter((c) => c.kind === "dm").reduce((a, c) => a + c.unread, 0) },
        { id: "requests", label: "Message Requests", icon: <UserRoundPlus />, route: "/hub/requests", badge: h.incoming.length },
      ],
    },
    {
      label: "Discover",
      items: [
        { id: "feed", label: "Feed", icon: <Newspaper />, route: "/hub/feed" },
        { id: "communities", label: "Communities", icon: <UsersRound />, route: "/hub/communities" },
        { id: "saved", label: "Saved Posts", icon: <Bookmark />, route: "/hub/saved", badge: h.s.saved.length },
      ],
    },
    {
      label: "Compete",
      items: [
        { id: "battles", label: "Battle Arena", icon: <Swords />, route: "/hub/battles" },
        { id: "my-battles", label: "My Battles", icon: <Trophy />, route: "/hub/my-battles" },
      ],
    },
  ];

  const isChatThread = (section === "chats" || section === "messages") && Boolean(param);
  const flush = section === "chats" || section === "messages";
  const asideAllowed = ["feed", "communities", "saved"].includes(section) && !param;

  const content = (() => {
    switch (section) {
      case "chats": return <Chats conversationId={param} mode="group" onOpen={openChat} onProfile={openProfile} />;
      case "messages": return <Chats conversationId={param} mode="dm" onOpen={(id) => (id === "__requests__" || id === "__new__" ? navigate("/hub/requests") : navigate(id ? `/hub/messages/${id}` : "/hub/messages"))} onProfile={openProfile} />;
      case "requests": return <Requests onProfile={openProfile} onOpenConv={(id) => navigate(`/hub/messages/${id}`)} />;
      case "communities": return <Communities id={param} onOpen={(id) => navigate(id ? `/hub/communities/${id}` : "/hub/communities")} onProfile={openProfile} createSignal={communitySignal} />;
      case "saved": return <Feed mode="saved" onProfile={openProfile} onCommunity={openCommunity} />;
      case "battles": return <Battles id={param} onOpen={(id) => navigate(id ? `/hub/battles/${id}` : "/hub/battles")} createSignal={battleSignal} />;
      case "my-battles": return <Battles mineOnly onOpen={(id) => navigate(id ? `/hub/battles/${id}` : "/hub/my-battles")} createSignal={battleSignal} />;
      case "profile": return <Profile username={param ?? h.me.username} onBack={() => navigate("/hub/feed")} onCommunity={openCommunity} onChat={(id) => navigate(`/hub/messages/${id}`)} />;
      case "settings": return <Settings />;
      case "notifications": return <Notifications go={go} />;
      case "help": return <Help go={go} />;
      default: return <Feed mode="feed" onProfile={openProfile} onCommunity={openCommunity} composeSignal={composeSignal} />;
    }
  })();

  const activeNav = section === "messages" ? "messages" : section;

  const aside = (
    <>
      <p className="hq-label">Online now</p>
      <div style={{ display: "grid", gap: 8 }}>
        {h.s.students.filter((s) => s.id !== h.s.me && s.presence === "online").slice(0, 5).map((s) => (
          <button key={s.id} onClick={() => openProfile(s.username)} style={{ display: "flex", alignItems: "center", gap: 10, border: 0, background: "none", cursor: "pointer", padding: "4px 0", minHeight: 40, textAlign: "left" }}>
            <Avatar person={s} size={30} presence />
            <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
          </button>
        ))}
      </div>

      <p className="hq-label" style={{ marginTop: 24 }}>Suggested communities</p>
      <div style={{ display: "grid", gap: 8 }}>
        {h.s.communities.filter((c) => c.membership !== "member" && c.visibility !== "invite").slice(0, 3).map((c) => (
          <button key={c.id} onClick={() => openCommunity(c.id)} className="hq-card hq-card--tight" style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textAlign: "left" }}>
            <span className="hq-avatar" style={{ width: 32, height: 32, background: c.color, fontSize: 11, borderRadius: 10 }}>{c.initials}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 13, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
              <span className="hq-meta">{c.members.length} members</span>
            </span>
          </button>
        ))}
      </div>

      <p className="hq-label" style={{ marginTop: 24 }}>Trending discussions</p>
      <div style={{ display: "grid", gap: 10 }}>
        {[...h.s.posts].sort((a, b) => b.comments.length + b.likes.length - (a.comments.length + a.likes.length)).slice(0, 3).map((p) => (
          <button key={p.id} onClick={() => go("/hub/feed")} style={{ border: 0, borderLeft: "2px solid var(--accent-line)", background: "none", paddingLeft: 10, textAlign: "left", cursor: "pointer" }}>
            <span style={{ display: "block", fontSize: 13, lineHeight: 1.45, color: "var(--fg-2)" }}>{p.text.slice(0, 74)}…</span>
            <span className="hq-meta">{p.likes.length} likes · {p.comments.length} replies</span>
          </button>
        ))}
      </div>

      <p className="hq-label" style={{ marginTop: 24 }}>Upcoming battles</p>
      {h.s.battles.filter((b) => b.status === "open" || b.status === "soon").slice(0, 2).map((b) => (
        <button key={b.id} onClick={() => go(`/hub/battles/${b.id}`)} className="hq-card hq-card--tight" style={{ display: "block", width: "100%", marginBottom: 8, cursor: "pointer", textAlign: "left" }}>
          <span style={{ display: "block", fontSize: 13, fontWeight: 650 }}>{b.title}</span>
          <span className="hq-meta">{b.players.length}/{b.maxPlayers} players · {b.minutes} min</span>
        </button>
      ))}
    </>
  );

  return (
    <div className="hq-app hq-enter" data-theme={theme} data-accent={h.s.prefs.accent} data-density={h.s.prefs.density} data-motion={h.s.prefs.motion}>
      <div className="hq-field" aria-hidden="true" />

      {/* ═══ HEADER ═══ */}
      <header className="hq-header">
        <button
          onClick={() => navigate(h.s.lastParentRoute || "/dashboard/user")}
          className="hq-btn hq-btn--sm"
          style={{ flexShrink: 0 }}
        >
          <ArrowLeft /><img src="./cq.svg" width="25" height="16" alt="CodeQuest"/><span className="hq-return-label">Back to CodeQuest</span>
        </button>

        <span className="hq-header-sep" />

        <button onClick={() => go("/hub/feed")} style={{ display: "flex", alignItems: "center", gap: 9, background: "none", border: 0, cursor: "pointer", flexShrink: 0 }}>
          <span style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: 9, background: "var(--accent)", color: "var(--accent-ink)" }}>
            <Hash size={17} strokeWidth={2.4} />
          </span>
          <span className="hq-wordmark">
            <b style={{ fontSize: 15, letterSpacing: "-0.01em", display: "block", lineHeight: 1.15 }}>Student Hub</b>
            <span className="hq-meta" style={{ fontSize: 11 }}>{TITLE[section] ?? "Feed"}</span>
          </span>
        </button>

        <span style={{ flex: 1 }} />

        <button onClick={() => setSearch(true)} className="hq-searchfield" aria-label="Search the Hub">
          <Search size={16} style={{ color: "var(--accent)" }} />
          <span style={{ flex: 1, textAlign: "left" }}>Search the Hub</span>
          <kbd className="hq-mono" style={{ fontSize: 10.5, padding: "2px 6px", borderRadius: 5, background: "var(--surface-2)", border: "1px solid var(--line)" }}>⌘K</kbd>
        </button>
        <button className="hq-btn hq-btn--icon hq-searchicon" onClick={() => setSearch(true)} aria-label="Search"><Search /></button>

        <Menu
          align="right"
          trigger={(open, toggle) => (
            <button className="hq-btn hq-btn--primary hq-btn--icon" onClick={toggle} aria-label="Create" aria-expanded={open}><Plus /></button>
          )}
          items={[
            { label: "New post", icon: <SquarePen />, on: () => { go("/hub/feed"); setComposeSignal((n) => n + 1); setComposer(true); } },
            { label: "New group chat", icon: <MessagesSquare />, on: () => go("/hub/chats") },
            { label: "Message request", icon: <UserRoundPlus />, on: () => go("/hub/requests") },
            { label: "New community", icon: <Compass />, on: () => { go("/hub/communities"); setCommunitySignal((n) => n + 1); } },
            { label: "Create battle", icon: <Swords />, on: () => { go("/hub/battles"); setBattleSignal((n) => n + 1); } },
          ]}
        />

        <button className="hq-btn hq-btn--icon" onClick={() => go("/hub/notifications")} aria-label={`Notifications${h.unreadNotifs ? `, ${h.unreadNotifs} unread` : ""}`} style={{ position: "relative" }}>
          <Bell />
          {h.unreadNotifs > 0 && <span className="hq-dot" style={{ top: 4, right: 4, left: "auto", marginLeft: 0, borderColor: "var(--nav)" }}>{h.unreadNotifs}</span>}
        </button>

        <Menu
          align="right"
          trigger={(open, toggle) => (
            <button onClick={toggle} aria-label="Your account" aria-expanded={open} style={{ background: "none", border: 0, cursor: "pointer", padding: 0, display: "flex" }}>
              <Avatar person={h.me} size={36} presence ring />
            </button>
          )}
          items={[
            { label: "My profile", icon: <CircleUserRound />, on: () => go(`/hub/profile/${h.me.username}`) },
            { label: "Saved posts", icon: <Bookmark />, on: () => go("/hub/saved") },
            { label: "Settings", icon: <SlidersHorizontal />, on: () => go("/hub/settings") },
            { label: "Help & Safety", icon: <ShieldCheck />, on: () => go("/hub/help") },
            "sep",
            { label: h.s.prefs.theme === "dark" ? "Switch to light" : "Switch to dark", icon: <Compass />, on: () => h.setPrefs({ theme: h.s.prefs.theme === "dark" ? "light" : "dark" }) },
            { label: "Return to CodeQuest", icon: <ArrowLeft />, on: () => navigate(h.s.lastParentRoute || "/dashboard/user") },
          ]}
        />
      </header>

      {/* ═══ BODY ═══ */}
      <div className="hq-body">
        <nav className="hq-rail hq-scroll" aria-label="Hub navigation">
          {groups.map((g) => (
            <div key={g.label} className="hq-nav-group">
              <p className="hq-nav-label">{g.label}</p>
              {g.items.map((it) => (
                <button key={it.id} className="hq-nav" aria-current={activeNav === it.id ? "page" : undefined} onClick={() => go(it.route)}>
                  {it.icon}<span style={{ flex: 1 }}>{it.label}</span>
                  {it.badge ? <span className="hq-unreadpill">{it.badge}</span> : null}
                </button>
              ))}
            </div>
          ))}

          <div className="hq-nav-group" style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
            <button className="hq-nav" aria-current={section === "profile" ? "page" : undefined} onClick={() => go(`/hub/profile/${h.me.username}`)}><CircleUserRound /><span style={{ flex: 1 }}>My Profile</span></button>
            <button className="hq-nav" aria-current={section === "settings" ? "page" : undefined} onClick={() => go("/hub/settings")}><SlidersHorizontal /><span style={{ flex: 1 }}>Settings</span></button>
            <button className="hq-nav" aria-current={section === "help" ? "page" : undefined} onClick={() => go("/hub/help")}><ShieldCheck /><span style={{ flex: 1 }}>Help & Safety</span></button>
          </div>

          <div className="hq-card hq-card--tight" style={{ marginTop: 24 }}>
            <p style={{ fontSize: 12.5, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}><Code2 size={14} style={{ color: "var(--accent)" }} />Code messages</p>
            <p className="hq-meta" style={{ marginTop: 6, lineHeight: 1.5 }}>Share syntax-highlighted snippets in any chat. JavaScript runs in a sandbox.</p>
          </div>
        </nav>

        <main className={`hq-main${flush ? " hq-main--flush" : ""}`} key={section + (param ?? "")}>
          {content}
        </main>

        {asideAllowed && <aside className="hq-aside hq-scroll">{aside}</aside>}
      </div>

      {/* ═══ MOBILE TAB BAR ═══ */}
      {!isChatThread && (
        <nav className="hq-tabbar" aria-label="Hub">
          {[
            { id: "feed", label: "Feed", icon: <Newspaper />, route: "/hub/feed", badge: 0 },
            { id: "chats", label: "Chats", icon: <MessagesSquare />, route: "/hub/chats", badge: h.unreadChats + h.incoming.length },
            { id: "communities", label: "Spaces", icon: <UsersRound />, route: "/hub/communities", badge: 0 },
            { id: "battles", label: "Battles", icon: <Swords />, route: "/hub/battles", badge: 0 },
            { id: "profile", label: "Profile", icon: <CircleUserRound />, route: `/hub/profile/${h.me.username}`, badge: 0 },
          ].map((t) => {
            const on = t.id === "chats" ? ["chats", "messages", "requests"].includes(section)
              : t.id === "feed" ? ["feed", "saved"].includes(section)
              : t.id === "battles" ? ["battles", "my-battles"].includes(section)
              : section === t.id;
            return (
              <button key={t.id} className="hq-tab" aria-current={on ? "page" : undefined} onClick={() => go(t.route)}>
                {t.icon}<span>{t.label}</span>
                {t.badge > 0 && <span className="hq-dot">{t.badge > 99 ? "99+" : t.badge}</span>}
              </button>
            );
          })}
        </nav>
      )}

      {search && <SearchOverlay onClose={() => setSearch(false)} go={go} onProfile={openProfile} onCommunity={openCommunity} onChat={(id) => navigate(`/hub/chats/${id}`)} />}
      {composer && <Composer onClose={() => setComposer(false)} />}
      {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}
      <Toasts />

      <style>{`
        .hq-header-sep { width: 1px; height: 26px; background: var(--line); flex: 0 0 1px; }
        .hq-searchfield {
          display: flex; align-items: center; gap: 8px; width: 300px; min-height: 40px; padding: 0 12px;
          border: 1px solid var(--line); border-radius: 999px; background: var(--surface-2);
          color: var(--fg-3); font-size: 13.5px; cursor: pointer; transition: border-color .18s ease;
        }
        .hq-searchfield:hover { border-color: var(--accent-line); }
        .hq-searchicon { display: none; }
        @media (max-width: 1279px) { .hq-searchfield { width: 220px; } }
        @media (max-width: 1023px) {
          .hq-searchfield { display: none; }
          .hq-searchicon { display: inline-flex; }
          .hq-header-sep { display: none; }
          .hq-wordmark { display: none; }
          .hq-header { gap: 8px; }
        }
        @media (max-width: 479px) { .hq-return-label { display: none; } }
      `}</style>
    </div>
  );
}

export default function HubApp() {
  return (
    <HubProvider>
      <HubInner />
    </HubProvider>
  );
}
