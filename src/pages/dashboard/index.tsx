import { useAuth } from "../../contexts/AuthContext";

export const DashboardPage = () => {
    const { session, loading, signOut } = useAuth();
    loading && <div>Loading...</div>
    return (
        <div>
            <div className="p-8">
                <p>Logado como {session?.user.role}</p>
                <p>Logado como {session?.user.email}</p>
                <button
                    onClick={signOut}
                    className="mt-4 cursor-pointer rounded-full bg-fap-yellow px-6 py-2 font-semibold tracking-widest text-fap-navy-900 transition hover:bg-fap-yellow-dark"
                >
                    SAIR
                </button>
            </div>
        </div>
    )

}