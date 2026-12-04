import { useAuth } from "../../contexts/AuthContext";


interface NavbarProps {
  userName?: string;
  onLogout?: () => void;
}

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export const Navbar = ({
  userName = 'Usuário'
}: NavbarProps) => {
  const initials = getInitials(userName) || 'U';
  const { signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-fap-navy-900/10 bg-white/95 font-sans backdrop-blur-md">
      {/* Faixa superior alinhada ao tema */}
      <div className="h-1.5 bg-linear-to-r from-fap-navy-950 via-fap-blue to-fap-yellow" />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Marca */}
        <div className="flex items-center gap-3">
          <div className="flex h-14 items-center justify-center">
            <img
              src="cresu.png"
              alt="Cresu"
              className="h-24 w-auto object-contain"
            />
          </div>

          <div className="h-10 w-px bg-fap-navy-900/15" aria-hidden="true" />

          <div className="flex flex-col text-left">
            
            <span className="text-base font-black leading-tight tracking-tight text-fap-navy-950">
              BANCO DE
            </span>
            <span className="text-base font-black leading-tight tracking-tight text-fap-yellow-dark">
              TALENTOS
            </span>
          </div>
        </div>

        {/* Usuário logado + botão Sair */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fap-navy-900 text-xs font-bold tracking-wider text-fap-yellow shadow-sm"
            >
              {initials}
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[11px] leading-none font-medium text-fap-navy-900/55">
                Logado como
              </span>
              <span className="mt-0.5 max-w-36 truncate text-sm font-bold text-fap-navy-950 sm:max-w-56">
                {userName}
              </span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="h-7 w-px bg-fap-navy-900/10"
          />

          <button
            type="button"
            onClick={signOut}
            title="Sair da conta"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-fap-navy-900/15 bg-fap-text/15 px-3.5 py-2 text-xs font-bold tracking-wider text-fap-navy-900 uppercase transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-[0.99]"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
};