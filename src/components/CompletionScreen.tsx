"use client";

import { Task } from "@/lib/tasks";

interface CompletionScreenProps {
  task: Task;
}

export default function CompletionScreen({ task }: CompletionScreenProps) {
  return (
    <div className="space-y-6 text-center">
      <p className="text-lg text-gray-700">{task.description}</p>

      <div className="w-full h-64 bg-gray-100 rounded-lg border-2 border-gray-200 flex items-center justify-center">
        <p className="text-gray-400 text-lg">Kart kommer her</p>
      </div>
    </div>
  );
}
