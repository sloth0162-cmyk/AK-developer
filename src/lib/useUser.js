import { useEffect, useState } from "react";
import { createClient } from "./client";

export function useUser() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}
