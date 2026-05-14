import { useState, useEffect } from "react";

const PRESET_COLORS = [
  "#6366f1", "#3b82f6", "#10b981", "#f59e0b",
  "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ChoreFormModal({ chore, members, onSave, onClose }) {
  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    title: "",
    description: "",
    recurrence_type: "one_time",
    recurrence_days: [],
    recurrence_day_of_month: 1,
    team_member_id: "",
    start_date: today,
    color: PRESET_COLORS[0],
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (chore) {
      setForm({
        title: chore.title || "",
        description: chore.description || "",
        recurrence_type: chore.recurrence_type || "one_time",
        recurrence_days: chore.recurrence_days ? JSON.parse(chore.recurrence_days) : [],
        recurrence_day_of_month: chore.recurrence_day_of_month || 1,
        team_member_id: chore.team_member_id || "",
        start_date: chore.start_date || today,
        color: chore.color || PRESET_COLORS[0],
      });
    }
  }, [chore]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleWeekday = (day) => {
    setForm((f) => ({
      ...f,
      recurrence_days: f.recurrence_days.includes(day)
        ? f.recurrence_days.filter((d) => d !== day)
        : [...f.recurrence_days, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Title is required"); return; }
    if (form.recurrence_type === "weekly" && form.recurrence_days.length === 0) {
      setError("Select at least one weekday"); return;
    }

    const payload = {
      ...form,
      recurrence_days: form.recurrence_type === "weekly"
        ? JSON.stringify(form.recurrence_days)
        : null,
      recurrence_day_of_month: form.recurrence_type === "monthly"
        ? form.recurrence_day_of_month
        : null,
      team_member_id: form.team_member_id || null,
    };

    try {
      await onSave(payload);
      onClose();
    } catch {
      setError("Failed to save chore");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">{chore ? "Edit Chore" : "Add Chore"}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Take out trash"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={2}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Optional details..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.start_date}
                onChange={(e) => set("start_date", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.team_member_id}
                onChange={(e) => set("team_member_id", e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Recurrence</label>
            <div className="flex gap-2">
              {["one_time", "daily", "weekly", "monthly"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set("recurrence_type", type)}
                  className={`px-3 py-1.5 text-sm rounded-lg border capitalize transition-colors ${
                    form.recurrence_type === type
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {form.recurrence_type === "weekly" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Days of Week *</label>
              <div className="flex gap-1.5">
                {WEEKDAYS.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleWeekday(idx)}
                    className={`w-10 h-10 text-xs rounded-full border transition-colors ${
                      form.recurrence_days.includes(idx)
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          )}

          {form.recurrence_type === "monthly" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Day of Month</label>
              <input
                type="number"
                min={1}
                max={31}
                className="w-24 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.recurrence_day_of_month}
                onChange={(e) => set("recurrence_day_of_month", parseInt(e.target.value))}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set("color", c)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === c ? "border-gray-800 scale-110" : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border hover:bg-gray-50">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
              {chore ? "Save Changes" : "Add Chore"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
