"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Book, LibraryEntry } from "@/lib/types";
import { upsertCloudEntry, deleteCloudEntry, updateCloudRead } from "@/lib/supabase/library-sync";

interface LibraryState {
  myBooks: LibraryEntry[];
  wantToRead: LibraryEntry[];
  /** Set by AuthProvider. When present, mutations also write through to Supabase. */
  userId: string | null;

  addToMyBooks: (book: Book) => void;
  removeFromMyBooks: (id: string) => void;
  addToWantToRead: (book: Book) => void;
  removeFromWantToRead: (id: string) => void;
  moveToMyBooks: (id: string) => void;
  toggleRead: (id: string) => void;
  isInMyBooks: (id: string) => boolean;
  isInWantToRead: (id: string) => boolean;

  /** AuthProvider: replace local state with the signed-in user's cloud library. */
  hydrateFromCloud: (userId: string, cloud: { myBooks: LibraryEntry[]; wantToRead: LibraryEntry[] }) => void;
  /** AuthProvider: return to a clean, empty guest state on sign-out. */
  clearOnSignOut: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      myBooks: [],
      wantToRead: [],
      userId: null,

      addToMyBooks: (book) => {
        set((state) => {
          if (state.myBooks.some((e) => e.book.id === book.id)) return state;
          return {
            myBooks: [{ book, addedAt: new Date().toISOString(), read: false }, ...state.myBooks],
          };
        });
        const { userId } = get();
        if (userId) void upsertCloudEntry(userId, book, "my_books", false);
      },

      removeFromMyBooks: (id) => {
        set((state) => ({ myBooks: state.myBooks.filter((e) => e.book.id !== id) }));
        const { userId } = get();
        if (userId) void deleteCloudEntry(userId, id, "my_books");
      },

      addToWantToRead: (book) => {
        set((state) => {
          if (state.wantToRead.some((e) => e.book.id === book.id)) return state;
          return {
            wantToRead: [{ book, addedAt: new Date().toISOString() }, ...state.wantToRead],
          };
        });
        const { userId } = get();
        if (userId) void upsertCloudEntry(userId, book, "want_to_read");
      },

      removeFromWantToRead: (id) => {
        set((state) => ({ wantToRead: state.wantToRead.filter((e) => e.book.id !== id) }));
        const { userId } = get();
        if (userId) void deleteCloudEntry(userId, id, "want_to_read");
      },

      moveToMyBooks: (id) => {
        const entry = get().wantToRead.find((e) => e.book.id === id);
        if (!entry) return;
        set((state) => {
          const alreadyThere = state.myBooks.some((e) => e.book.id === id);
          return {
            wantToRead: state.wantToRead.filter((e) => e.book.id !== id),
            myBooks: alreadyThere
              ? state.myBooks
              : [{ book: entry.book, addedAt: new Date().toISOString(), read: false }, ...state.myBooks],
          };
        });
        const { userId } = get();
        if (userId) {
          void deleteCloudEntry(userId, id, "want_to_read");
          void upsertCloudEntry(userId, entry.book, "my_books", false);
        }
      },

      toggleRead: (id) => {
        let nextRead = false;
        set((state) => ({
          myBooks: state.myBooks.map((e) => {
            if (e.book.id !== id) return e;
            nextRead = !e.read;
            return { ...e, read: nextRead };
          }),
        }));
        const { userId } = get();
        if (userId) void updateCloudRead(userId, id, nextRead);
      },

      isInMyBooks: (id) => get().myBooks.some((e) => e.book.id === id),
      isInWantToRead: (id) => get().wantToRead.some((e) => e.book.id === id),

      hydrateFromCloud: (userId, cloud) => set({ userId, myBooks: cloud.myBooks, wantToRead: cloud.wantToRead }),
      clearOnSignOut: () => set({ userId: null, myBooks: [], wantToRead: [] }),
    }),
    { name: "novella-library", partialize: (state) => ({ myBooks: state.myBooks, wantToRead: state.wantToRead }) }
  )
);
