"use client";

import { useState } from "react";
import { Task } from "@/lib/tasks";

interface MultipleChoiceProps {
  task: Task;
  onSubmit: (answer: string) => void;
  submitting: boolean;
}

export default function MultipleChoice({ task, onSubmit, submitting }: MultipleChoiceProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <p className="text-lg text-gray-700">{task.description}</p>

      <div className="space-y-3">
        {task.options?.map((option) => (
          <label
            key={option}
            className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
              selected === option
                ? "border-purple-500 bg-purple-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="answer"
              value={option}
              checked={selected === option}
              onChange={() => setSelected(option)}
              className="w-5 h-5 text-purple-600"
            />
            <span className="text-lg">{option}</span>
          </label>
        ))}
      </div>

      <button
        onClick={() => selected && onSubmit(selected)}
        disabled={!selected || submitting}
        className="w-full h-12 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? "Sender..." : "Gå videre"}
      </button>
    </div>
  );
}
