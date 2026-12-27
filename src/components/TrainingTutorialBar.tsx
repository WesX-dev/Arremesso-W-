import { Check, X } from './Icons';
import { memo } from 'react';
import { sound } from '../game/sound';

interface TrainingTutorialBarProps {
  shots: number;
  hits: number;
  dummyMode: 'target' | 'bot';
  onDismiss: () => void;
}

export const TrainingTutorialBar = memo(function TrainingTutorialBar({
  shots,
  hits,
  dummyMode,
  onDismiss,
}: TrainingTutorialBarProps) {
  const step1Done = shots > 0;
  const step2Done = hits > 0;
  const step3Done = dummyMode === 'bot';
  const allDone = step1Done && step2Done && step3Done;

  const tasks = [
    { label: '1. Arremesse no alvo', done: step1Done },
    { label: '2. Acerte 1 tiro', done: step2Done },
    { label: '3. Ative o BOT', done: step3Done },
  ];

  return (
    <div
      className="pointer-events-auto fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-20 max-w-[96vw] flex items-center gap-2 sm:gap-3 px-3 py-1.5 rounded-xl bg-[#071124]/88 backdrop-blur-md border border-sky-400/30 shadow-[0_6px_18px_rgba(2,6,23,0.45)]"
      role="status"
      aria-label="Checklist do tutorial de treino"
    >
      <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
        {allDone ? (
          <span className="text-xs font-display font-extrabold text-emerald-300 whitespace-nowrap flex items-center gap-1">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            Treino concluído! Você está pronto para duelar.
          </span>
        ) : (
          tasks.map((t) => (
            <span
              key={t.label}
              className={`text-[11px] font-semibold whitespace-nowrap flex items-center gap-1 ${
                t.done ? 'text-emerald-300 line-through opacity-80' : 'text-slate-100'
              }`}
            >
              {t.done && <Check className="w-3 h-3 stroke-[3] shrink-0" />}
              {t.label}
            </span>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onDismiss();
        }}
        className="shrink-0 min-h-[26px] px-2 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-100 flex items-center gap-1 whitespace-nowrap"
        aria-label={allDone ? 'Concluir tutorial' : 'Fechar dica'}
      >
        {allDone ? 'Concluir' : <X className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
});
