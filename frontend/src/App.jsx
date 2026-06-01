import { useState } from "react";
import CalendarPage from "./pages/CalendarPage";
import TeamMembersPage from "./pages/TeamMembersPage";
import IncidentAnalyzerPage from "./pages/IncidentAnalyzerPage";
import "./index.css";

const NAV_ITEMS = [
  { key: "calendar", label: "Calendar" },
  { key: "team", label: "Team Members" },
  { key: "analyzer", label: "Incident Analyzer" },
];

export default function App() {
  const [page, setPage] = useState("calendar");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-5xl mx-auto px-4 flex items-center gap-6 h-14">
          <span className="font-bold text-indigo-600 text-lg tracking-tight">🧹 'The Nook' Chores</span>
          <nav className="flex gap-1">
            {NAV_ITEMS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  page === key
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-4">
        {page === "calendar" && <CalendarPage />}
        {page === "team" && <TeamMembersPage />}
        {page === "analyzer" && <IncidentAnalyzerPage />}
      </main>
    </div>
  );
}
