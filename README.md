# CodeQuest frontend

Use **Get started** to enter the student dashboard. **Sign in** offers direct preview links for students, developers, organizers, patrons, judges and administrators. Use sample data only.

## Quick preview

Extract the ZIP. Open dist/index.html with the adjacent images and WebP files intact. For consistent browser storage and module behavior serve dist from a local HTTP server, for example with `python3 -m http.server 8080 --directory dist`. Visit http://localhost:8080/.

## Development

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npx tsc --noEmit` for type checking and `npm run build` to regenerate dist. The app uses React, TypeScript, Tailwind, Vite, CodeMirror and hash routes.

## Preview walkthrough

- On the student dashboard, select Solve under Question of the day, or use Ctrl+K or Cmd+K to find a question, competition, course or announcement. Open #/dashboard/user/daily-practice for the archive or #/dashboard/user/practice for the code lab.
- In #/dashboard/developer/competitions create a draft using the Algorithms template, publish it, then check #/dashboard/user/competitions. Waiting rooms and attempts use the local browser clock.
- Post an announcement in #/dashboard/developer/announcements then open #/dashboard/user/announcements.
- Open #/dashboard/user/submissions to submit a project, then #/dashboard/patron/reviews or #/dashboard/judge/reviews to review it. The judge score is a single-entry local demonstration.
- Open #/hub/feed for the standalone social experience. Look in #/dashboard/admin/reports for Hub reports.
- Change the dashboard accent under Settings, Appearance and Theme, then save.

## Scope

This is an interactive frontend with sample students, schools, standings, dates and activity. Local storage is scoped to the browser and origin. Clear site data to reset. No real account access, email, server storage, multi-user chat, AI inference, proctoring or authoritative judging is provided. Role links are for design review. The tutor uses prepared lessons. Python supports a simulated subset. React sandbox dependencies may require internet access. Use only trusted practice code. Before real student use, connect authenticated services and an isolated code runner.

The landing page uses a canvas globe and two repeating sky layers. The sun or moon next to Sign in switches between a star field and a blue sky with clouds. That choice is shared with the dashboard and saved in this browser. Scroll to see the globe and sky move at different speeds, the challenge cards stack and the timeline fill. The round pause button freezes the effects. The page respects the system reduced-motion setting. The Inter font license is in public.

## About and landing page

Open #/about and drag horizontally to rotate the archive, use the rotation controls, or choose Grid. Select any card to open the story viewer. Left and right arrow keys change stories and Escape closes the viewer. The sixteen generated illustrations in public/images/archive are fictional school scenes, paired with five original gallery assets. Replace the numbered WebP files with approved school photographs when available. Story captions live in src/pages/Archive.tsx.

Scroll below the landing hero to see the layered challenge cards, rankings, timeline, expanding page previews and closing panel. The pause control and system reduced-motion preference disable the scroll effects.
