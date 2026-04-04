export type TaskType =
  | "profile-photo"
  | "multiple-choice"
  | "text-input"
  | "photo-proof"
  | "completion";

export interface Task {
  step: number;
  type: TaskType;
  title: string;
  description: string;
  options?: string[];
  correctAnswer?: string;
  requiresApproval?: boolean;
}

export const TASKS: Task[] = [
  {
    step: 0,
    type: "profile-photo",
    title: "Profilbilde",
    description: "Ta et bilde av deg selv til påskeharen",
  },
  {
    step: 1,
    type: "text-input",
    title: "Påskenøtt",
    description:
      "Hva heter faren til kyllingen?",
    requiresApproval: true,
  },
  {
    step: 2,
    type: "text-input",
    title: "Påskenøtt",
    description:
      "Påskeharen har sendt et brev med en hemmelig beskjed. Hva er det? 📮",
    requiresApproval: true,
  },
   {
    step: 3,
    type: "multiple-choice",
    title: "Påskenøtt",
    description: "Hvor gammel er bestefar Jostein?",
    options: ["69 år", "66 år", "71 år"],
    correctAnswer: "66 år",
  },
  {
    step: 4,
    type: "photo-proof",
    title: "Påskekunst",
    description:
      "Lag en påsketegning ute på gangveien. Ta et bilde av tegningen når du er ferdig.",
    requiresApproval: true,
  },
  {
    step: 5,
    type: "text-input",
    title: "Påskenøtt",
    description:
      "Hva er typisk påskemat i Norge?",
    requiresApproval: true,
  },
  {
    step: 6,
    type: "photo-proof",
    title: "Påsketur",
    description:
      "Ta en runde rundt boligfeltet på sparkesykkel. Ta et bilde av deg selv når du er ferdig.",
    requiresApproval: true,
  },
  {
    step: 7,
    type: "completion",
    title: "Ferdig!",
    description:
      "Gratulerer! Dere har klart alle oppgavene. Her er et hint som viser hvor påskeegget er gjemt.",
  },
];
