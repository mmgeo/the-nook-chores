export default function IncidentAnalysisCard({ analysis }) {
  let recommendations = [];

  try {
    recommendations = JSON.parse(analysis.recommended_actions || "[]");
  } catch {
    recommendations = [analysis.recommended_actions].filter(Boolean);
  }

  return (
    <article className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Root cause</h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">{analysis.root_cause}</p>
        </div>
        <time className="text-xs text-slate-400">{new Date(analysis.created_at).toLocaleString()}</time>
      </div>
      <div className="mt-4 rounded-3xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
        <p className="font-semibold text-slate-900">Analysis summary</p>
        <p className="mt-2 whitespace-pre-wrap">{analysis.analysis_text}</p>
      </div>
      {recommendations.length > 0 && (
        <div className="mt-4">
          <p className="font-semibold text-slate-900">Recommended actions</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {recommendations.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
