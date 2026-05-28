import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Task {
  id: string;
  label: string;
  createdAt: string;
}

interface TaskStore {
  currentTask: Task | null;
  doomPile: Task[];
  pileIndex: number;
  setCurrentTask: (task: Task | null) => void;
  setPile: (labels: string[]) => void;
  advancePile: () => void;
  resetPile: () => void;
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      currentTask: null,
      doomPile: [],
      pileIndex: 0,
      setCurrentTask: (task) => set({ currentTask: task }),
      setPile: (labels) =>
        set({
          doomPile: labels.map((label, i) => ({
            id: `pile-${Date.now()}-${i}`,
            label,
            createdAt: new Date().toISOString(),
          })),
          pileIndex: 0,
        }),
      advancePile: () => set((state) => ({ pileIndex: state.pileIndex + 1 })),
      resetPile: () => set({ doomPile: [], pileIndex: 0 }),
    }),
    { name: "haven-tasks" }
  )
);
