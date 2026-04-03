"use client";

import { useEffect, useState, useCallback, useRef } from "react";

interface Child {
  id: string;
  name: string;
  profile_photo_url: string | null;
  current_step: number;
}

interface WaitingScreenProps {
  currentStep: number;
  childId: string;
  onAllDone: () => void;
}

export default function WaitingScreen({
  currentStep,
  childId,
  onAllDone,
}: WaitingScreenProps) {
  const [children, setChildren] = useState<Child[]>([]);
  const [groupStep, setGroupStep] = useState(currentStep);
  const [cacheBust, setCacheBust] = useState(Date.now());
  const onAllDoneRef = useRef(onAllDone);
  onAllDoneRef.current = onAllDone;

  const fetchState = useCallback(async () => {
    const res = await fetch("/api/status");
    if (!res.ok) return;
    const data = await res.json();
    setChildren(data.children);
    setGroupStep(data.groupStep);
    setCacheBust(Date.now());
    if (data.groupStep > currentStep) {
      onAllDoneRef.current();
    }
  }, [currentStep]);

  useEffect(() => {
    fetchState();

    // Poll every 2 seconds
    const interval = setInterval(fetchState, 2000);

    return () => {
      clearInterval(interval);
    };
  }, [fetchState]);

  const allDone = groupStep > currentStep;

  return (
    <div className="space-y-8 text-center">
      <div className="flex justify-center gap-6">
        {children.map((child) => {
          const isDone = child.current_step > currentStep;
          return (
            <div key={child.id} className="flex flex-col items-center gap-2">
              <div
                className={`w-20 h-20 rounded-full border-4 overflow-hidden flex items-center justify-center text-2xl ${
                  isDone
                    ? "border-green-400 bg-green-100"
                    : "border-red-300 bg-red-50"
                }`}
              >
                {child.profile_photo_url ? (
                  <img
                    src={`${child.profile_photo_url}?t=${cacheBust}`}
                    alt={child.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{child.name[0]}</span>
                )}
              </div>
              <span className="text-sm font-medium text-gray-600">
                {child.name}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-gray-500 text-lg">
        {allDone
          ? "Alle er ferdige! Gå videre til neste oppgave."
          : "Venter til alle har sendt inn svar..."}
      </p>

      <button
        onClick={onAllDone}
        disabled={!allDone}
        className="w-full h-12 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
      >
        Gå videre
      </button>
    </div>
  );
}
