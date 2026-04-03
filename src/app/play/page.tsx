"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase";
import { TASKS } from "@/lib/tasks";
import ProgressBar from "@/components/ProgressBar";
import MultipleChoice from "@/components/MultipleChoice";
import TextInput from "@/components/TextInput";
import PhotoCapture from "@/components/PhotoCapture";
import CompletionScreen from "@/components/CompletionScreen";
import WaitingScreen from "@/components/WaitingScreen";
import { useRouter } from "next/navigation";

function getSessionChildId(): string {
  return sessionStorage.getItem("child_id") || "";
}

export default function PlayPage() {
  const [childId, setChildId] = useState("");
  const [childName, setChildName] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [groupStep, setGroupStep] = useState(0);
  const [submittedStep, setSubmittedStep] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  function handleLogout() {
    sessionStorage.removeItem("child_id");
    sessionStorage.removeItem("child_name");
    router.push("/");
  }

  const fetchState = useCallback(async () => {
    const id = getSessionChildId();
    if (!id) {
      router.push("/");
      return;
    }
    const res = await fetch("/api/me", {
      headers: { "x-child-id": id },
    });
    if (!res.ok) {
      router.push("/");
      return;
    }
    const data = await res.json();
    setChildId(data.child.id);
    setChildName(data.child.name);
    setCurrentStep(data.child.current_step);
    setGroupStep(data.groupStep);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  // Listen for approval/rejection when pending
  useEffect(() => {
    if (!pendingApproval || !childId) return;

    const supabase = createBrowserSupabaseClient();
    const channel = supabase
      .channel("approval-watch")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "children", filter: `id=eq.${childId}` },
        () => {
          // Admin approved — child's current_step was advanced
          setPendingApproval(false);
          fetchState();
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "submissions" },
        (payload) => {
          // Admin rejected — submission was deleted, let child retry
          const old = payload.old as { child_id?: string };
          if (old.child_id === childId) {
            setPendingApproval(false);
            setRejected(true);
          }
        }
      )
      .subscribe();

    // Polling fallback every 3 seconds
    const interval = setInterval(async () => {
      const id = getSessionChildId();
      if (!id) return;
      const res = await fetch("/api/me", { headers: { "x-child-id": id } });
      if (!res.ok) return;
      const data = await res.json();
      if (data.child.current_step > groupStep) {
        // Approved
        setPendingApproval(false);
        setCurrentStep(data.child.current_step);
        setGroupStep(data.groupStep);
      } else if (!data.hasPendingSubmission) {
        // Rejected — submission was deleted
        setPendingApproval(false);
        setRejected(true);
      }
    }, 3000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [pendingApproval, childId, fetchState, groupStep]);

  // Determine what to show
  const childAhead = currentStep > groupStep;
  const task = TASKS[groupStep];

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-yellow-50">
        <p className="text-gray-500 text-lg">Laster...</p>
      </main>
    );
  }

  // If all tasks are completed
  if (groupStep >= TASKS.length) {
    return (
      <main className="min-h-screen bg-yellow-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Innlogget som <strong className="text-gray-700">{childName}</strong></span>
            <button onClick={handleLogout} className="text-sm text-purple-600 hover:underline">Logg ut</button>
          </div>
          <ProgressBar currentStep={TASKS.length} />
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-4">
            <h2 className="text-2xl font-bold text-purple-700 mb-4">
              Ferdig!
            </h2>
            <p className="text-lg text-gray-700">
              Gratulerer! Dere har klart alle oppgavene.
            </p>
          </div>
        </div>
      </main>
    );
  }

  async function handleSubmit(answer?: string, photo?: File) {
    setRejected(false);
    setSubmitting(true);
    const formData = new FormData();
    formData.append("step", String(groupStep));
    if (answer) formData.append("answer", answer);
    if (photo) formData.append("photo", photo);

    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "x-child-id": getSessionChildId() },
      body: formData,
    });
    if (res.ok) {
      const submitData = await res.json();
      if (submitData.pendingApproval) {
        setPendingApproval(true);
      } else {
        const id = getSessionChildId();
        const meRes = await fetch("/api/me", {
          headers: { "x-child-id": id },
        });
        if (meRes.ok) {
          const data = await meRes.json();
          const newChildStep = data.child.current_step;
          const newGroupStep = data.groupStep;
          setChildId(data.child.id);
          setChildName(data.child.name);
          setCurrentStep(newChildStep);
          setGroupStep(newGroupStep);
          if (newChildStep > newGroupStep) {
            setSubmittedStep(true);
          }
        }
      }
    }
    setSubmitting(false);
  }

  // If waiting for admin approval on a photo-proof task
  if (pendingApproval) {
    return (
      <main className="min-h-screen bg-yellow-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Innlogget som <strong className="text-gray-700">{childName}</strong></span>
            <button onClick={handleLogout} className="text-sm text-purple-600 hover:underline">Logg ut</button>
          </div>
          <ProgressBar currentStep={groupStep} />
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-4 text-center space-y-4">
            <h2 className="text-2xl font-bold text-purple-700">
              {task.title}
            </h2>
            <div className="py-8 space-y-3">
              <div className="text-4xl">⏳</div>
              <p className="text-lg text-gray-600">
                Svaret ditt er sendt inn og venter på godkjenning.
              </p>
              <p className="text-gray-400">
                Påskeharen må godkjenne svaret før du kan gå videre.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // If child has submitted but group hasn't advanced yet, show waiting screen
  if (childAhead || submittedStep) {
    return (
      <main className="min-h-screen bg-yellow-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Innlogget som <strong className="text-gray-700">{childName}</strong></span>
            <button onClick={handleLogout} className="text-sm text-purple-600 hover:underline">Logg ut</button>
          </div>
          <ProgressBar currentStep={groupStep} />
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-4">
            <h2 className="text-2xl font-bold text-purple-700 mb-4">
              {task.title}
            </h2>
            <WaitingScreen
              currentStep={groupStep}
              childId={childId}
              onAllDone={() => {
                setSubmittedStep(false);
                fetchState();
              }}
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-yellow-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">Innlogget som <strong className="text-gray-700">{childName}</strong></span>
          <button onClick={handleLogout} className="text-sm text-purple-600 hover:underline">Logg ut</button>
        </div>
        <ProgressBar currentStep={groupStep} />
        <div className="bg-white rounded-2xl shadow-lg p-6 mt-4">
          <h2 className="text-2xl font-bold text-purple-700 mb-4">
            {task.title}
          </h2>

          {rejected && (
            <div className="mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg text-center">
              <p className="text-red-600 font-medium">Påskeharen godkjente ikke svaret ditt. Prøv igjen!</p>
            </div>
          )}

          {task.type === "multiple-choice" && (
            <MultipleChoice
              task={task}
              onSubmit={(answer) => handleSubmit(answer)}
              submitting={submitting}
            />
          )}

          {task.type === "text-input" && (
            <TextInput
              task={task}
              onSubmit={(answer) => handleSubmit(answer)}
              submitting={submitting}
            />
          )}

          {(task.type === "profile-photo" || task.type === "photo-proof") && (
            <PhotoCapture
              task={task}
              onSubmit={(photo) => handleSubmit(undefined, photo)}
              submitting={submitting}
            />
          )}

          {task.type === "completion" && <CompletionScreen task={task} />}
        </div>
      </div>
    </main>
  );
}
