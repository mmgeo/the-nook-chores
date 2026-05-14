import { useState, useRef, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useOccurrences } from "../hooks/useOccurrences";
import { useChores } from "../hooks/useChores";
import { useTeamMembers } from "../hooks/useTeamMembers";
import ChoreFormModal from "../components/ChoreFormModal";
import OccurrencePopup from "../components/OccurrencePopup";

export default function CalendarPage() {
  const { occurrences, fetchRange, updateStatus } = useOccurrences();
  const { chores, create, update, remove } = useChores();
  const { members } = useTeamMembers();
  const [showChoreModal, setShowChoreModal] = useState(false);
  const [editingChore, setEditingChore] = useState(null);
  const [selectedOccurrence, setSelectedOccurrence] = useState(null);
  const calendarRef = useRef(null);

  const handleDatesSet = useCallback(({ startStr, endStr }) => {
    fetchRange(startStr.split("T")[0], endStr.split("T")[0]);
  }, [fetchRange]);

  const events = occurrences.map((o) => ({
    id: String(o.id),
    title: `${o.team_member_name ? o.team_member_name + ": " : ""}${o.chore_title}`,
    date: o.due_date,
    backgroundColor: o.status === "completed"
      ? "#9ca3af"
      : o.status === "skipped"
      ? "#fbbf24"
      : o.chore_color || "#6366f1",
    borderColor: "transparent",
    classNames: [
      o.status === "completed" ? "completed-event" : "",
      o.status === "pending" && new Date(o.due_date) < new Date(new Date().toDateString())
        ? "overdue-event"
        : "",
    ].filter(Boolean),
    extendedProps: { occurrenceData: o },
  }));

  const handleEventClick = ({ event }) => {
    setSelectedOccurrence(event.extendedProps.occurrenceData);
  };

  const handleUpdateStatus = async (id, status) => {
    await updateStatus(id, status);
    setSelectedOccurrence(null);
    const calApi = calendarRef.current?.getApi();
    if (calApi) {
      const { view } = calApi;
      fetchRange(
        view.activeStart.toISOString().split("T")[0],
        view.activeEnd.toISOString().split("T")[0]
      );
    }
  };

  const handleSaveChore = async (data) => {
    if (editingChore) {
      await update(editingChore.id, data);
    } else {
      await create(data);
    }
    const calApi = calendarRef.current?.getApi();
    if (calApi) {
      const { view } = calApi;
      fetchRange(
        view.activeStart.toISOString().split("T")[0],
        view.activeEnd.toISOString().split("T")[0]
      );
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Home Chores</h1>
        <button
          onClick={() => { setEditingChore(null); setShowChoreModal(true); }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
        >
          + Add Chore
        </button>
      </div>

      {/* Chore list sidebar strip */}
      {chores.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-4">
          {chores.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2 bg-white border rounded-full px-3 py-1 text-sm shadow-sm group"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="font-medium">{c.title}</span>
              <span className="text-gray-400 text-xs">{c.recurrence_type}</span>
              <button
                onClick={() => { setEditingChore(c); setShowChoreModal(true); }}
                className="text-gray-400 hover:text-indigo-600 ml-1 hidden group-hover:inline"
                title="Edit"
              >✎</button>
              <button
                onClick={async () => { if (confirm(`Delete "${c.title}"?`)) { await remove(c.id); handleDatesSet({ startStr: calendarRef.current?.getApi().view.activeStart.toISOString(), endStr: calendarRef.current?.getApi().view.activeEnd.toISOString() }); } }}
                className="text-gray-400 hover:text-red-500 hidden group-hover:inline"
                title="Delete"
              >✕</button>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border p-4">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{ left: "prev,next today", center: "title", right: "" }}
          events={events}
          eventClick={handleEventClick}
          datesSet={handleDatesSet}
          height="auto"
        />
      </div>

      {showChoreModal && (
        <ChoreFormModal
          chore={editingChore}
          members={members}
          onSave={handleSaveChore}
          onClose={() => { setShowChoreModal(false); setEditingChore(null); }}
        />
      )}

      {selectedOccurrence && (
        <OccurrencePopup
          occurrence={selectedOccurrence}
          onUpdateStatus={handleUpdateStatus}
          onClose={() => setSelectedOccurrence(null)}
        />
      )}
    </div>
  );
}
