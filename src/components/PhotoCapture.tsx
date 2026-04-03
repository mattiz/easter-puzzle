"use client";

import { useState, useRef } from "react";
import { Task } from "@/lib/tasks";

interface PhotoCaptureProps {
  task: Task;
  onSubmit: (photo: File) => void;
  submitting: boolean;
}

export default function PhotoCapture({ task, onSubmit, submitting }: PhotoCaptureProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isSelfie = task.type === "profile-photo";

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-lg text-gray-700">{task.description}</p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture={isSelfie ? "user" : "environment"}
        onChange={handleFile}
        className="hidden"
      />

      {preview ? (
        <div className="space-y-4">
          <img
            src={preview}
            alt="Forhåndsvisning"
            className="w-full max-h-64 object-contain rounded-lg border-2 border-gray-200"
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full h-12 border-2 border-gray-300 text-gray-600 text-lg rounded-lg hover:bg-gray-50 transition-colors"
          >
            Ta nytt bilde
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-lg hover:border-purple-400 hover:text-purple-400 transition-colors"
        >
          Trykk for å ta bilde
        </button>
      )}

      <button
        onClick={() => file && onSubmit(file)}
        disabled={!file || submitting}
        className="w-full h-12 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? "Sender..." : "Gå videre"}
      </button>
    </div>
  );
}
