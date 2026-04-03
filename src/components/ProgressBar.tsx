"use client";

import { TASKS } from "@/lib/tasks";

interface ProgressBarProps {
  currentStep: number;
}

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  return (
    <div className="flex items-center justify-center gap-0 py-4 px-2">
      {TASKS.map((task, i) => {
        const isCompleted = i < currentStep;
        const isCurrent = i === currentStep;
        const isFuture = i > currentStep;

        return (
          <div key={task.step} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors ${
                isCompleted || (isCurrent && task.type === "completion")
                  ? "bg-green-200 border-green-500 text-green-700"
                  : isCurrent
                    ? "bg-white border-purple-500 text-purple-700"
                    : "bg-white border-dashed border-gray-300 text-gray-400"
              }`}
            >
              {task.type === "completion" ? <span className="text-lg">🏁</span> : i + 1}
            </div>
            {i < TASKS.length - 1 && (
              <div
                className={`w-8 h-0.5 ${
                  i < currentStep
                    ? "bg-green-400"
                    : isFuture
                      ? "bg-gray-200"
                      : "bg-purple-300"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
