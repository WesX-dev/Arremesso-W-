import { AlertTriangle, Ban, CheckCircle2, Flag, LogIn, ShieldAlert, X } from './Icons';
import { useEffect, useState } from 'react';
import { sound } from '../game/sound';
import { ReportContext, ReportReasonId } from '../game/types';

export interface ReportTarget {
  uid?: string;
  clientId?: string;
  nick: string;
  context: ReportContext;
  prefillDetails?: string;
}

export const REPORT_REASON_OPTIONS: Array<{
  id: ReportReasonId;
  label: string;
  hint: string;
}> = [
  {
    id: 'cheating',
    label: 'Hack / Trapaça',
    hint: 'Uso de scripts, mira automática ou abuso de bugs.',
  },
  {
    id: 'offensive_language',
    label: 'Linguagem Ofensiva',
    hint: 'Xingamentos, discurso de ódio ou ofensas no chat.',
  },
  {
    id: 'harassment',
    label: 'Assédio / Perseguição',
    hint: 'Ameaças, perseguição ou comportamento tóxico repetido.',
  },
  {
    id: 'inappropriate_nick',
    label: 'Nick Impróprio',
    hint: 'Nome de jogador ofensivo ou inadequado.',
  },
  {
    id: 'match_sabotage',
    label: 'Sabotagem de Partida',
    hint: 'Entregar partida propositalmente ou atrapalhar aliados.',
  },
  {
    id: 'spam',
    label: 'Spam / Golpe',
    hint: 'Flood no chat, links suspeitos ou tentativa de golpe.',
  },
];

export const REPORT_REASON_LABELS: Record<ReportReasonId, string> = {
  cheating: 'Hack / Trapaça',
  offensive_language: 'Linguagem Ofensiva',
  harassment: 'Assédio / Perseguição',
  inappropriate_nick: 'Nick Impróprio',
  match_sabotage: 'Sabotagem de Partida',
  spam: 'Spam / Golpe',
};

export const REPORT_CONTEXT_LABELS: Record<ReportContext, string> = {
  profile: 'Perfil',
  chat: 'Chat Global',
  room: 'Sala Online',
  match: 'Partida',
};

interface ReportPlayerModalProps {
  target: ReportTarget | null;
  isSignedIn: boolean;
  isAlreadyBlocked: boolean;
  onClose: () => void;
  onSignInGoogle: () => void;
  onSubmitReport: (payload: {
    target: ReportTarget;
    reason: ReportReasonId;
    details: string;
    alsoBlock: boolean;
  }) => Promise<void>;
}

export function ReportPlayerModal({
  target,
  isSignedIn,
  isAlreadyBlocked,
  onClose,
  onSignInGoogle,
  onSubmitReport,
}: ReportPlayerModalProps) {
  const [reason, setReason] = useState<ReportReasonId>('offensive_language');
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (target) {
      setReason(target.context === 'chat' ? 'offensive_language' : 'cheating');
      setDetails(target.prefillDetails ?? '');
      setAlsoBlock(!isAlreadyBlocked);
      setSubmitting(false);
      setErrorMsg(null);
      setSent(false);
    }
  }, [target, isAlreadyBlocked]);

  if (!target) return null;

  const handleSubmit = async () => {
    if (submitting || sent) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmitReport({
        target,
        reason,
        details: details.trim().slice(0, 400),
        alsoBlock: alsoBlock && !isAlreadyBlocked,
      });
      sound.playCoin();
      setSent(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível enviar a denúncia.';
      setErrorMsg(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Permissão negada. Faça login com uma conta Google verificada para enviar denúncias.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="rpg-modal-backdrop z-[75] flex items-end sm:items-center justify-center bg-[#030712]/85 backdrop-blur-md p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Reportar ${target.nick}`}
      onClick={onClose}
    >
      <div
        className="rpg-modal-shell tab-panel-enter w-full sm:max-w-lg text-slate-100 rounded-t-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rpg-handle-bar sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-rose-400/35" />
        </div>

        {/* Header */}
        <div className="rpg-modal-header px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-rose-500/18 border border-rose-400/40 text-rose-300 flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate">
                Reportar Jogador
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Alvo: <strong className="text-rose-200">{target.nick}</strong> ·{' '}
                {REPORT_CONTEXT_LABELS[target.context]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive min-h-[40px] min-w-[40px] rounded-xl bg-[#101f3a] hover:bg-[#172b4f] border border-sky-400/20 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Fechar janela de denúncia"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="rpg-modal-body p-5 space-y-4 pb-safe">
          {sent ? (
            <div className="p-6 rounded-2xl bg-emerald-500/12 border border-emerald-400/35 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="font-display text-lg font-extrabold text-white">
                Denúncia Enviada!
              </div>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                Sua denúncia contra <strong>{target.nick}</strong> foi registrada para análise da
                equipe de moderação.
                {alsoBlock && !isAlreadyBlocked
                  ? ' O jogador também foi bloqueado na sua conta.'
                  : ''}
              </p>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="tab-btn-interactive min-h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm"
              >
                Concluir
              </button>
            </div>
          ) : !isSignedIn ? (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-400/35 space-y-3 text-center">
              <div className="w-11 h-11 mx-auto rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="font-display text-base font-extrabold text-white">
                Entre com o Google para Reportar
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Para evitar denúncias falsas ou spam, é necessário estar conectado com uma conta
                Google verificada.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onSignInGoogle();
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  Entrar com Google
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-[#101f3a] border border-sky-400/20 text-slate-200 font-semibold text-xs sm:text-sm"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  Selecione o Motivo
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {REPORT_REASON_OPTIONS.map((opt) => {
                    const active = reason === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setReason(opt.id);
                        }}
                        className={`tab-btn-interactive p-3 rounded-xl border text-left transition-colors ${
                          active
                            ? 'bg-rose-500/18 border-rose-400/65 text-white shadow-sm'
                            : 'bg-[#081327] border-sky-400/18 text-slate-300 hover:border-sky-400/40'
                        }`}
                      >
                        <div className="text-xs font-extrabold leading-tight">{opt.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="report-details" className="font-bold text-slate-300">
                    Detalhes (opcional)
                  </label>
                  <span className="font-mono-num text-[11px] text-slate-500">
                    {details.length}/400
                  </span>
                </div>
                <textarea
                  id="report-details"
                  value={details}
                  onChange={(e) => setDetails(e.target.value.slice(0, 400))}
                  rows={3}
                  maxLength={400}
                  placeholder="Descreva brevemente o que aconteceu..."
                  className="w-full p-3 rounded-xl bg-[#060f21] border border-sky-400/25 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-2 focus:outline-rose-400 resize-none"
                />
              </div>

              {!isAlreadyBlocked && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#081327] border border-sky-400/18 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={alsoBlock}
                    onChange={(e) => setAlsoBlock(e.target.checked)}
                    className="w-4 h-4 accent-rose-500 rounded"
                  />
                  <div className="flex items-center gap-1.5 text-xs text-slate-200 font-semibold">
                    <Ban className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>Também bloquear {target.nick} (oculta chat e convites)</span>
                  </div>
                </label>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-sky-400/15">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-[#101f3a] hover:bg-[#172b4f] border border-sky-400/20 text-slate-200 text-xs sm:text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="tab-btn-interactive min-h-[42px] px-5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Flag className="w-4 h-4" />
                  {submitting ? 'Enviando...' : 'Enviar Denúncia'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
