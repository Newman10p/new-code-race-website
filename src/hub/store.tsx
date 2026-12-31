import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";

/* ═══════════════ TYPES ═══════════════ */

export type Presence = "online" | "away" | "busy" | "invisible" | "offline";
export type MsgState = "sending" | "sent" | "delivered" | "read" | "failed";
export type Reaction = { emoji: string; by: string[] };

export type Attachment =
  | { kind: "code"; language: string; title: string; code: string }
  | { kind: "images"; images: { id: string; tone: string; label: string; ratio: number }[] }
  | { kind: "file"; name: string; size: number; ext: string }
  | { kind: "link"; url: string; title: string; host: string };

export type Message = {
  id: string; from: string; text: string; at: number;
  state: MsgState; reactions: Reaction[]; replyTo?: string;
  edited?: boolean; deleted?: boolean; attachment?: Attachment;
};

export type Channel = { id: string; name: string; topic: string };

export type Conversation = {
  id: string; kind: "group" | "dm"; name: string; topic: string;
  color: string; initials: string; members: string[]; owner?: string; admins: string[];
  peer?: string; pinned: boolean; muted: boolean; unread: number;
  messages: Message[]; pinnedIds: string[]; createdAt: number;
  channels?: Channel[]; invite?: { code: string; expires: number; revoked: boolean };
  guidelines?: string[];
};

export type Request = {
  id: string; from: string; to: string; note: string; at: number;
  status: "pending" | "accepted" | "declined" | "blocked";
};

export type Comment = {
  id: string; author: string; text: string; at: number; likes: string[];
  reported?: boolean; replies: Comment[];
};

export type Post = {
  id: string; author: string; text: string; at: number;
  community?: string; topic: string; visibility: "public" | "community" | "followers";
  images?: { id: string; tone: string; label: string; ratio: number }[];
  code?: { language: string; title: string; code: string };
  link?: { url: string; title: string; host: string };
  poll?: { q: string; options: { label: string; votes: string[] }[] };
  likes: string[]; reposts: string[]; comments: Comment[]; edited?: boolean;
};

export type Community = {
  id: string; name: string; desc: string; category: string; color: string; initials: string;
  members: string[]; mods: string[]; owner: string;
  visibility: "open" | "request" | "invite" | "school";
  membership: "none" | "pending" | "member" | "banned";
  rules: string[]; channels: Channel[];
  resources: { id: string; title: string; kind: string }[];
  events: { id: string; title: string; at: number }[];
  pinned: string[]; slowMode: number; activity: "Very active" | "Active" | "Growing" | "Quiet";
};

export type Battle = {
  id: string; title: string; desc: string; host: string; topic: string;
  language: string; difficulty: "Easy" | "Medium" | "Hard";
  minutes: number; maxPlayers: number; questions: number; startsAt: number;
  status: "open" | "soon" | "live" | "done" | "cancelled";
  visibility: "open" | "friends" | "invite";
  players: { id: string; ready: boolean; score?: number; time?: string }[];
  scoring: string[];
  results?: { rank: number; id: string; score: number; time: string }[];
};

export type Notif = {
  id: string; kind: "request" | "message" | "mention" | "post" | "community" | "battle" | "badge" | "course";
  title: string; body: string; at: number; read: boolean; route: string;
};

export type Student = {
  id: string; name: string; username: string; school: string; initials: string;
  color: string; avatar: string | null; bio: string; skills: string[]; interests: string[];
  verified: string[]; joined: number; presence: Presence;
  projects: { id: string; name: string; desc: string; tone: string; tags: string[] }[];
  badges: { id: string; name: string; why: string }[];
};

export type Prefs = {
  theme: "dark" | "light" | "system";
  accent: "blue" | "violet" | "mint" | "amber" | "coral" | "cyan";
  density: "comfortable" | "compact";
  motion: "full" | "reduced";
  presence: Presence;
  showPresence: boolean;
  readReceipts: boolean;
  whoCanRequest: "everyone" | "followers" | "nobody";
  whoCanFollow: "everyone" | "approval";
  profileVisibility: "everyone" | "students" | "connections";
  showActivity: boolean;
  showProjects: boolean;
  discoverable: boolean;
  quietFrom: string; quietTo: string; dnd: boolean;
  notifInApp: boolean; notifEmail: boolean; notifBrowser: boolean;
};

export type SavedItem = { id: string; kind: "post" | "code" | "resource" | "project"; refId: string; title: string; at: number };
export type ReportRec = { id: string; kind: string; refId: string; reason: string; at: number };

type State = {
  me: string;
  students: Student[];
  conversations: Conversation[];
  requests: Request[];
  posts: Post[];
  communities: Community[];
  battles: Battle[];
  notifs: Notif[];
  following: string[];
  connections: string[];
  blocked: string[];
  muted: string[];
  hidden: string[];
  saved: SavedItem[];
  reports: ReportRec[];
  drafts: Record<string, string>;
  prefs: Prefs;
  onboarded: boolean;
  lastParentRoute: string;
};

export const REACTIONS = [
  { emoji: "👍", label: "Like" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "😂", label: "Laugh" },
  { emoji: "🎉", label: "Celebrate" },
  { emoji: "💡", label: "Helpful" },
  { emoji: "😮", label: "Surprised" },
];

export const INTERESTS = [
  "Python", "JavaScript", "React", "AI & Prompt Engineering", "Robotics",
  "Data Science", "Web Development", "Competitive Programming", "System Design",
  "Cybersecurity", "Game Development", "Mobile Apps",
];

export const ACCENTS: { id: Prefs["accent"]; label: string; hex: string }[] = [
  { id: "blue", label: "CodeQuest Blue", hex: "#4d9cff" },
  { id: "violet", label: "Signal Violet", hex: "#aa8cff" },
  { id: "mint", label: "Compile Mint", hex: "#5dd39e" },
  { id: "amber", label: "Warning Amber", hex: "#f2c94c" },
  { id: "coral", label: "Runtime Coral", hex: "#ff6b6b" },
  { id: "cyan", label: "Terminal Cyan", hex: "#5dd3c5" },
];

const now = Date.now();
const mins = (n: number) => now - n * 60_000;
const hrs = (n: number) => now - n * 3_600_000;
const days = (n: number) => now - n * 86_400_000;
const ahead = (n: number) => now + n * 60_000;
let seq = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

/* ═══════════════ SEED ═══════════════ */

const ME = "u-farid";

const students: Student[] = [
  {
    id: ME, name: "Farid Bulega", username: "farid", school: "Northview Academy",
    initials: "FB", color: "#4d9cff", avatar: null,
    bio: "Grade 11. I build things that survive the 07:45 traffic spike. Python, graphs, and systems that don't fall over.",
    skills: ["Python", "System Design", "Competitive Programming"],
    interests: ["Python", "System Design", "Competitive Programming", "AI & Prompt Engineering"],
    verified: ["Python"], joined: days(214), presence: "online",
    projects: [
      { id: "pj1", name: "School Portal v2", desc: "Queued attendance writes, cached reads, per-school partitions.", tone: "#4d9cff", tags: ["PostgreSQL", "Redis", "Node"] },
      { id: "pj2", name: "Ticket Locker", desc: "Seat leases that expire so abandoned checkouts free themselves.", tone: "#5dd39e", tags: ["Redis", "Go", "gRPC"] },
    ],
    badges: [
      { id: "b1", name: "First Post", why: "Published your first post" },
      { id: "b2", name: "Helpful Contributor", why: "10 answers marked helpful" },
      { id: "b3", name: "Project Creator", why: "Shared two portfolio projects" },
      { id: "b4", name: "Consistent Learner", why: "7-day practice streak" },
    ],
  },
  {
    id: "u-sarah", name: "Sarah K.", username: "sarahk", school: "St. Xavier's School",
    initials: "SK", color: "#aa8cff", avatar: null,
    bio: "Rank #2. I like proving why an algorithm works, not just that it does.",
    skills: ["Python", "C++", "Algorithms"], interests: ["Competitive Programming", "Data Science"],
    verified: ["Python", "C++"], joined: days(320), presence: "online",
    projects: [{ id: "pj3", name: "Graph Visualiser", desc: "Step through BFS, DFS and Dijkstra frame by frame.", tone: "#aa8cff", tags: ["TypeScript", "Canvas"] }],
    badges: [{ id: "b5", name: "Battle Champion", why: "Won 3 arena battles" }],
  },
  {
    id: "u-daniel", name: "Daniel O.", username: "danielo", school: "Horizon Public",
    initials: "DO", color: "#5dd39e", avatar: null,
    bio: "Debugging is detective work with better tooling.",
    skills: ["JavaScript", "TypeScript", "Go"], interests: ["Web Development", "React"],
    verified: ["JavaScript"], joined: days(180), presence: "online",
    projects: [{ id: "pj4", name: "Event Loop Explorer", desc: "Watch the microtask queue drain, one tick at a time.", tone: "#5dd39e", tags: ["JavaScript"] }],
    badges: [{ id: "b6", name: "Helpful Contributor", why: "Answers marked helpful 25 times" }],
  },
  {
    id: "u-meera", name: "Meera D.", username: "meerad", school: "Northview Academy",
    initials: "MD", color: "#f2c94c", avatar: null,
    bio: "Frontend and accessibility. Interfaces should feel obvious.",
    skills: ["React", "CSS", "Accessibility"], interests: ["Web Development", "React"],
    verified: [], joined: days(150), presence: "away",
    projects: [{ id: "pj5", name: "Responsive Nav Kit", desc: "Container-query navigation, no media queries.", tone: "#f2c94c", tags: ["CSS", "React"] }],
    badges: [{ id: "b7", name: "Community Builder", why: "Grew a community past 50 members" }],
  },
  {
    id: "u-imran", name: "Imran K.", username: "imrank", school: "Lake City School",
    initials: "IK", color: "#ff9f6b", avatar: null,
    bio: "Prompt engineering and automation. Teaching a bot to ask better questions.",
    skills: ["Python", "Prompt Engineering"], interests: ["AI & Prompt Engineering", "Python"],
    verified: [], joined: days(96), presence: "busy",
    projects: [{ id: "pj6", name: "Study Plan Generator", desc: "Turns a syllabus into a two-week revision timetable.", tone: "#ff9f6b", tags: ["Python"] }],
    badges: [{ id: "b8", name: "First Battle", why: "Entered the Battle Arena" }],
  },
  {
    id: "u-alex", name: "Alex M.", username: "alexm", school: "Greenfield High",
    initials: "AM", color: "#5dd3c5", avatar: null,
    bio: "Rank #1. Data structures, slow explanations, fast code.",
    skills: ["C++", "Algorithms", "Teaching"], interests: ["Competitive Programming"],
    verified: ["C++"], joined: days(400), presence: "offline",
    projects: [{ id: "pj7", name: "Heap Lab", desc: "Interactive heap with sift animations.", tone: "#5dd3c5", tags: ["C++", "WASM"] }],
    badges: [{ id: "b9", name: "Battle Champion", why: "Season 01 arena champion" }],
  },
  {
    id: "u-aisha", name: "Ms. Aisha Nakato", username: "aisha", school: "Northview Academy",
    initials: "AN", color: "#aa8cff", avatar: null,
    bio: "ICT Patron at Northview. Here for course questions and competition logistics.",
    skills: ["Teaching", "Curriculum"], interests: ["Python", "Web Development"],
    verified: ["Teaching"], joined: days(500), presence: "online",
    projects: [], badges: [{ id: "b10", name: "Community Builder", why: "Founded three school communities" }],
  },
];

const img = (id: string, tone: string, label: string, ratio = 1.4) => ({ id, tone, label, ratio });

const conversations: Conversation[] = [
  {
    id: "c-python", kind: "group", name: "Python Mastery", topic: "Idiomatic Python, recursion patterns and complexity tricks",
    color: "#5dd39e", initials: "PY", members: [ME, "u-sarah", "u-daniel", "u-imran", "u-aisha"],
    owner: "u-aisha", admins: ["u-sarah"], pinned: true, muted: false, unread: 2,
    createdAt: days(40), pinnedIds: ["m-p1"],
    guidelines: ["Share working code, not screenshots", "Explain your approach", "No spoilers for live rounds"],
    channels: [
      { id: "ch-gen", name: "general", topic: "Anything Python" },
      { id: "ch-help", name: "help", topic: "Stuck? Post the error and what you tried" },
      { id: "ch-review", name: "code-review", topic: "Peer review, be kind and specific" },
    ],
    invite: { code: "CQ-PY7K2Q", expires: ahead(60 * 24 * 3), revoked: false },
    messages: [
      { id: "m-p1", from: "u-aisha", text: "Welcome! Keep questions specific and share what you already tried. Code messages are encouraged — use the </> button.", at: hrs(30), state: "read", reactions: [{ emoji: "🎉", by: [ME, "u-sarah"] }] },
      { id: "m-p2", from: "u-sarah", text: "Anyone have a clean way to explain 0-1 BFS? I keep losing people at the deque.", at: hrs(3.4), state: "read", reactions: [] },
      {
        id: "m-p3", from: "u-daniel", text: "Push to the front for weight-0 edges, back for weight-1. The deque stays sorted by distance — that's the whole trick.", at: hrs(3.1), state: "read",
        reactions: [{ emoji: "💡", by: [ME, "u-sarah", "u-imran"] }, { emoji: "🎉", by: ["u-alex"] }],
        attachment: {
          kind: "code", language: "python", title: "0-1 BFS",
          code: `from collections import deque

def zero_one_bfs(adj, src):
    dist = [float("inf")] * len(adj)
    dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                (dq.appendleft if w == 0 else dq.append)(v)
    return dist`,
        },
      },
      { id: "m-p4", from: "u-daniel", text: "The invariant is what makes it correct, not the data structure.", at: hrs(3.05), state: "read", reactions: [] },
      { id: "m-p5", from: "u-imran", text: "^ this. I wrote it on a sticky note.", at: hrs(2.8), state: "read", reactions: [{ emoji: "😂", by: ["u-sarah"] }] },
      { id: "m-p6", from: "u-sarah", text: "@farid does the archive have a good problem for this?", at: mins(64), state: "delivered", reactions: [], replyTo: "m-p4" },
      {
        id: "m-p7", from: "u-sarah", text: "Also sharing the diagram set from yesterday's session", at: mins(58), state: "delivered", reactions: [],
        attachment: { kind: "images", images: [img("i1", "#5dd39e", "BFS FRONTIER · STEP 3", 1.5), img("i2", "#4d9cff", "DEQUE STATE · WEIGHT 0", 1.5), img("i3", "#aa8cff", "DISTANCE TABLE", 1.2)] },
      },
    ],
  },
  {
    id: "c-season", kind: "group", name: "Season 01 Prep", topic: "Official preparation, scrimmages and team formation",
    color: "#4d9cff", initials: "S1", members: [ME, "u-sarah", "u-alex", "u-meera", "u-aisha"],
    owner: "u-aisha", admins: [], pinned: true, muted: false, unread: 1, createdAt: days(22), pinnedIds: [],
    channels: [{ id: "ch-ann", name: "announcements", topic: "Patron notices only" }, { id: "ch-gen2", name: "general", topic: "Prep chat" }],
    invite: { code: "CQ-S19B4X", expires: ahead(60 * 24 * 7), revoked: false },
    guidelines: ["No live-round solutions", "Respect every school"],
    messages: [
      { id: "m-s1", from: "u-alex", text: "Round 1 has a graph problem. Dijkstra and DSU are worth revising this week.", at: hrs(6), state: "read", reactions: [{ emoji: "👍", by: [ME, "u-meera"] }] },
      { id: "m-s2", from: "u-meera", text: "Made a checklist of the four scoring rules.", at: hrs(5), state: "read", reactions: [], attachment: { kind: "file", name: "round1-checklist.pdf", size: 428_000, ext: "pdf" } },
      { id: "m-s3", from: "u-sarah", text: "Scrimmage Saturday 15:00? Three problems, ninety minutes.", at: mins(96), state: "delivered", reactions: [{ emoji: "🎉", by: [ME, "u-alex"] }] },
    ],
  },
  {
    id: "c-design", kind: "group", name: "System Design", topic: "Architecture, trade-offs and diagram reviews",
    color: "#aa8cff", initials: "SD", members: [ME, "u-daniel", "u-aisha", "u-alex"],
    owner: "u-daniel", admins: [], pinned: false, muted: true, unread: 0, createdAt: days(60), pinnedIds: [],
    messages: [
      { id: "m-d1", from: "u-daniel", text: "For the attendance spike: acknowledge fast, process steady. The queue is the answer.", at: hrs(20), state: "read", reactions: [] },
      { id: "m-d2", from: ME, text: "Added a cache for the parent read path. Review is in Submissions when you have a minute.", at: hrs(18), state: "read", reactions: [{ emoji: "👍", by: ["u-daniel"] }] },
    ],
  },
  {
    id: "c-sarah", kind: "dm", name: "Sarah K.", topic: "", color: "#aa8cff", initials: "SK",
    members: [ME, "u-sarah"], peer: "u-sarah", admins: [], pinned: false, muted: false, unread: 2,
    createdAt: days(12), pinnedIds: [],
    messages: [
      { id: "m-x1", from: "u-sarah", text: "Hey! Your BFS explanation in the group was really clear.", at: hrs(29), state: "read", reactions: [] },
      { id: "m-x2", from: ME, text: "Thanks — I'm turning it into a practice pack next week.", at: hrs(28.8), state: "read", reactions: [{ emoji: "❤️", by: ["u-sarah"] }] },
      { id: "m-x3", from: "u-sarah", text: "Want to pair on a graph problem before the sprint?", at: mins(38), state: "delivered", reactions: [] },
      { id: "m-x4", from: "u-sarah", text: "I found one with a nasty edge case involving self loops 🙂", at: mins(36), state: "delivered", reactions: [] },
    ],
  },
  {
    id: "c-daniel", kind: "dm", name: "Daniel O.", topic: "", color: "#5dd39e", initials: "DO",
    members: [ME, "u-daniel"], peer: "u-daniel", admins: [], pinned: false, muted: false, unread: 0,
    createdAt: days(30), pinnedIds: [],
    messages: [
      { id: "m-y1", from: "u-daniel", text: "Sent you the event-loop notes.", at: days(3), state: "read", reactions: [] },
      { id: "m-y2", from: ME, text: "Got them, cheers 🙌", at: days(3) + 60_000, state: "read", reactions: [] },
    ],
  },
];

const posts: Post[] = [
  {
    id: "p1", author: "u-sarah", at: hrs(2), topic: "Competitive Programming", community: "cm-comp", visibility: "public",
    text: "A small realisation that made Dijkstra click: the priority queue isn't sorting the graph. It's repeatedly answering \"which unsettled node is closest right now?\" Everything else is bookkeeping.",
    code: { language: "python", title: "The relaxation step", code: `for v, w in adj[u]:\n    if dist[u] + w < dist[v]:\n        dist[v] = dist[u] + w\n        heapq.heappush(pq, (dist[v], v))` },
    likes: ["u-daniel", "u-imran", "u-meera", "u-alex", ME], reposts: ["u-imran"],
    comments: [
      { id: "k1", author: ME, text: "This framing is going straight into my revision notes. The invariant is the part people skip.", at: hrs(1.5), likes: ["u-sarah"], replies: [{ id: "k1r", author: "u-sarah", text: "Exactly — invariants make the proof short.", at: hrs(1.2), likes: [], replies: [] }] },
      { id: "k2", author: "u-imran", text: "Does the same intuition carry to A*?", at: mins(50), likes: [], replies: [] },
    ],
  },
  {
    id: "p2", author: ME, at: hrs(8), topic: "System Design", community: "cm-design", visibility: "public",
    text: "Shipped v2 of the School Portal design. Attendance writes are queued, results reads are cached, and data is partitioned per school so one big school can't slow the others.\n\nPatron feedback directly shaped this revision.",
    images: [img("a1", "#4d9cff", "ARCHITECTURE V2 · WRITE PATH", 1.6), img("a2", "#5dd39e", "CACHE INVALIDATION FLOW", 1.6)],
    likes: ["u-aisha", "u-daniel", "u-sarah"], reposts: [],
    comments: [{ id: "k3", author: "u-daniel", text: "What happens when the queue consumer goes down mid-spike?", at: hrs(6), likes: [ME], replies: [{ id: "k3r", author: ME, text: "Next revision — dead-letter path with exponential backoff.", at: hrs(5.5), likes: [], replies: [] }] }],
  },
  {
    id: "p3", author: "u-meera", at: hrs(14), topic: "Web Development", community: "cm-web", visibility: "public",
    text: "A responsive nav with zero media queries: flex-wrap plus one container query. Six lines of CSS, works down to 320px.",
    images: [img("a3", "#f2c94c", "320PX", 0.8), img("a4", "#aa8cff", "768PX", 1.5), img("a5", "#5dd3c5", "1440PX", 2)],
    code: { language: "css", title: "Container-query nav", code: `.nav {\n  display: flex;\n  flex-wrap: wrap;\n  gap: .75rem;\n}\n@container (max-width: 30rem) {\n  .nav { justify-content: center; }\n}` },
    likes: ["u-daniel", ME, "u-sarah"], reposts: ["u-daniel"], comments: [],
  },
  {
    id: "p4", author: "u-alex", at: hrs(20), topic: "Competitive Programming", visibility: "public",
    text: "Before you commit to a greedy solution, answer three questions:\n\n1. What is the exchange argument?\n2. Can a locally worse choice ever unlock a better global result?\n3. What's the smallest counterexample you can construct?\n\nIf you can't answer 1, you're guessing.",
    likes: ["u-sarah", ME, "u-meera", "u-imran", "u-daniel"], reposts: [ME, "u-sarah"],
    comments: [{ id: "k4", author: "u-meera", text: "Saving this for Saturday's scrimmage.", at: hrs(18), likes: [], replies: [] }],
  },
  {
    id: "p5", author: "u-imran", at: days(1.2), topic: "AI & Prompt Engineering", community: "cm-ai", visibility: "public",
    text: "Is it better to put your strongest constraint at the start of a prompt or the end? I keep getting long intros even when I say \"be concise\".",
    poll: { q: "Where do you put your strongest constraint?", options: [{ label: "First line", votes: ["u-sarah", "u-daniel"] }, { label: "Last line", votes: [ME] }, { label: "Both", votes: ["u-aisha", "u-meera"] }] },
    likes: ["u-aisha", "u-meera"], reposts: [],
    comments: [{ id: "k5", author: "u-aisha", text: "Try both: state it up front, then end with the exact output shape. The most recent instruction carries weight too.", at: days(1), likes: [ME, "u-imran"], replies: [] }],
  },
  {
    id: "p6", author: "u-daniel", at: days(1.8), topic: "Web Development", community: "cm-js", visibility: "public",
    text: "Built a tiny event-loop visualiser so students can watch the microtask queue drain before the next timer fires. Try predicting the order before you press play.",
    images: [img("a6", "#5dd39e", "CALL STACK → MICROTASKS → TIMER", 1.7)],
    link: { url: "#/hub/communities/cm-js", title: "Event Loop Explorer", host: "codequest.dev" },
    likes: [ME, "u-meera", "u-sarah", "u-alex"], reposts: [], comments: [],
  },
  {
    id: "p7", author: "u-aisha", at: days(2.4), topic: "Announcements", community: "cm-beginners", visibility: "public",
    text: "Congratulations to everyone who finished Computer Fundamentals this week. Certificates are waiting in the Academy — well earned. 🎓",
    likes: [ME, "u-meera", "u-imran", "u-daniel", "u-sarah", "u-alex"], reposts: [], comments: [],
  },
];

const communities: Community[] = [
  {
    id: "cm-python", name: "Python Developers", desc: "Idiomatic Python, standard-library deep dives and clean competition solutions.",
    category: "Python", color: "#5dd39e", initials: "PY",
    members: [ME, "u-sarah", "u-imran", "u-aisha", "u-alex"], mods: ["u-sarah"], owner: "u-aisha",
    visibility: "open", membership: "member", activity: "Very active", slowMode: 0,
    rules: ["Share working code, not screenshots", "Explain your approach", "No spoilers for live rounds"],
    channels: [{ id: "cc1", name: "general", topic: "Anything Python" }, { id: "cc2", name: "help", topic: "Post the error and what you tried" }, { id: "cc3", name: "code-review", topic: "Peer review" }],
    resources: [{ id: "r1", title: "Python complexity cheat sheet", kind: "PDF" }, { id: "r2", title: "Sliding-window templates", kind: "Snippet" }],
    events: [{ id: "e1", title: "Weekly problem review", at: ahead(60 * 26) }], pinned: ["p1"],
  },
  {
    id: "cm-comp", name: "Competitive Programmers", desc: "Season prep, scrimmages, complexity analysis and honest post-round reviews.",
    category: "Competitive Programming", color: "#f2c94c", initials: "CP",
    members: [ME, "u-sarah", "u-alex", "u-meera"], mods: ["u-alex"], owner: "u-alex",
    visibility: "open", membership: "member", activity: "Very active", slowMode: 0,
    rules: ["Never share live-round solutions", "Respect all schools", "Cite problem sources"],
    channels: [{ id: "cc4", name: "general", topic: "Prep talk" }, { id: "cc5", name: "scrimmages", topic: "Organise practice rounds" }],
    resources: [{ id: "r3", title: "Graph algorithm map", kind: "Diagram" }],
    events: [{ id: "e2", title: "Saturday scrimmage · 15:00", at: ahead(60 * 50) }], pinned: ["p4"],
  },
  {
    id: "cm-design", name: "System Design", desc: "Architecture trade-offs, diagram reviews and Showdown preparation.",
    category: "System Design", color: "#aa8cff", initials: "SD",
    members: [ME, "u-daniel", "u-aisha"], mods: ["u-daniel"], owner: "u-daniel",
    visibility: "request", membership: "member", activity: "Active", slowMode: 30,
    rules: ["State the constraint before the technology", "Give both sides of every trade-off"],
    channels: [{ id: "cc6", name: "general", topic: "Design chat" }, { id: "cc7", name: "reviews", topic: "Post a diagram, get feedback" }],
    resources: [{ id: "r4", title: "ADR template", kind: "Doc" }], events: [], pinned: ["p2"],
  },
  {
    id: "cm-web", name: "Web Development", desc: "Frontend craft, accessibility and small interfaces that feel obvious.",
    category: "Web Development", color: "#5dd3c5", initials: "WD",
    members: ["u-daniel", "u-meera"], mods: ["u-meera"], owner: "u-meera",
    visibility: "open", membership: "none", activity: "Active", slowMode: 0,
    rules: ["Include a live example where possible", "Accessibility is part of the review"],
    channels: [{ id: "cc8", name: "general", topic: "Web chat" }, { id: "cc9", name: "showcase", topic: "Share what you built" }],
    resources: [], events: [{ id: "e3", title: "CSS clinic", at: ahead(60 * 74) }], pinned: ["p3"],
  },
  {
    id: "cm-ai", name: "AI & Prompt Engineering", desc: "Prompt structure, model literacy and automation experiments.",
    category: "AI & Prompt Engineering", color: "#ff9f6b", initials: "AI",
    members: ["u-imran", "u-aisha"], mods: ["u-imran"], owner: "u-imran",
    visibility: "open", membership: "none", activity: "Growing", slowMode: 0,
    rules: ["Label illustrative outputs as illustrative", "Never paste API keys"],
    channels: [{ id: "cc10", name: "general", topic: "AI chat" }, { id: "cc11", name: "prompt-clinic", topic: "Bring a weak prompt" }],
    resources: [], events: [], pinned: ["p5"],
  },
  {
    id: "cm-beginners", name: "Beginner Coders", desc: "A patient space for first programs, first bugs and first pull requests.",
    category: "School & ICT Clubs", color: "#4d9cff", initials: "BC",
    members: ["u-aisha", "u-meera", ME], mods: ["u-aisha"], owner: "u-aisha",
    visibility: "school", membership: "member", activity: "Active", slowMode: 0,
    rules: ["No question is too basic", "Explain without jargon first"],
    channels: [{ id: "cc12", name: "general", topic: "Say hello" }, { id: "cc13", name: "help", topic: "Ask anything" }],
    resources: [{ id: "r5", title: "First-program checklist", kind: "Doc" }], events: [], pinned: [],
  },
  {
    id: "cm-js", name: "JavaScript Builders", desc: "Event loops, DOM patterns and modern tooling.",
    category: "JavaScript", color: "#f2c94c", initials: "JS",
    members: ["u-daniel", "u-meera"], mods: ["u-daniel"], owner: "u-daniel",
    visibility: "invite", membership: "none", activity: "Quiet", slowMode: 0,
    rules: ["Invite only"], channels: [], resources: [], events: [], pinned: [],
  },
  {
    id: "cm-robotics", name: "Robotics & IoT", desc: "Arduino, sensors, and code that touches the physical world.",
    category: "Robotics", color: "#ff6b6b", initials: "RB",
    members: ["u-imran", "u-alex"], mods: ["u-alex"], owner: "u-alex",
    visibility: "open", membership: "none", activity: "Growing", slowMode: 0,
    rules: ["Share wiring diagrams with schematics", "Safety first with mains voltage"],
    channels: [{ id: "cc14", name: "general", topic: "Builds" }], resources: [], events: [], pinned: [],
  },
];

const battles: Battle[] = [
  {
    id: "bt1", title: "Friday Graph Sprint", desc: "Three graph problems, forty-five minutes. Friendly scrimmage before the qualifier.",
    host: "u-sarah", topic: "Graphs", language: "Python", difficulty: "Medium", minutes: 45, maxPlayers: 8, questions: 3,
    startsAt: ahead(18), status: "soon", visibility: "open",
    players: [{ id: "u-sarah", ready: true }, { id: ME, ready: true }, { id: "u-imran", ready: false }],
    scoring: ["Correctness per test", "Test-case completion", "Completion time as tie-break"],
  },
  {
    id: "bt2", title: "Two Pointers Blitz", desc: "A twenty-minute warm-up. Beginner friendly, four short problems.",
    host: "u-alex", topic: "Arrays", language: "Any", difficulty: "Easy", minutes: 20, maxPlayers: 12, questions: 4,
    startsAt: ahead(95), status: "open", visibility: "open",
    players: [{ id: "u-alex", ready: true }, { id: "u-meera", ready: false }],
    scoring: ["Correctness", "Time as tie-break"],
  },
  {
    id: "bt3", title: "Debugging Duel", desc: "Invite-only 1v1. Two broken functions, thirty minutes, fewest runs wins.",
    host: "u-daniel", topic: "Debugging", language: "JavaScript", difficulty: "Hard", minutes: 30, maxPlayers: 2, questions: 2,
    startsAt: ahead(240), status: "open", visibility: "invite",
    players: [{ id: "u-daniel", ready: true }], scoring: ["Correctness", "Fewest runs"],
  },
  {
    id: "bt4", title: "DP Ladder · Week 4", desc: "Four dynamic-programming problems on a rising difficulty ladder.",
    host: "u-imran", topic: "Dynamic Programming", language: "Python", difficulty: "Medium", minutes: 40, maxPlayers: 6, questions: 4,
    startsAt: days(4), status: "done", visibility: "open",
    players: [{ id: "u-sarah", ready: true, score: 380, time: "31m 12s" }, { id: ME, ready: true, score: 365, time: "33m 40s" }, { id: "u-imran", ready: true, score: 340, time: "36m 05s" }],
    scoring: ["Correctness", "Time as tie-break"],
    results: [{ rank: 1, id: "u-sarah", score: 380, time: "31m 12s" }, { rank: 2, id: ME, score: 365, time: "33m 40s" }, { rank: 3, id: "u-imran", score: 340, time: "36m 05s" }],
  },
];

const notifs: Notif[] = [
  { id: "n1", kind: "mention", title: "Sarah K. mentioned you", body: "in Python Mastery — \"does the archive have a good problem for this?\"", at: mins(64), read: false, route: "/hub/chats/c-python" },
  { id: "n2", kind: "request", title: "New chat request", body: "Imran K. would like to start a private conversation.", at: hrs(4), read: false, route: "/hub/requests" },
  { id: "n3", kind: "battle", title: "Battle starting soon", body: "Friday Graph Sprint begins in 18 minutes.", at: mins(18), read: false, route: "/hub/battles/bt1" },
  { id: "n4", kind: "post", title: "Daniel O. replied", body: "\"What happens when the queue consumer goes down mid-spike?\"", at: hrs(6), read: false, route: "/hub/feed" },
  { id: "n5", kind: "community", title: "Competitive Programmers", body: "Saturday scrimmage · 15:00 — three problems, ninety minutes.", at: hrs(9), read: true, route: "/hub/communities/cm-comp" },
  { id: "n6", kind: "badge", title: "Badge earned", body: "Consistent Learner — a seven-day practice streak.", at: days(1), read: true, route: "/hub/profile/farid" },
];

const defaultPrefs: Prefs = {
  theme: "dark", accent: "blue", density: "comfortable", motion: "full",
  presence: "online", showPresence: true, readReceipts: true,
  whoCanRequest: "everyone", whoCanFollow: "everyone", profileVisibility: "everyone",
  showActivity: true, showProjects: true, discoverable: true,
  quietFrom: "22:00", quietTo: "07:00", dnd: false,
  notifInApp: true, notifEmail: false, notifBrowser: false,
};

const seed = (): State => ({
  me: ME, students, conversations,
  requests: [
    { id: "rq1", from: "u-imran", to: ME, note: "Hey Farid — can I ask about your prompt evaluation exercise?", at: hrs(4), status: "pending" },
    { id: "rq2", from: "u-meera", to: ME, note: "Would love your feedback on the responsive nav repo!", at: hrs(26), status: "pending" },
    { id: "rq3", from: ME, to: "u-alex", note: "Hi Alex — could you review my DSA revision plan?", at: hrs(50), status: "pending" },
  ],
  posts, communities, battles, notifs,
  following: ["u-sarah", "u-daniel", "u-aisha"],
  connections: ["u-sarah", "u-daniel"],
  blocked: [], muted: [], hidden: [],
  saved: [{ id: "sv1", kind: "post", refId: "p4", title: "Alex M. — three questions before greedy", at: hrs(19) }],
  reports: [], drafts: {}, prefs: defaultPrefs, onboarded: false,
  lastParentRoute: "/dashboard/user",
});

/* ═══════════════ STORE ═══════════════ */

const KEY = "cq-hub-app-v1";
export type Result = { ok: true; id?: string } | { ok: false; error: string };
const OK: Result = { ok: true };
const okWith = (id: string): Result => ({ ok: true, id });
const bad = (error: string): Result => ({ ok: false, error });

type Toast = { id: string; text: string; tone: "ok" | "err" | "info"; undo?: () => void };

type Ctx = {
  s: State;
  me: Student;
  student: (id: string) => Student;
  byUsername: (u: string) => Student | undefined;
  unreadChats: number;
  incoming: Request[]; outgoing: Request[]; unreadNotifs: number;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"], undo?: () => void) => void;
  dismissToast: (id: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  updateMe: (p: Partial<Student>) => void;
  finishOnboarding: (p: { name: string; bio: string; interests: string[]; avatar: string | null; communities: string[] }) => void;
  setParentRoute: (r: string) => void;
  /* chat */
  send: (cid: string, text: string, attachment?: Attachment, replyTo?: string) => Result;
  retry: (cid: string, mid: string) => void;
  editMsg: (cid: string, mid: string, text: string) => void;
  deleteMsg: (cid: string, mid: string) => void;
  forwardMsg: (mid: string, fromCid: string, toCid: string) => Result;
  react: (cid: string, mid: string, emoji: string) => void;
  pinMsg: (cid: string, mid: string) => void;
  readConv: (cid: string) => void;
  saveDraft: (cid: string, text: string) => void;
  toggleConvPin: (cid: string) => void;
  toggleConvMute: (cid: string) => void;
  leaveConv: (cid: string) => void;
  createGroup: (d: { name: string; topic: string; members: string[]; color: string; guidelines: string[] }) => Result;
  updateGroup: (cid: string, p: Partial<Conversation>) => void;
  regenInvite: (cid: string) => void;
  revokeInvite: (cid: string) => void;
  setTyping: (cid: string, on: boolean) => void;
  typing: string[];
  simulateReply: (cid: string) => void;
  /* requests */
  requestChat: (to: string, note: string) => Result;
  acceptRequest: (id: string) => Result;
  declineRequest: (id: string) => void;
  blockRequest: (id: string) => void;
  cancelRequest: (id: string) => void;
  canDM: (id: string) => boolean;
  convWith: (id: string) => Conversation | undefined;
  /* social */
  toggleFollow: (id: string) => void;
  toggleBlock: (id: string) => void;
  toggleMuteUser: (id: string) => void;
  /* posts */
  createPost: (p: Partial<Post> & { text: string }) => Result;
  editPost: (id: string, text: string) => void;
  deletePost: (id: string) => void;
  like: (id: string) => void;
  repost: (id: string) => void;
  comment: (id: string, text: string, parent?: string) => Result;
  likeComment: (pid: string, cid: string) => void;
  reportComment: (pid: string, cid: string) => void;
  hidePost: (id: string) => void;
  vote: (id: string, i: number) => void;
  toggleSave: (kind: SavedItem["kind"], refId: string, title: string) => void;
  isSaved: (refId: string) => boolean;
  /* communities */
  joinCommunity: (id: string) => Result;
  leaveCommunity: (id: string) => void;
  createCommunity: (d: { name: string; desc: string; category: string; visibility: Community["visibility"] }) => Result;
  pinPost: (cid: string, pid: string) => void;
  removePost: (cid: string, pid: string) => void;
  setSlowMode: (cid: string, secs: number) => void;
  approveMember: (cid: string, uid: string) => void;
  /* battles */
  createBattle: (b: Partial<Battle> & { title: string }) => Result;
  joinBattle: (id: string) => Result;
  leaveBattle: (id: string) => void;
  toggleReady: (id: string) => void;
  startBattle: (id: string) => Result;
  finishBattle: (id: string, score: number, time: string) => void;
  /* moderation */
  report: (kind: string, refId: string, reason: string) => Result;
  readNotif: (id: string) => void;
  readAllNotifs: () => void;
  pushNotif: (n: Omit<Notif, "id" | "at" | "read">) => void;
  validateUpload: (f: { name: string; size: number }) => Result;
  reset: () => void;
};

const HubCtx = createContext<Ctx | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<State>;
      const base = seed();
      return { ...base, ...p, prefs: { ...base.prefs, ...(p.prefs ?? {}) } };
    }
  } catch { /* fall through */ }
  return seed();
}

function mapComments(list: Comment[], id: string, fn: (c: Comment) => Comment): Comment[] {
  return list.map((c) => (c.id === id ? fn(c) : { ...c, replies: mapComments(c.replies, id, fn) }));
}

export function HubProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [typing, setTypingState] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ }
  }, [s]);

  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok", undo?: () => void) => {
    const id = uid("t");
    setToasts((ts) => [...ts.slice(-2), { id, text, tone, undo }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), undo ? 6500 : 3600);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const student = useCallback((id: string) => s.students.find((x) => x.id === id) ?? s.students[0], [s.students]);
  const byUsername = useCallback((u: string) => s.students.find((x) => x.username === u), [s.students]);
  const me = student(s.me);

  const patchConv = useCallback((cid: string, fn: (c: Conversation) => Conversation) =>
    setS((p) => ({ ...p, conversations: p.conversations.map((c) => (c.id === cid ? fn(c) : c)) })), []);
  const patchPost = useCallback((id: string, fn: (p: Post) => Post) =>
    setS((p) => ({ ...p, posts: p.posts.map((x) => (x.id === id ? fn(x) : x)) })), []);

  const pushNotif: Ctx["pushNotif"] = useCallback((n) =>
    setS((p) => ({ ...p, notifs: [{ ...n, id: uid("n"), at: Date.now(), read: false }, ...p.notifs] })), []);

  /* ── messaging with real optimistic delivery states ── */
  const send: Ctx["send"] = useCallback((cid, text, attachment, replyTo) => {
    const conv = s.conversations.find((c) => c.id === cid);
    if (!conv) return bad("Conversation not found.");
    if (!text.trim() && !attachment) return bad("Write a message or attach something.");
    if (text.length > 4000) return bad("Messages are limited to 4000 characters.");
    if (conv.peer && s.blocked.includes(conv.peer)) return bad("This conversation is blocked.");
    const id = uid("m");
    const msg: Message = { id, from: s.me, text: text.trim(), at: Date.now(), state: "sending", reactions: [], replyTo, attachment };
    patchConv(cid, (c) => ({ ...c, messages: [...c.messages, msg] }));
    setS((p) => ({ ...p, drafts: { ...p.drafts, [cid]: "" } }));
    const set = (state: MsgState) => patchConv(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, state } : m)) }));
    later(() => set("sent"), 260);
    later(() => set("delivered"), 900);
    if (s.prefs.readReceipts) later(() => set("read"), 2100);
    return OK;
  }, [s.conversations, s.blocked, s.me, s.prefs.readReceipts, patchConv, later]);

  const retry: Ctx["retry"] = useCallback((cid, mid) => {
    patchConv(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, state: "sending" } : m)) }));
    later(() => patchConv(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, state: "delivered" } : m)) })), 700);
  }, [patchConv, later]);

  const editMsg: Ctx["editMsg"] = useCallback((cid, mid, text) =>
    patchConv(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, text, edited: true } : m)) })), [patchConv]);

  const deleteMsg: Ctx["deleteMsg"] = useCallback((cid, mid) => {
    let removed: Message | undefined;
    setS((p) => ({
      ...p,
      conversations: p.conversations.map((c) => {
        if (c.id !== cid) return c;
        removed = c.messages.find((m) => m.id === mid);
        return { ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, deleted: true, text: "", attachment: undefined, reactions: [] } : m)) };
      }),
    }));
    toast("Message deleted", "ok", () => {
      if (removed) patchConv(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? removed! : m)) }));
    });
  }, [patchConv, toast]);

  const forwardMsg: Ctx["forwardMsg"] = useCallback((mid, fromCid, toCid) => {
    const src = s.conversations.find((c) => c.id === fromCid)?.messages.find((m) => m.id === mid);
    if (!src) return bad("Message not found.");
    return send(toCid, src.text, src.attachment);
  }, [s.conversations, send]);

  const react: Ctx["react"] = useCallback((cid, mid, emoji) =>
    patchConv(cid, (c) => ({
      ...c,
      messages: c.messages.map((m) => {
        if (m.id !== mid) return m;
        const found = m.reactions.find((r) => r.emoji === emoji);
        const reactions = found
          ? m.reactions.map((r) => r.emoji === emoji ? { ...r, by: r.by.includes(s.me) ? r.by.filter((x) => x !== s.me) : [...r.by, s.me] } : r).filter((r) => r.by.length)
          : [...m.reactions, { emoji, by: [s.me] }];
        return { ...m, reactions };
      }),
    })), [patchConv, s.me]);

  const pinMsg: Ctx["pinMsg"] = useCallback((cid, mid) =>
    patchConv(cid, (c) => ({ ...c, pinnedIds: c.pinnedIds.includes(mid) ? c.pinnedIds.filter((x) => x !== mid) : [...c.pinnedIds, mid] })), [patchConv]);

  const readConv: Ctx["readConv"] = useCallback((cid) => patchConv(cid, (c) => ({ ...c, unread: 0 })), [patchConv]);
  const saveDraft: Ctx["saveDraft"] = useCallback((cid, text) => setS((p) => ({ ...p, drafts: { ...p.drafts, [cid]: text } })), []);
  const toggleConvPin: Ctx["toggleConvPin"] = useCallback((cid) => patchConv(cid, (c) => ({ ...c, pinned: !c.pinned })), [patchConv]);
  const toggleConvMute: Ctx["toggleConvMute"] = useCallback((cid) => patchConv(cid, (c) => ({ ...c, muted: !c.muted })), [patchConv]);

  const leaveConv: Ctx["leaveConv"] = useCallback((cid) => {
    const conv = s.conversations.find((c) => c.id === cid);
    setS((p) => ({ ...p, conversations: p.conversations.filter((c) => c.id !== cid) }));
    toast(`Left ${conv?.name ?? "conversation"}`, "ok", () => {
      if (conv) setS((p) => ({ ...p, conversations: [conv, ...p.conversations] }));
    });
  }, [s.conversations, toast]);

  const createGroup: Ctx["createGroup"] = useCallback((d) => {
    if (!d.name.trim()) return bad("Give the group a name.");
    if (!d.members.length) return bad("Invite at least one student.");
    const id = uid("c");
    const conv: Conversation = {
      id, kind: "group", name: d.name.trim(), topic: d.topic, color: d.color,
      initials: d.name.trim().slice(0, 2).toUpperCase(), members: [s.me, ...d.members],
      owner: s.me, admins: [], pinned: false, muted: false, unread: 0, createdAt: Date.now(),
      pinnedIds: [], guidelines: d.guidelines.filter(Boolean),
      channels: [{ id: uid("ch"), name: "general", topic: "Anything goes" }],
      invite: { code: `CQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, expires: ahead(60 * 24 * 7), revoked: false },
      messages: [{ id: uid("m"), from: s.me, text: `Created the group. ${d.topic || "Say hello!"}`, at: Date.now(), state: "read", reactions: [] }],
    };
    setS((p) => ({ ...p, conversations: [conv, ...p.conversations] }));
    pushNotif({ kind: "message", title: "Group created", body: `${conv.name} is ready — you are the owner.`, route: `/hub/chats/${id}` });
    return okWith(id);
  }, [s.me, pushNotif]);

  const updateGroup: Ctx["updateGroup"] = useCallback((cid, p) => patchConv(cid, (c) => ({ ...c, ...p })), [patchConv]);
  const regenInvite: Ctx["regenInvite"] = useCallback((cid) =>
    patchConv(cid, (c) => ({ ...c, invite: { code: `CQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, expires: ahead(60 * 24 * 7), revoked: false } })), [patchConv]);
  const revokeInvite: Ctx["revokeInvite"] = useCallback((cid) =>
    patchConv(cid, (c) => ({ ...c, invite: c.invite ? { ...c.invite, revoked: true } : undefined })), [patchConv]);
  const setTyping: Ctx["setTyping"] = useCallback((cid, on) =>
    setTypingState((t) => (on ? [...new Set([...t, cid])] : t.filter((x) => x !== cid))), []);

  const simulateReply: Ctx["simulateReply"] = useCallback((cid) => {
    const conv = s.conversations.find((c) => c.id === cid);
    if (!conv) return;
    const other = conv.members.find((m) => m !== s.me) ?? "u-sarah";
    setTypingState((t) => [...new Set([...t, cid])]);
    later(() => {
      setTypingState((t) => t.filter((x) => x !== cid));
      const replies = [
        "Good point — let me try that and report back.",
        "That matches what I got. Nice.",
        "Can you share the code message for that?",
        "Ah, I had the comparison backwards. Fixed!",
      ];
      patchConv(cid, (c) => ({
        ...c,
        messages: [...c.messages, { id: uid("m"), from: other, text: replies[Math.floor(Math.random() * replies.length)], at: Date.now(), state: "delivered", reactions: [] }],
      }));
    }, 2200);
  }, [s.conversations, s.me, patchConv, later]);

  /* ── requests ── */
  const convWith: Ctx["convWith"] = useCallback((id) => s.conversations.find((c) => c.kind === "dm" && c.peer === id), [s.conversations]);
  const canDM: Ctx["canDM"] = useCallback((id) => !s.blocked.includes(id) && Boolean(convWith(id)), [s.blocked, convWith]);

  const requestChat: Ctx["requestChat"] = useCallback((to, note) => {
    if (to === s.me) return bad("You cannot message yourself.");
    if (s.blocked.includes(to)) return bad("This student is blocked. Unblock them first.");
    if (!note.trim()) return bad("Add a short introduction.");
    if (s.prefs.whoCanRequest === "nobody") return bad("Your privacy settings block new chat requests.");
    if (convWith(to)) return bad("You already have an active conversation.");
    if (s.requests.some((r) => r.from === s.me && r.to === to && r.status === "pending")) return bad("You already have a pending request with this student.");
    if (s.requests.filter((r) => r.from === s.me && r.status === "pending").length >= 5) return bad("Request limit reached — wait for a response first.");
    setS((p) => ({ ...p, requests: [{ id: uid("rq"), from: s.me, to, note: note.trim(), at: Date.now(), status: "pending" }, ...p.requests] }));
    toast("Request sent — waiting for acceptance");
    return OK;
  }, [s.me, s.blocked, s.prefs.whoCanRequest, s.requests, convWith, toast]);

  const acceptRequest: Ctx["acceptRequest"] = useCallback((id) => {
    const rq = s.requests.find((r) => r.id === id);
    if (!rq || rq.to !== s.me || rq.status !== "pending") return bad("This request is no longer pending.");
    const peer = student(rq.from);
    const cid = uid("c");
    const conv: Conversation = {
      id: cid, kind: "dm", name: peer.name, topic: "", color: peer.color, initials: peer.initials,
      members: [s.me, peer.id], peer: peer.id, admins: [], pinned: false, muted: false, unread: 0,
      createdAt: Date.now(), pinnedIds: [],
      messages: [{ id: uid("m"), from: peer.id, text: rq.note, at: rq.at, state: "delivered", reactions: [] }],
    };
    setS((p) => ({
      ...p,
      requests: p.requests.map((r) => (r.id === id ? { ...r, status: "accepted" } : r)),
      conversations: [conv, ...p.conversations],
      connections: [...new Set([...p.connections, peer.id])],
    }));
    pushNotif({ kind: "request", title: "Chat request accepted", body: `You can now message ${peer.name} privately.`, route: `/hub/messages/${cid}` });
    return okWith(cid);
  }, [s.requests, s.me, student, pushNotif]);

  const declineRequest: Ctx["declineRequest"] = useCallback((id) => {
    setS((p) => ({ ...p, requests: p.requests.map((r) => (r.id === id ? { ...r, status: "declined" } : r)) }));
    toast("Request declined", "ok", () => setS((p) => ({ ...p, requests: p.requests.map((r) => (r.id === id ? { ...r, status: "pending" } : r)) })));
  }, [toast]);

  const blockRequest: Ctx["blockRequest"] = useCallback((id) => {
    const rq = s.requests.find((r) => r.id === id);
    if (!rq) return;
    setS((p) => ({
      ...p,
      requests: p.requests.map((r) => (r.id === id ? { ...r, status: "blocked" } : r)),
      blocked: [...new Set([...p.blocked, rq.from])],
    }));
    toast("Student blocked — they cannot send another request");
  }, [s.requests, toast]);

  const cancelRequest: Ctx["cancelRequest"] = useCallback((id) =>
    setS((p) => ({ ...p, requests: p.requests.filter((r) => r.id !== id) })), []);

  /* ── social ── */
  const toggleFollow: Ctx["toggleFollow"] = useCallback((id) =>
    setS((p) => ({ ...p, following: p.following.includes(id) ? p.following.filter((x) => x !== id) : [...p.following, id] })), []);
  const toggleBlock: Ctx["toggleBlock"] = useCallback((id) =>
    setS((p) => ({ ...p, blocked: p.blocked.includes(id) ? p.blocked.filter((x) => x !== id) : [...p.blocked, id] })), []);
  const toggleMuteUser: Ctx["toggleMuteUser"] = useCallback((id) =>
    setS((p) => ({ ...p, muted: p.muted.includes(id) ? p.muted.filter((x) => x !== id) : [...p.muted, id] })), []);

  /* ── posts ── */
  const createPost: Ctx["createPost"] = useCallback((input) => {
    if (!input.text.trim()) return bad("Write something before publishing.");
    if (input.text.length > 2000) return bad("Posts are limited to 2000 characters.");
    const post: Post = {
      id: uid("p"), author: s.me, text: input.text.trim(), at: Date.now(),
      topic: input.topic ?? "General", community: input.community, visibility: input.visibility ?? "public",
      images: input.images, code: input.code, link: input.link, poll: input.poll,
      likes: [], reposts: [], comments: [],
    };
    setS((p) => ({ ...p, posts: [post, ...p.posts] }));
    toast("Post published");
    return okWith(post.id);
  }, [s.me, toast]);

  const editPost: Ctx["editPost"] = useCallback((id, text) => patchPost(id, (p) => ({ ...p, text, edited: true })), [patchPost]);
  const deletePost: Ctx["deletePost"] = useCallback((id) => {
    const gone = s.posts.find((p) => p.id === id);
    setS((p) => ({ ...p, posts: p.posts.filter((x) => x.id !== id) }));
    toast("Post deleted", "ok", () => { if (gone) setS((p) => ({ ...p, posts: [gone, ...p.posts] })); });
  }, [s.posts, toast]);

  const like: Ctx["like"] = useCallback((id) => patchPost(id, (p) => ({ ...p, likes: p.likes.includes(s.me) ? p.likes.filter((x) => x !== s.me) : [...p.likes, s.me] })), [patchPost, s.me]);
  const repost: Ctx["repost"] = useCallback((id) => patchPost(id, (p) => ({ ...p, reposts: p.reposts.includes(s.me) ? p.reposts.filter((x) => x !== s.me) : [...p.reposts, s.me] })), [patchPost, s.me]);

  const comment: Ctx["comment"] = useCallback((id, text, parent) => {
    if (!text.trim()) return bad("Write a comment first.");
    const c: Comment = { id: uid("k"), author: s.me, text: text.trim(), at: Date.now(), likes: [], replies: [] };
    patchPost(id, (p) => ({ ...p, comments: parent ? mapComments(p.comments, parent, (x) => ({ ...x, replies: [...x.replies, c] })) : [...p.comments, c] }));
    return OK;
  }, [s.me, patchPost]);

  const likeComment: Ctx["likeComment"] = useCallback((pid, cid) =>
    patchPost(pid, (p) => ({ ...p, comments: mapComments(p.comments, cid, (c) => ({ ...c, likes: c.likes.includes(s.me) ? c.likes.filter((x) => x !== s.me) : [...c.likes, s.me] })) })), [patchPost, s.me]);
  const reportComment: Ctx["reportComment"] = useCallback((pid, cid) => {
    patchPost(pid, (p) => ({ ...p, comments: mapComments(p.comments, cid, (c) => ({ ...c, reported: true })) }));
    toast("Comment reported to moderators");
  }, [patchPost, toast]);
  const hidePost: Ctx["hidePost"] = useCallback((id) => {
    setS((p) => ({ ...p, hidden: [...new Set([...p.hidden, id])] }));
    toast("Post hidden", "ok", () => setS((p) => ({ ...p, hidden: p.hidden.filter((x) => x !== id) })));
  }, [toast]);
  const vote: Ctx["vote"] = useCallback((id, i) => patchPost(id, (p) => p.poll ? ({
    ...p,
    poll: { ...p.poll, options: p.poll.options.map((o, k) => {
      const had = o.votes.includes(s.me);
      const v = had ? o.votes.filter((x) => x !== s.me) : o.votes;
      return k === i && !had ? { ...o, votes: [...v, s.me] } : { ...o, votes: v };
    }) },
  }) : p), [patchPost, s.me]);

  const isSaved: Ctx["isSaved"] = useCallback((refId) => s.saved.some((x) => x.refId === refId), [s.saved]);
  const toggleSave: Ctx["toggleSave"] = useCallback((kind, refId, title) => {
    setS((p) => p.saved.some((x) => x.refId === refId)
      ? { ...p, saved: p.saved.filter((x) => x.refId !== refId) }
      : { ...p, saved: [{ id: uid("sv"), kind, refId, title, at: Date.now() }, ...p.saved] });
  }, []);

  /* ── communities ─ */
  const joinCommunity: Ctx["joinCommunity"] = useCallback((id) => {
    const cm = s.communities.find((c) => c.id === id);
    if (!cm) return bad("Community not found.");
    if (cm.membership === "banned") return bad("You are banned from this community.");
    if (cm.membership === "member") return bad("You are already a member.");
    if (cm.visibility === "invite") return bad("This community is invite-only.");
    if (cm.visibility === "request") {
      setS((p) => ({ ...p, communities: p.communities.map((c) => (c.id === id ? { ...c, membership: "pending" } : c)) }));
      toast("Request sent to moderators");
      return OK;
    }
    setS((p) => ({ ...p, communities: p.communities.map((c) => (c.id === id ? { ...c, membership: "member", members: [...c.members, p.me] } : c)) }));
    toast(`Joined ${cm.name}`);
    return OK;
  }, [s.communities, toast]);

  const leaveCommunity: Ctx["leaveCommunity"] = useCallback((id) => {
    setS((p) => ({ ...p, communities: p.communities.map((c) => (c.id === id ? { ...c, membership: "none", members: c.members.filter((m) => m !== p.me) } : c)) }));
    toast("Left community");
  }, [toast]);

  const createCommunity: Ctx["createCommunity"] = useCallback((d) => {
    if (!d.name.trim()) return bad("Give the community a name.");
    const cm: Community = {
      id: uid("cm"), name: d.name.trim(), desc: d.desc, category: d.category, color: "#4d9cff",
      initials: d.name.trim().slice(0, 2).toUpperCase(), members: [s.me], mods: [s.me], owner: s.me,
      visibility: d.visibility, membership: "member", activity: "Growing", slowMode: 0,
      rules: ["Be constructive", "No live-round spoilers"],
      channels: [{ id: uid("ch"), name: "general", topic: "Say hello" }],
      resources: [], events: [], pinned: [],
    };
    setS((p) => ({ ...p, communities: [cm, ...p.communities] }));
    toast("Community created");
    return okWith(cm.id);
  }, [s.me, toast]);

  const pinPost: Ctx["pinPost"] = useCallback((cid, pid) =>
    setS((p) => ({ ...p, communities: p.communities.map((c) => c.id === cid ? { ...c, pinned: c.pinned.includes(pid) ? c.pinned.filter((x) => x !== pid) : [...c.pinned, pid] } : c) })), []);
  const removePost: Ctx["removePost"] = useCallback((cid, pid) => {
    setS((p) => ({ ...p, posts: p.posts.filter((x) => x.id !== pid), communities: p.communities.map((c) => c.id === cid ? { ...c, pinned: c.pinned.filter((x) => x !== pid) } : c) }));
    toast("Post removed by moderator");
  }, [toast]);
  const setSlowMode: Ctx["setSlowMode"] = useCallback((cid, secs) =>
    setS((p) => ({ ...p, communities: p.communities.map((c) => (c.id === cid ? { ...c, slowMode: secs } : c)) })), []);
  const approveMember: Ctx["approveMember"] = useCallback((cid, userId) => {
    setS((p) => ({ ...p, communities: p.communities.map((c) => c.id === cid ? { ...c, members: [...new Set([...c.members, userId])] } : c) }));
    toast("Member approved");
  }, [toast]);

  /* ── battles ── */
  const createBattle: Ctx["createBattle"] = useCallback((b) => {
    if (!b.title?.trim()) return bad("Give the battle a title.");
    const battle: Battle = {
      id: uid("bt"), title: b.title.trim(), desc: b.desc ?? "", host: s.me, topic: b.topic ?? "Mixed",
      language: b.language ?? "Python", difficulty: b.difficulty ?? "Medium", minutes: b.minutes ?? 30,
      maxPlayers: b.maxPlayers ?? 8, questions: b.questions ?? 3, startsAt: b.startsAt ?? ahead(30),
      status: "open", visibility: b.visibility ?? "open",
      players: [{ id: s.me, ready: true }],
      scoring: b.scoring ?? ["Correctness per test", "Completion time as tie-break"],
    };
    setS((p) => ({ ...p, battles: [battle, ...p.battles] }));
    toast("Battle created");
    return okWith(battle.id);
  }, [s.me, toast]);

  const joinBattle: Ctx["joinBattle"] = useCallback((id) => {
    const b = s.battles.find((x) => x.id === id);
    if (!b) return bad("Battle not found.");
    if (b.status === "done" || b.status === "cancelled" || b.status === "live") return bad("This battle is not open for joining.");
    if (b.players.some((p) => p.id === s.me)) return bad("You already joined this battle.");
    if (b.players.length >= b.maxPlayers) return bad("This battle is full.");
    if (b.visibility === "invite") return bad("Invite-only — ask the host for an invitation.");
    setS((p) => ({ ...p, battles: p.battles.map((x) => x.id === id ? { ...x, players: [...x.players, { id: p.me, ready: false }] } : x) }));
    toast("Joined the battle");
    return OK;
  }, [s.battles, s.me, toast]);

  const leaveBattle: Ctx["leaveBattle"] = useCallback((id) =>
    setS((p) => ({ ...p, battles: p.battles.map((b) => b.id === id ? { ...b, players: b.players.filter((x) => x.id !== p.me) } : b) })), []);
  const toggleReady: Ctx["toggleReady"] = useCallback((id) =>
    setS((p) => ({ ...p, battles: p.battles.map((b) => b.id === id ? { ...b, players: b.players.map((x) => x.id === p.me ? { ...x, ready: !x.ready } : x) } : b) })), []);
  const startBattle: Ctx["startBattle"] = useCallback((id) => {
    const b = s.battles.find((x) => x.id === id);
    if (!b) return bad("Battle not found.");
    if (b.host !== s.me) return bad("Only the host can start this battle.");
    setS((p) => ({ ...p, battles: p.battles.map((x) => x.id === id ? { ...x, status: "live" } : x) }));
    return OK;
  }, [s.battles, s.me]);

  const finishBattle: Ctx["finishBattle"] = useCallback((id, score, time) => {
    setS((p) => ({
      ...p,
      battles: p.battles.map((b) => {
        if (b.id !== id) return b;
        const players = b.players.map((x) => x.id === p.me ? { ...x, score, time } : { ...x, score: x.score ?? Math.round(score * (0.72 + Math.random() * 0.4)), time: x.time ?? `${b.minutes - 4}m 00s` });
        const ranked = [...players].sort((a, c) => (c.score ?? 0) - (a.score ?? 0)).map((x, i) => ({ rank: i + 1, id: x.id, score: x.score ?? 0, time: x.time ?? "—" }));
        return { ...b, status: "done", players, results: ranked };
      }),
    }));
    pushNotif({ kind: "battle", title: "Battle results ready", body: "Your arena result has been recorded.", route: `/hub/battles/${id}` });
  }, [pushNotif]);

  /* ── moderation, prefs, profile ── */
  const report: Ctx["report"] = useCallback((kind, refId, reason) => {
    if (!reason.trim()) return bad("Add a short reason.");
    setS((p) => ({ ...p, reports: [{ id: uid("rp"), kind, refId, reason: reason.trim(), at: Date.now() }, ...p.reports] }));
    toast("Report submitted. Thank you for keeping the Hub safe.");
    return OK;
  }, [toast]);

  const readNotif: Ctx["readNotif"] = useCallback((id) =>
    setS((p) => ({ ...p, notifs: p.notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) })), []);
  const readAllNotifs: Ctx["readAllNotifs"] = useCallback(() =>
    setS((p) => ({ ...p, notifs: p.notifs.map((n) => ({ ...n, read: true })) })), []);

  const setPrefs: Ctx["setPrefs"] = useCallback((p) => setS((prev) => ({ ...prev, prefs: { ...prev.prefs, ...p } })), []);
  const updateMe: Ctx["updateMe"] = useCallback((p) =>
    setS((prev) => ({ ...prev, students: prev.students.map((x) => (x.id === prev.me ? { ...x, ...p } : x)) })), []);

  const finishOnboarding: Ctx["finishOnboarding"] = useCallback((d) => {
    setS((p) => ({
      ...p,
      onboarded: true,
      students: p.students.map((x) => x.id === p.me ? { ...x, name: d.name || x.name, bio: d.bio, interests: d.interests, avatar: d.avatar ?? x.avatar } : x),
      communities: p.communities.map((c) => d.communities.includes(c.id) && c.visibility === "open"
        ? { ...c, membership: "member", members: [...new Set([...c.members, p.me])] } : c),
    }));
    toast("Welcome to the Hub 🎉");
  }, [toast]);

  const setParentRoute: Ctx["setParentRoute"] = useCallback((r) => setS((p) => ({ ...p, lastParentRoute: r })), []);

  const validateUpload: Ctx["validateUpload"] = useCallback((f) => {
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["png", "jpg", "jpeg", "webp", "gif", "pdf", "zip", "py", "js", "ts", "jsx", "tsx", "md", "txt"].includes(ext)) return bad(`.${ext || "?"} files are not permitted.`);
    if (f.size > 20 * 1_000_000) return bad("Files are limited to 20 MB.");
    return OK;
  }, []);

  const reset = useCallback(() => { setS(seed()); toast("Hub demo data restored"); }, [toast]);

  const value = useMemo<Ctx>(() => ({
    s, me, student, byUsername,
    unreadChats: s.conversations.reduce((a, c) => a + c.unread, 0),
    incoming: s.requests.filter((r) => r.to === s.me && r.status === "pending"),
    outgoing: s.requests.filter((r) => r.from === s.me && r.status === "pending"),
    unreadNotifs: s.notifs.filter((n) => !n.read).length,
    toasts, toast, dismissToast, setPrefs, updateMe, finishOnboarding, setParentRoute,
    send, retry, editMsg, deleteMsg, forwardMsg, react, pinMsg, readConv, saveDraft,
    toggleConvPin, toggleConvMute, leaveConv, createGroup, updateGroup, regenInvite, revokeInvite,
    setTyping, typing, simulateReply,
    requestChat, acceptRequest, declineRequest, blockRequest, cancelRequest, canDM, convWith,
    toggleFollow, toggleBlock, toggleMuteUser,
    createPost, editPost, deletePost, like, repost, comment, likeComment, reportComment, hidePost, vote, toggleSave, isSaved,
    joinCommunity, leaveCommunity, createCommunity, pinPost, removePost, setSlowMode, approveMember,
    createBattle, joinBattle, leaveBattle, toggleReady, startBattle, finishBattle,
    report, readNotif, readAllNotifs, pushNotif, validateUpload, reset,
  }), [
    s, me, student, byUsername, toasts, toast, dismissToast, setPrefs, updateMe, finishOnboarding, setParentRoute,
    send, retry, editMsg, deleteMsg, forwardMsg, react, pinMsg, readConv, saveDraft, toggleConvPin, toggleConvMute,
    leaveConv, createGroup, updateGroup, regenInvite, revokeInvite, setTyping, typing, simulateReply,
    requestChat, acceptRequest, declineRequest, blockRequest, cancelRequest, canDM, convWith,
    toggleFollow, toggleBlock, toggleMuteUser, createPost, editPost, deletePost, like, repost, comment,
    likeComment, reportComment, hidePost, vote, toggleSave, isSaved, joinCommunity, leaveCommunity,
    createCommunity, pinPost, removePost, setSlowMode, approveMember, createBattle, joinBattle, leaveBattle,
    toggleReady, startBattle, finishBattle, report, readNotif, readAllNotifs, pushNotif, validateUpload, reset,
  ]);

  return <HubCtx.Provider value={value}>{children}</HubCtx.Provider>;
}

export function useHub() {
  const c = useContext(HubCtx);
  if (!c) throw new Error("useHub must be used inside HubProvider");
  return c;
}

/* ═══════════════ helpers ═══════════════ */

export function timeAgo(t: number) {
  const d = Date.now() - t;
  if (d < 60_000) return "now";
  if (d < 3_600_000) return `${Math.floor(d / 60_000)}m`;
  if (d < 86_400_000) return `${Math.floor(d / 3_600_000)}h`;
  if (d < 604_800_000) return `${Math.floor(d / 86_400_000)}d`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
export function clock(t: number) {
  return new Date(t).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}
export function dayLabel(t: number) {
  const d = new Date(t); const today = new Date();
  const yest = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
}
export function fullDate(t: number) {
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}
