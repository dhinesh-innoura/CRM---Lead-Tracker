"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addDailyCount,
  editDailyCount,
  deleteDailyCount,
} from "@/lib/linkedin-actions";

export default function LinkedinClient({
  dailyStats,
  totalCount,
  acceptedCount,
}: {
  dailyStats: Record<string, { total: number; accepted: number }>;
  totalCount: number;
  acceptedCount: number;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // ----- Add button handling (Count tab) -----
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTotal, setNewTotal] = useState('');
  const [newAccepted, setNewAccepted] = useState('');
  const handleAddSave = () => {
    const total = parseInt(newTotal, 10) || 0;
    const accepted = parseInt(newAccepted, 10) || 0;
    setShowAddModal(false);
    setNewTotal('');
    setNewAccepted('');
    startTransition(async () => {
      await addDailyCount(total, accepted);
      router.refresh();
    });
  };

  // ----- Edit daily stats handling -----
  const [editDate, setEditDate] = useState<string | null>(null);
  const [editTotal, setEditTotal] = useState('');
  const [editAccepted, setEditAccepted] = useState('');
  const openEditModal = (date: string) => {
    setEditDate(date);
    const stats = dailyStats[date] || { total: 0, accepted: 0 };
    setEditTotal(String(stats.total));
    setEditAccepted(String(stats.accepted));
  };
  const handleEditSave = () => {
    if (!editDate) return;
    const total = parseInt(editTotal, 10) || 0;
    const accepted = parseInt(editAccepted, 10) || 0;
    const date = editDate;
    setEditDate(null);
    startTransition(async () => {
      await editDailyCount(date, total, accepted);
      router.refresh();
    });
  };

  const [deleteDate, setDeleteDate] = useState<string | null>(null);
  const handleConfirmDelete = () => {
    if (!deleteDate) return;
    const date = deleteDate;
    setDeleteDate(null);
    startTransition(async () => {
      await deleteDailyCount(date);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-[#1c2024]">LinkedIn</h1>
        <p className="text-sm text-gray-500">Overview of LinkedIn connections.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <p className="text-xs font-medium text-gray-500">Total Connections</p>
          <p className="mt-1 text-2xl font-semibold text-[#1c2024]">{totalCount}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <p className="text-xs font-medium text-gray-500">Accepted Connections</p>
          <p className="mt-1 text-2xl font-semibold text-[#1c2024]">{acceptedCount}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <p className="text-xs font-medium text-gray-500">Pending / Other</p>
          <p className="mt-1 text-2xl font-semibold text-[#1c2024]">{Math.max(totalCount - acceptedCount, 0)}</p>
        </div>
      </div>

      {/* Add button */}
      <div className="mt-4">
        <button
          onClick={() => setShowAddModal(true)}
          className="rounded bg-[var(--brand)] px-4 py-2 text-white hover:bg-[var(--brand)]/90"
        >
          Add Today&#39;s Count
        </button>
      </div>

      {/* Add modal */}
      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl p-6 shadow-lg w-80">
            <h3 className="mb-4 text-lg font-semibold">Add Today&#39;s Connections</h3>
            <label className="block mb-2">
              Total Connections:
              <input
                type="number"
                value={newTotal}
                onChange={e => setNewTotal(e.target.value)}
                className="mt-1 w-full border rounded px-2 py-1"
              />
            </label>
            <label className="block mb-4">
              Accepted Connections:
              <input
                type="number"
                value={newAccepted}
                onChange={e => setNewAccepted(e.target.value)}
                className="mt-1 w-full border rounded px-2 py-1"
              />
            </label>
            <div className="flex justify-end space-x-2">
              <button onClick={() => setShowAddModal(false)} className="px-3 py-1 text-sm text-gray-600">Cancel</button>
              <button onClick={handleAddSave} className="rounded bg-[var(--brand)] px-3 py-1 text-sm text-white">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Day‑wise breakdown */}
      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-[#1c2024]">Daily Connections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(dailyStats)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, stats]) => (
              <div key={date} className="relative rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                <p className="text-xs font-medium text-gray-500">{date}</p>
                <p className="mt-1 text-sm text-[#1c2024]">
                  Total: {stats.total} | Accepted: {stats.accepted}
                </p>
                <div className="absolute top-2 right-2 flex items-center gap-2 text-xs">
                  <button
                    onClick={() => openEditModal(date)}
                    className="text-[var(--brand)]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteDate(date)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          {Object.keys(dailyStats).length === 0 && (
            <p className="text-sm text-gray-400">No entries yet.</p>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {editDate && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl p-6 shadow-lg w-80">
            <h3 className="mb-4 text-lg font-semibold">Edit {editDate}</h3>
            <label className="block mb-2">
              Total Connections:
              <input
                type="number"
                value={editTotal}
                onChange={e => setEditTotal(e.target.value)}
                className="mt-1 w-full border rounded px-2 py-1"
              />
            </label>
            <label className="block mb-4">
              Accepted Connections:
              <input
                type="number"
                value={editAccepted}
                onChange={e => setEditAccepted(e.target.value)}
                className="mt-1 w-full border rounded px-2 py-1"
              />
            </label>
            <div className="flex justify-end space-x-2">
              <button onClick={() => setEditDate(null)} className="px-3 py-1 text-sm text-gray-600">Cancel</button>
              <button onClick={handleEditSave} className="rounded bg-[var(--brand)] px-3 py-1 text-sm text-white">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl p-6 shadow-lg w-80">
            <h3 className="mb-2 text-lg font-semibold text-[#1c2024]">Delete entry?</h3>
            <p className="mb-4 text-sm text-gray-500">
              Delete the entry for {deleteDate}? This cannot be undone.
            </p>
            <div className="flex justify-end space-x-2">
              <button onClick={() => setDeleteDate(null)} className="px-3 py-1 text-sm text-gray-600">Cancel</button>
              <button onClick={handleConfirmDelete} className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
