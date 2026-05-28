import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SessionStore {
  isActive: boolean;
  startedAt: Date | null;
  taskLabel: string;
  durationMinutes: number;
  rewardPlanned: string;
  startSession: (task: string, duration: number, reward?: string) => void;
  endSession: () => void;
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      isActive: false,
      startedAt: null,
      taskLabel: "",
      durationMinutes: 0,
      rewardPlanned: "",
      startSession: (task, duration, reward = "") =>
        set({ isActive: true, startedAt: new Date(), taskLabel: task, durationMinutes: duration, rewardPlanned: reward }),
      endSession: () =>
        set({ isActive: false, startedAt: null, taskLabel: "", durationMinutes: 0, rewardPlanned: "" }),
    }),
    {
      name: "haven-session",
      partialize: (state) => ({
        isActive: state.isActive,
        taskLabel: state.taskLabel,
        durationMinutes: state.durationMinutes,
        rewardPlanned: state.rewardPlanned,
        startedAt: state.startedAt,
      }),
    }
  )
);
