"use client";

import { useEffect, useState } from "react";
import { TASKS } from "@/lib/tasks";

interface Child {
  id: string;
  name: string;
  profile_photo_url: string | null;
  current_step: number;
}

interface Submission {
  id: string;
  child_id: string;
  step: number;
  answer: string | null;
  photo_url: string | null;
  status: string;
  children: { name: string };
}

export default function AdminPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<Submission[]>([]);
  const [groupStep, setGroupStep] = useState(0);
  const [cacheBust, setCacheBust] = useState(Date.now());

  async function fetchData() {
    const res = await fetch("/api/admin/status");
    if (!res.ok) return;
    const data = await res.json();
    setChildren(data.children);
    setPendingSubmissions(data.pendingSubmissions);
    setGroupStep(data.groupStep);
    setCacheBust(Date.now());
  }

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  async function handleApproval(submissionId: string, action: "approve" | "reject") {
    await fetch("/api/admin/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, action }),
    });
    fetchData();
  }

  return (
    <main className="min-h-screen bg-yellow-50 p-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-purple-700">Admin-portal</h1>

        {/* Group progress */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Fremgang</h2>
          <p className="text-gray-600 mb-4">
            Gruppen er på oppgave {groupStep + 1} av {TASKS.length}:{" "}
            <strong>{TASKS[Math.min(groupStep, TASKS.length - 1)].title}</strong>
          </p>
          <div className="space-y-3">
            {children.map((child) => (
              <div
                key={child.id}
                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
              >
                <div className="w-12 h-12 rounded-full border-2 border-gray-200 overflow-hidden flex items-center justify-center bg-white">
                  {child.profile_photo_url ? (
                    <img
                      src={`${child.profile_photo_url}?t=${cacheBust}`}
                      alt={child.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-bold text-gray-400">
                      {child.name[0]}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{child.name}</p>
                  <p className="text-sm text-gray-500">
                    Steg {child.current_step + 1} av {TASKS.length}
                  </p>
                </div>
                <div className="flex gap-1">
                  {TASKS.map((_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-full ${
                        i < child.current_step
                          ? "bg-green-400"
                          : i === child.current_step
                            ? "bg-purple-400"
                            : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reset */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-2">Tilbakestill</h2>
          <p className="text-sm text-gray-500 mb-4">
            Nullstiller all fremgang og lar barna starte på nytt.
          </p>
          <button
            onClick={async () => {
              if (!confirm("Er du sikker? All fremgang vil bli slettet.")) return;
              await fetch("/api/admin/reset", { method: "POST" });
              fetchData();
            }}
            className="h-10 px-6 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors"
          >
            Start på nytt
          </button>
        </div>

        {/* Pending approvals */}
        {pendingSubmissions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">
              Venter på godkjenning ({pendingSubmissions.length})
            </h2>
            <div className="space-y-4">
              {pendingSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="border-2 border-yellow-200 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{sub.children.name}</p>
                      <p className="text-sm text-gray-500">
                        {TASKS[sub.step]?.title} (steg {sub.step + 1})
                      </p>
                    </div>
                  </div>
                  {sub.photo_url && (
                    <img
                      src={`${sub.photo_url}?t=${cacheBust}`}
                      alt="Innsendt bilde"
                      className="w-full max-h-64 object-contain rounded-lg border"
                    />
                  )}
                  {sub.answer && (
                    <p className="text-gray-700 bg-gray-50 p-2 rounded">
                      Svar: {sub.answer}
                    </p>
                  )}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproval(sub.id, "approve")}
                      className="flex-1 h-10 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Godkjenn
                    </button>
                    <button
                      onClick={() => handleApproval(sub.id, "reject")}
                      className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Avvis
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
