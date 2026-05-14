export default function OccurrencePopup({ occurrence, onUpdateStatus, onClose }) {
  const { chore_title, team_member_name, due_date, status, notes, chore_color } = occurrence;

  const statusLabel = { pending: "Pending", completed: "Completed", skipped: "Skipped" };

  const isOverdue =
    status === "pending" && new Date(due_date) < new Date(new Date().toDateString());

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: chore_color || "#6366f1" }}
            />
            <h2 className="text-lg font-semibold">{chore_title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>

        <div className="space-y-1 text-sm text-gray-600 mb-4">
          <p><span className="font-medium">Due:</span> {new Date(due_date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          <p><span className="font-medium">Assigned to:</span> {team_member_name || "Unassigned"}</p>
          <p>
            <span className="font-medium">Status: </span>
            <span className={isOverdue ? "text-red-500 font-medium" : ""}>
              {isOverdue ? "Overdue" : statusLabel[status]}
            </span>
          </p>
          {notes && <p><span className="font-medium">Notes:</span> {notes}</p>}
        </div>

        <div className="flex gap-2 flex-wrap">
          {status !== "completed" && (
            <button
              onClick={() => onUpdateStatus(occurrence.id, "completed")}
              className="px-3 py-1.5 text-sm rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              Mark Complete
            </button>
          )}
          {status !== "skipped" && (
            <button
              onClick={() => onUpdateStatus(occurrence.id, "skipped")}
              className="px-3 py-1.5 text-sm rounded-lg bg-yellow-500 text-white hover:bg-yellow-600"
            >
              Skip
            </button>
          )}
          {status !== "pending" && (
            <button
              onClick={() => onUpdateStatus(occurrence.id, "pending")}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
            >
              Undo
            </button>
          )}
          <button onClick={onClose} className="ml-auto px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>
  );
}
