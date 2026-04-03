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
    type: "multiple-choice",
    title: "Påskespørsmål",
    description:
      "Dette er et spørsmål om påsken. Velg et av svaralternativene nedenfor.",
    options: ["Svar nr 1", "Svar nr 2", "Svar nr 3"],
    correctAnswer: "Svar nr 2",
  },
  {
    step: 2,
    type: "text-input",
    title: "Oppgave",
    description:
      "Dette er en side der barna må gjøre en eller annen oppgave hvor de får et svar som de kan legge inn i tekstfeltet nedenfor.",
    requiresApproval: true,
  },
  {
    step: 3,
    type: "photo-proof",
    title: "Sparkesykkel-oppgave",
    description:
      "Ta en runde rundt boligfeltet på sparkesykkel. Ta et bilde av deg selv når du er ferdig.",
    requiresApproval: true,
  },
  {
    step: 4,
    type: "multiple-choice",
    title: "Enda et spørsmål",
    description: "Enda et påskespørsmål. Velg riktig svar.",
    options: ["Alternativ A", "Alternativ B", "Alternativ C"],
    correctAnswer: "Alternativ B",
  },
  {
    step: 5,
    type: "completion",
    title: "Ferdig!",
    description:
      "Gratulerer! Dere har klart alle oppgavene. Her er et hint som viser hvor påskeegget er gjemt.",
  },
];
