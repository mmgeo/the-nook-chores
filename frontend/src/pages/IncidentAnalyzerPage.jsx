import { useEffect, useState } from "react";
import {
  fetchIncidentAnalyses,
  fetchLogEntries,
  submitIncidentAnalysis,
  submitLogEntry,
} from "../api/incidentAnalyzer";
import IncidentAnalysisCard from "../components/IncidentAnalysisCard";

const DEFAULT_SOURCE = "application";
const SEVERITY_OPTIONS = ["debug", "info", "warning", "error", "critical"];

export default function IncidentAnalyzerPage() {
  const [source, setSource] = useState(DEFAULT_SOURCE);
  const [severity, setSeverity] = useState("error");
  const [content, setContent] = useState("");
  const [logs, setLogs] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [statusMessage, setStatusMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [logEntries, incidentAnalyses] = await Promise.all([
        fetchLogEntries(),
        fetchIncidentAnalyses(),
      ]);
      setLogs(logEntries);
      setAnalyses(incidentAnalyses);
    } catch (error) {
      setStatusMessage({ type: "error", text: error?.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveLog() {
    try {
      setLoading(true);
      await submitLogEntry({ source, severity, content });
      setContent("");
      setStatusMessage({ type: "success", text: "Log entry saved." });
      await loadData();
    } catch (error) {
      setStatusMessage({ type: "error", text: error?.response?.data?.errors?.join(", ") || error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateAnalysis() {
    try {
      setLoading(true);
      await submitIncidentAnalysis({ log_text: content, source, severity });
      setContent("");
      setStatusMessage({ type: "success", text: "Incident analysis created." });
      await loadData();
    } catch (error) {
      setStatusMessage({ type: "error", text: error?.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Incident Analyzer</h1>
          <p className="text-sm text-gray-600 max-w-2xl">
            Ingest mock logs and run Claude-powered root cause analysis for infrastructure incidents.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Submit a mock log entry</h2>
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm text-gray-700">
                  Source
                  <input
                    value={source}
                    onChange={(event) => setSource(event.target.value)}
                    className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900"
                    placeholder="app-server"
                  />
                </label>
                <label className="block text-sm text-gray-700">
                  Severity
                  <select
                    value={severity}
                    onChange={(event) => setSeverity(event.target.value)}
                    className="mt-1 w-full rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                  >
                    {SEVERITY_OPTIONS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-sm text-gray-700">
                Log payload
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={8}
                  className="mt-2 w-full rounded-3xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900"
                  placeholder="2026-05-29 14:07:03 ERROR worker process crashed due to connection timeout..."
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSaveLog}
                  disabled={loading || !content.trim()}
                  className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save log
                </button>
                <button
                  type="button"
                  onClick={handleCreateAnalysis}
                  disabled={loading || !content.trim()}
                  className="inline-flex items-center justify-center rounded-2xl bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Analyze with Claude
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Latest logs</h2>
              <button
                type="button"
                onClick={loadData}
                className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
              >
                Refresh
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {logs.length === 0 ? (
                <p className="text-sm text-gray-500">No logs ingested yet.</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="rounded-3xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-800">
                    <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-wide text-slate-500">
                      <span>{log.source}</span>
                      <span>{log.severity}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap">{log.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Claude analysis history</h2>
            <p className="mt-2 text-sm text-gray-600">Review recently generated root cause and remediation advice.</p>
          </div>

          {loading && <p className="text-sm text-gray-500">Loading incident history…</p>}

          {analyses.length === 0 && !loading ? (
            <p className="text-sm text-gray-500">No analyses yet. Submit a log and analyze.</p>
          ) : (
            <div className="space-y-4">
              {analyses.map((analysis) => (
                <IncidentAnalysisCard key={analysis.id} analysis={analysis} />
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
