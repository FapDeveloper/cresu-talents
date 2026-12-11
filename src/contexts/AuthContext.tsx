import { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase/supabase";
import type { Role } from "../types/role";


type AuthCtx = {
  session: Session | null,
  role: Role | null,
  userName: string | null;
  loading: boolean,
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthCtx>({
  session: null,
  role: null,
  userName: null,
  loading: true,
  signOut: async () => { }
})

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let currentUserId: string | null = null;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      
      setSession(s);
      if (!s) {
        currentUserId = null;
        setRole(null);
        setUserName(null);
        setLoading(false);
        return;
      }

     
      if (s.user.id === currentUserId) return;
      currentUserId = s.user.id;

      
      setLoading(true);

      setTimeout(async () => {
        const { data, error } = await supabase
          .from('Profile')
          .select("role, Profile_Name")
          .eq('user_id', s.user.id)
          .single();
        if (s.user.id !== currentUserId) return; 
        if (error) console.error('Erro ao buscar role:', error.message);

        setRole((data?.role as Role) ?? null);
        setUserName(data?.Profile_Name ?? s.user.email ?? null);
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
    <AuthContext.Provider value={{ session, loading, signOut, role, userName }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);