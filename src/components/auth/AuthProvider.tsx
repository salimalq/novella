"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fetchCloudLibrary, migrateLocalToCloud } from "@/lib/supabase/library-sync";
import { useLibraryStore } from "@/store/library-store";
import MigratePrompt from "./MigratePrompt";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: false,
  configured: false,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [migratePrompt, setMigratePrompt] = useState<{
    userId: string;
    count: number;
    resolve: (migrate: boolean) => void;
  } | null>(null);

  const processedUserId = useRef<string | null>(null);
  const hydrateFromCloud = useLibraryStore((s) => s.hydrateFromCloud);
  const clearOnSignOut = useLibraryStore((s) => s.clearOnSignOut);

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const handleSignedIn = async (nextUser: User) => {
      if (processedUserId.current === nextUser.id) return;
      processedUserId.current = nextUser.id;

      // Snapshot whatever's currently in local (guest) storage before we
      // overwrite the store with cloud data.
      const localSnapshot = {
        myBooks: useLibraryStore.getState().myBooks,
        wantToRead: useLibraryStore.getState().wantToRead,
      };
      const localCount = localSnapshot.myBooks.length + localSnapshot.wantToRead.length;

      let cloud = await fetchCloudLibrary(nextUser.id);
      cloud ??= { myBooks: [], wantToRead: [] };

      if (localCount > 0) {
        const shouldMigrate = await new Promise<boolean>((resolve) => {
          setMigratePrompt({ userId: nextUser.id, count: localCount, resolve });
        });
        if (shouldMigrate) {
          await migrateLocalToCloud(nextUser.id, localSnapshot);
          cloud = (await fetchCloudLibrary(nextUser.id)) ?? cloud;
        }
      }

      hydrateFromCloud(nextUser.id, cloud);
      setUser(nextUser);
      setLoading(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (event === "SIGNED_OUT") {
        processedUserId.current = null;
        clearOnSignOut();
        setUser(null);
        setLoading(false);
        return;
      }
      if (session?.user && (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "TOKEN_REFRESHED")) {
        void handleSignedIn(session.user);
      } else if (event === "INITIAL_SESSION" && !session) {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured]);

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, configured, signOut }}>
      {children}
      {migratePrompt && (
        <MigratePrompt
          count={migratePrompt.count}
          onChoice={(migrate) => {
            migratePrompt.resolve(migrate);
            setMigratePrompt(null);
          }}
        />
      )}
    </AuthContext.Provider>
  );
}
