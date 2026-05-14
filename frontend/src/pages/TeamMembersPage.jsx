import { useState } from "react";
import { useTeamMembers } from "../hooks/useTeamMembers";
import MemberFormModal from "../components/MemberFormModal";

export default function TeamMembersPage() {
  const { members, loading, create, remove } = useTeamMembers();
  const [showModal, setShowModal] = useState(false);

  const handleDelete = async (member) => {
    if (confirm(`Remove ${member.name} from the team? Their chores will be marked unassigned.`)) {
      await remove(member.id);
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Team Members</h1>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
        >
          + Add Member
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading...</p>
      ) : members.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-1">No team members yet</p>
          <p className="text-sm">Add your first team member to start assigning chores</p>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between bg-white rounded-xl border shadow-sm px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                  style={{ backgroundColor: m.color }}
                >
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-gray-800">{m.name}</span>
              </div>
              <button
                onClick={() => handleDelete(m)}
                className="text-sm text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <MemberFormModal
          onSave={create}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
