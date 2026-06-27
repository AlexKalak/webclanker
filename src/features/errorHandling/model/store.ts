import { create } from 'zustand';

// Centralized error feature. Errors are pushed here from anywhere (data loading,
// websockets); each has a stable id so the same error is not shown twice, a
// description, and a shouldBeDisplayed flag gating its visibility. Every error
// has a 2s lifetime, after which it is removed.

const ERROR_LIFETIME_MS = 2000;

export interface AppError {
  id: string;
  description: string;
  shouldBeDisplayed: boolean;
  displayed: boolean;
}

export interface PushErrorInput {
  id: string;
  description: string;
  shouldBeDisplayed?: boolean;
}

interface ErrorState {
  errors: AppError[];
  push: (error: PushErrorInput) => void;
  markDisplayed: (id: string) => void;
  dismiss: (id: string) => void;
}

export const useErrorStore = create<ErrorState>((set, get) => ({
  errors: [],
  push: ({ id, description, shouldBeDisplayed = true }) => {
    // Skip if an error with this id is already tracked (don't show twice).
    if (get().errors.some((error) => error.id === id)) return;
    set((state) => ({
      errors: [...state.errors, { id, description, shouldBeDisplayed, displayed: false }],
    }));
    setTimeout(() => get().dismiss(id), ERROR_LIFETIME_MS);
  },
  markDisplayed: (id) =>
    set((state) => ({
      errors: state.errors.map((error) =>
        error.id === id ? { ...error, displayed: true } : error,
      ),
    })),
  dismiss: (id) =>
    set((state) => ({ errors: state.errors.filter((error) => error.id !== id) })),
}));
