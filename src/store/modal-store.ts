"use client";

import { create } from "zustand";
import { Book } from "@/lib/types";

interface ModalState {
  book: Book | null;
  open: (book: Book) => void;
  close: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  book: null,
  open: (book) => set({ book }),
  close: () => set({ book: null }),
}));
