"use client";

import { Task } from "@/lib/tasks";

interface CompletionScreenProps {
  task: Task;
}

export default function CompletionScreen({ task }: CompletionScreenProps) {
  return (
    <div className="space-y-6 text-center">
      <p className="text-lg text-gray-700">{task.description}</p>

      <img
        src="/goal.png"
        alt="Mål"
        className="w-full rounded-lg border-2 border-gray-200"
      />
    </div>
  );
}
