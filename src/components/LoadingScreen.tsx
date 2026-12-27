import type { User as FirebaseUser } from '@firebase/auth';
import { UserRound } from './Icons';
import { useState } from 'react';
import { GAME_VERSION } from '../game/version';
import { BrandCrestIcon } from './BrandLogo';

interface LoadingScreenProps {
  firebaseUser: FirebaseUser | null;
  authBusy: boolean;
  onSignInGoogle: () => Promise<boolean>;
  onComplete: () => void;
}

function GoogleLogoMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" className="shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

/**
 * Instant, lightweight Start & Login Screen (never blocks on heavy image preloads).
 * Lets players enter immediately with Google Account or as Guest, with the current
 * game version clearly displayed at the very top.
 */
export function LoadingScreen({
  firebaseUser,
  authBusy,
  onSignInGoogle,
  onComplete,
}: LoadingScreenProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<string | null>(null);

  const enterLobby = () => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 150);
  };

  const handleGoogleEnter = async () => {
    setLoginFeedback(null);
    if (firebaseUser) {
      enterLobby();
      return;
    }
    const ok = await onSignInGoogle();
    if (ok) {
      enterLobby();
    } else {
      setLoginFeedback('Login Google cancelado ou bloqueado. Você pode tentar novamente ou entrar como convidado.');
    }
  };

  const handleGuestEnter = () => {
    setLoginFeedback(null);
    enterLobby();
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#050811] px-5 pt-safe pb-safe transition-opacity duration-200 overflow-y-auto ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle fiery-obsidian radial spotlight matching the new W+Arrow logo */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 74% 52% at 50% 34%, rgba(249, 115, 22, 0.16), rgba(5, 8, 17, 0.98) 70%)',
        }}
      />

      {/* Top Version Bar (Parte superior de cima) */}
      <header className="relative z-10 w-full max-w-md mx-auto pt-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d1322]/90 border border-orange-400/30 font-mono-num text-[11px] font-bold text-orange-200 tracking-wide">
          Versão {GAME_VERSION}
        </span>
        <span className="text-[11px] font-semibold text-slate-400">
          Duelos Balísticos
        </span>
      </header>

      {/* Center Brand Showcase & Login Actions */}
      <main className="relative z-10 w-full max-w-sm mx-auto my-auto py-6 flex flex-col items-center text-center gap-6">
        <div className="flex flex-col items-center gap-3.5">
          <div className="p-1.5 rounded-[26px] bg-gradient-to-b from-orange-400/35 to-slate-900/80 shadow-[0_18px_48px_rgba(249,115,22,0.25)]">
            <BrandCrestIcon size={96} />
          </div>
          <div>
            <h1
              className="font-display text-3xl sm:text-4xl font-black tracking-wider text-white uppercase"
              style={{ textShadow: '0 2.5px 0 #ea580c' }}
            >
              ARREMESSO-W
            </h1>
            <p className="text-xs sm:text-sm text-slate-300/90 font-medium mt-1.5">
              Escolha como deseja entrar na arena
            </p>
          </div>
        </div>

        {/* Auth Choice Card */}
        <div className="w-full rounded-3xl border border-white/10 bg-[#0b1120]/95 p-4 sm:p-5 space-y-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {/* Option 1: Google Account */}
          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleEnter}
            className="tab-btn-interactive w-full min-h-[52px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 active:scale-[0.98] disabled:opacity-60 text-slate-950 font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg whitespace-nowrap"
          >
            <GoogleLogoMark />
            <span className="truncate">
              {authBusy
                ? 'Conectando Google...'
                : firebaseUser
                ? `Continuar (${firebaseUser.displayName || firebaseUser.email || 'Google'})`
                : 'Entrar com Conta do Google'}
            </span>
          </button>

          {/* Option 2: Guest */}
          <button
            type="button"
            disabled={authBusy}
            onClick={handleGuestEnter}
            className="tab-btn-interactive w-full min-h-[52px] px-4 py-3 rounded-2xl bg-gradient-to-b from-orange-500 to-orange-600 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 text-white font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(249,115,22,0.3)] whitespace-nowrap"
          >
            <UserRound className="w-5 h-5 shrink-0" />
            <span>Entrar como Convidado</span>
          </button>

          {loginFeedback && (
            <p className="text-[11px] text-amber-200/95 bg-amber-500/12 border border-amber-400/30 rounded-xl px-3 py-2 leading-snug text-left">
              {loginFeedback}
            </p>
          )}

          <p className="text-[11px] text-slate-400 leading-relaxed pt-0.5">
            {firebaseUser
              ? 'Conta Google conectada — seu progresso, armas, pets e Elo sincronizam na nuvem.'
              : 'Com o Google seu progresso fica salvo na nuvem. Como convidado, você joga na hora com salvamento local.'}
          </p>
        </div>
      </main>

      {/* Subtle Bottom Footer */}
      <footer className="relative z-10 w-full max-w-md mx-auto pb-2 text-center text-[11px] text-slate-500">
        Arremesso-W · Otimizado para Mobile
      </footer>
    </div>
  );
}
