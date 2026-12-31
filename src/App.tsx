import { useEffect, useLayoutEffect } from "react";
import { cn } from "./utils/cn";
import { ThemeProvider, useTheme } from "./lib/theme";
import { parseRoute, useRoute } from "./lib/router";
import { prefersReducedMotion } from "./lib/grid";
import OctagonCanvas from "./components/OctagonCanvas";
import Splash from "./components/Splash";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Timeline from "./pages/Timeline";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Gallery from "./pages/Gallery";
import Privacy from "./pages/Privacy";
import ForgotPassword from "./pages/ForgotPassword";
import Login from "./pages/Login";
import Staff from "./pages/Staff";
import UserDashboard from "./pages/dashboard/UserDashboard";

import { isDashboardPath } from "./lib/dashboards";
import HubApp from "./hub/HubApp";

function Shell() {
  const { theme } = useTheme();
  const route = useRoute();
  const { path } = parseRoute(route);
  const isDash = isDashboardPath(path);
  /* The Hub is a dedicated environment — it renders without the dashboard
     shell so only one navigation sidebar is ever visible. */
  /* The Student Hub is an independent application on its own route group.
     It renders with none of the CodeQuest dashboard chrome. */
  const isHub = path === "/hub" || path.startsWith("/hub/");
  const isLegacyHub = path.startsWith("/dashboard/user/hub");

  useEffect(() => {
    if (isLegacyHub) {
      const rest = path.replace(/^\/dashboard\/user\/hub\/?/, "");
      window.location.hash = rest ? `/hub/${rest}` : "/hub/feed";
    }
  }, [isLegacyHub, path]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);



  let page;
  if (isHub) page = <HubApp />;
  else if (path === "/dashboard" || path.startsWith("/dashboard/user")) {
    page = <UserDashboard />;
  } else if (isDash) { page=<Staff/> } else {
    switch (path) {
      case "/timeline":
        page = <Timeline />;
        break;
      case "/about":
        page = <About />;
        break;
      case "/contact":
        page = <Contact />;
        break;
      case "/gallery":
        page = <Gallery />;
        break;
      case "/privacy":
        page = <Privacy />;
        break;
      case "/forgot-password":
      case "/forgot":
        page = <ForgotPassword />;
        break;
      case "/login":
      case "/sign-in":
        page = <Login />;
        break;
      default:
        page = <Home />;
    }
  }

  return (
    <>
    <Splash path={path} />
    {isHub ? page : <div className="relative min-h-screen bg-[var(--bg)]">
      {/* The environmental grid dims further inside the dashboard so it
          never competes with information density. */}
      <div className={cn("contents", isDash && "[&>canvas]:opacity-[0.62]")}>
        {!isDash && path!=="/" && path!=="/about" && <OctagonCanvas theme={theme} active />}
      </div>
      {!isDash && <Navbar />}
      {(
        <main
          key={isDash ? "inside" : path}
          className={cn("relative z-10", !prefersReducedMotion() && !isDash && path !== "/" && "page-in")}
        >
          {page}
        </main>
      )}
      {!isDash &&
        !["/login", "/sign-in", "/forgot-password", "/forgot"].includes(path) && <Footer />}
      
    </div>}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}
