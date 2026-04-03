"use client";

import { useState } from "react";
import { Task } from "@/lib/tasks";

interface TextInputProps {
  task: Task;
  onSubmit: (answer: string) => void;
  submitting: boolean;
}

export default function TextInput({ task, onSubmit, submitting }: TextInputProps) {
  const [answer, setAnswer] = useState("");

  return (
    <div className="space-y-6">
      <p className="text-lg text-gray-700">{task.description}</p>

      <input
        type="text"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Skriv svaret ditt her"
        className="w-full h-12 px-4 text-lg border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
      />

      <button
        onClick={() => answer.trim() && onSubmit(answer.trim())}
        disabled={!answer.trim() || submitting}
        className="w-full h-12 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? "Sender..." : "Gå videre"}
      </button>
    </div>
  );
}
