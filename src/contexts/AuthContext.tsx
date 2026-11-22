import {createContext,useContext,useEffect,useState } from "react";
import type {Session}  from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";

type AuthCtx = {
    session: Session | null,
    loading: boolean,
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthCtx>({
    session: null,
    loading: true,
    signOut: async () => {}
})

export const AuthProvider = ({children}:{children: React.ReactNode}) => {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

 
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Erro ao sair:', error.message);
  };
    
    return (
        <AuthContext.Provider value={{ session, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);