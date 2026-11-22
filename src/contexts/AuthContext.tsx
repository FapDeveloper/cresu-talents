import { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";

export type Role = 'ADMIN' | 'RH' | 'DEFAULT';

type AuthCtx = {
  session: Session | null,
  role: Role | null,
  loading: boolean,
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthCtx>({
  session: null,
  role: null,
  loading: true,
  signOut: async () => { }
})

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setRole(null);
        setLoading(false);
        return;
      }
    
      setTimeout(async () => {
        const { data, error } = await supabase
          .from('Profile')
          .select('role')
          .eq('user_id', s.user.id)
          .single();
        if (error) console.error('Erro ao buscar role:', error.message);
        setRole((data?.role as Role) ?? null);
        setLoading(false);
      }, 0);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Erro ao sair:', error.message);
  };

  return (
    <AuthContext.Provider value={{ session, loading, signOut, role }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);