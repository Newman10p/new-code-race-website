import Ranking from "./Ranking"
import { useEffect } from "react";
import { navigate, parseRoute, useRoute } from "../../lib/router";
import { setGridEnergy } from "../../lib/grid";
import DashboardShell from "../../components/dashboard/DashboardShell";
import { PracticeProvider } from "../../lib/practiceStore";
import { CommunicationsProvider } from "../../lib/communicationsStore";
import { CompetitionProvider } from "../../lib/competitionStore";
import { SubmissionProvider } from "../../lib/submissionStore";
import { AcademyProvider } from "../../lib/academyStore";
import LearningPathTab from "./tabs/LearningPathTab";
import { getQuestion } from "../../lib/practiceStore";
import QuestionWorkspace from "./tabs/practice/QuestionWorkspace";
import OverviewTab, { Achievements } from "./tabs/OverviewTab";
import CoursesTab from "./tabs/CoursesTab";
import DailyPracticeTab from "./tabs/DailyPracticeTab";
import PracticeTab from "./tabs/PracticeTab";
import AiTutorTab from "./tabs/AiTutorTab";
import CompetitionsTab from "./tabs/CompetitionsTab";
import SubmissionsTab from "./tabs/SubmissionsTab";
import AnnouncementsTab from "./tabs/AnnouncementsTab";
import ProfileTab from "./tabs/ProfileTab";
import SettingsTab from "./tabs/SettingsTab";

/** "/dashboard/user[/tab[/param]]" -> { tab, param } */
function parseDashboardRoute(path: string): { tab: string; param: string | null } {
  const rest = path.replace(/^\/dashboard\/(?:user\/?)?/, "").replace(/\/+$/, "");
  if (!rest) return { tab: "overview", param: null };
  const [tab, param] = rest.split("/");
  return { tab: tab || "overview", param: param ?? null };
}

export default function UserDashboard() {
  const route = useRoute();
  const { path } = parseRoute(route);
  const { tab: activeTab, param } = parseDashboardRoute(path === "/dashboard" ? "/dashboard/user" : path);

  // The environmental grid stays quiet inside the product.
  useEffect(() => {
    setGridEnergy(0.06);
    return () => setGridEnergy(0.14);
  }, []);

  // The hash is the source of truth, including browser back and forward.
  const handleTabChange = (id: string) => {
    if (id === "hub") return navigate("/hub/feed");
    navigate(id === "overview" ? "/dashboard/user" : `/dashboard/user/${id}`);
  };
  const openQuestion = (id: string) => handleTabChange("daily-practice/" + id);
  const closeQuestion = () => handleTabChange("daily-practice");
  const question = activeTab === "daily-practice" && param ? getQuestion(param) : undefined;

  // App handles redirects from old Hub links after rendering.
  if (activeTab === "hub") return null;

  return (
    <PracticeProvider>
      <CommunicationsProvider>
        <CompetitionProvider>
        <SubmissionProvider>
          {/* Dedicated full-screen workspace: its own route, so the browser
              back button returns to the archive. */}
          {question ? (
            <QuestionWorkspace key={question.id} question={question} onBack={closeQuestion} />
          ) : (
            <AcademyProvider>
            <DashboardShell activeTab={activeTab} onTabChange={handleTabChange}>
              <div
                key={activeTab}
                className={
                  ["hub", "practice", "competitions", "courses", "continue", "daily-practice"].includes(activeTab)
                    ? ""
                    : "page-in"
                }
              >
            {activeTab === "achievements" ? <Achievements/> : activeTab === "leaderboard" ? <Ranking/> : activeTab === "courses" ? (
              <CoursesTab key={param} param={param} onNavigate={handleTabChange} />
            ) : activeTab === "continue" ? (
              <CoursesTab param="continue" onNavigate={handleTabChange} />
            ) : activeTab === "path" ? (
              <LearningPathTab onOpenCourse={(id) => navigate(`/dashboard/user/courses/${id}`)} />
            ) : activeTab === "daily-practice" ? (
              <DailyPracticeTab onOpenQuestion={openQuestion} onNavigate={handleTabChange} />
            ) : activeTab === "practice" ? (
              <PracticeTab onNavigate={handleTabChange} />
            ) : activeTab === "ai-tutor" ? (
              <AiTutorTab onNavigate={handleTabChange} />
            ) : activeTab === "competitions" ? (
              <CompetitionsTab key={param} selected={param} onNavigate={handleTabChange} />
            ) : activeTab === "submissions" ? (
              <SubmissionsTab />
            ) : activeTab === "announcements" ? (
              <AnnouncementsTab key={param} selectedId={param} onNavigate={handleTabChange} />
            ) : activeTab === "profile" ? (
              <ProfileTab />
            ) : activeTab === "settings" ? (
              <SettingsTab />
            ) : (
              <OverviewTab onNavigate={handleTabChange} onOpenQuestion={openQuestion} />
            )}
              </div>
            </DashboardShell>
            </AcademyProvider>
          )}
        </SubmissionProvider>
        </CompetitionProvider>
      </CommunicationsProvider>
    </PracticeProvider>
  );
}
