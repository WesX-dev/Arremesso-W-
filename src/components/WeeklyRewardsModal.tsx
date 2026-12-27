import { CalendarDays, Check, Clock, Lock, Sparkles, X } from './Icons';
import { useEffect, useState } from 'react';
import { sound } from '../game/sound';
import { PlayerProgress, WeeklyRewardDayIndex } from '../game/types';
import {
  WEEKLY_DUPLICATE_WEAPON_FALLBACK,
  WeeklyRewardDayStatus,
  formatWeeklyCountdown,
  getWeeklyRewardsSnapshot,
} from '../game/weeklyRewards';
import { WeaponPreview } from './CharacterAvatar';
import { GoldCoinIcon, WDiamondIcon } from './CurrencyBadges';
import { AttributePearlIcon } from './GameIcons';

interface WeeklyRewardsModalProps {
  open: boolean;
  progress: PlayerProgress;
  onClose: () => void;
  onClaimDay: (dayIndex: WeeklyRewardDayIndex) => void;
}

function getRarityStyle(rarity: string): {
  label: string;
  accentText: string;
  borderClass: string;
  bgClass: string;
} {
  if (rarity === 'epic') {
    return {
      label: 'ÉPICA',
      accentText: 'text-fuchsia-300',
      borderClass: 'border-fuchsia-400/55',
      bgClass: 'from-fuchsia-950/70 via-[#1a1036] to-[#0a1328]',
    };
  }
  return {
    label: 'RARA',
    accentText: 'text-sky-300',
    borderClass: 'border-sky-400/55',
    bgClass: 'from-sky-950/70 via-[#0d1f3d] to-[#0a1328]',
  };
}

export function WeeklyRewardsModal({
  open,
  progress,
  onClose,
  onClaimDay,
}: WeeklyRewardsModalProps) {
  const [now, setNow] = useState(() => Date.now());
  const [recentClaimDay, setRecentClaimDay] = useState<WeeklyRewardDayIndex | null>(null);

  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  const snap = getWeeklyRewardsSnapshot(progress, now);
  const rarityStyle = getRarityStyle(snap.featuredWeapon.rarity);
  const nextRarityLabel = snap.nextWeekWeapon.rarity === 'epic' ? 'Épica' : 'Rara';

  const handleClaim = (day: WeeklyRewardDayStatus) => {
    if (!day.canClaim) return;
    sound.playClick();
    setRecentClaimDay(day.dayIndex);
    onClaimDay(day.dayIndex);
    window.setTimeout(() => {
      setRecentClaimDay((cur) => (cur === day.dayIndex ? null : cur));
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#020612]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Recompensa Semanal"
    >
      <div className="relative w-full max-w-3xl max-h-[92dvh] rounded-2xl border border-amber-400/35 bg-gradient-to-b from-[#0d1b36] via-[#091328] to-[#060d1c] shadow-[0_24px_70px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 sm:px-5 py-3 border-b border-sky-400/18 bg-[#071124]/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/25 to-orange-600/25 border border-amber-400/45 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-black text-white tracking-tight truncate">
                Recompensa Semanal
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-300">
                <span>Segunda a Sexta</span>
                <span className="inline-flex items-center gap-1 font-mono-num text-amber-300 font-bold">
                  <Clock className="w-3 h-3" />
                  Nova arma em {formatWeeklyCountdown(snap.remainingMs)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-[#0e1f3f] hover:bg-[#163060] border border-sky-400/25 text-slate-200 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Fechar Recompensa Semanal"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto apk-thin-scroll p-3.5 sm:p-5 space-y-4">
          {/* Featured Friday Weapon Spotlight */}
          <section
            className={`relative rounded-2xl border ${rarityStyle.borderClass} bg-gradient-to-r ${rarityStyle.bgClass} p-3.5 sm:p-4 overflow-hidden`}
          >
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#060e20]/85 border border-white/15 flex items-center justify-center shrink-0 shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
                <WeaponPreview weaponKind={snap.featuredWeapon.id} size={86} zoom={1.14} />
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] font-extrabold uppercase tracking-wider">
                  <span className={rarityStyle.accentText}>
                    Prêmio de Sexta · {rarityStyle.label}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-amber-300 font-mono-num">
                    {snap.claimedCount}/5 coletadas
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-2xl font-black text-white mt-0.5 leading-tight">
                  {snap.featuredWeapon.name}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Peso: {snap.featuredWeapon.weightLabel} · Resgate grátis na Sexta-feira desta semana!
                </p>

                <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs font-mono-num">
                  <span className="text-amber-200 font-bold">
                    Dano base: {snap.featuredWeapon.damage}
                  </span>
                  <span className="text-sky-200 font-semibold">
                    Tiro: {snap.featuredWeapon.alignToVelocity ? 'Direcional' : 'Giratório'}
                  </span>
                  <span className="text-slate-400">
                    Próx. semana: {snap.nextWeekWeapon.name} ({nextRarityLabel})
                  </span>
                </div>
              </div>
            </div>
          </section>

          {snap.isWeekendCatchup && snap.claimableCount > 0 && (
            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-100 flex items-center justify-between gap-2">
              <span className="font-semibold">
                Prorrogação de Fim de Semana: resgate os dias pendentes de Segunda a Sexta antes da virada!
              </span>
            </div>
          )}

          {/* 5-Day Mon–Fri Track */}
          <section aria-label="Recompensas de Segunda a Sexta">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {snap.days.map((day) => {
                const isFriday = day.dayIndex === 4;
                const justClaimed = recentClaimDay === day.dayIndex;
                return (
                  <div
                    key={day.dayIndex}
                    className={`relative rounded-xl border p-2.5 sm:p-3 flex flex-col justify-between gap-2 transition-all ${
                      isFriday ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      day.claimed
                        ? 'border-emerald-400/40 bg-emerald-950/25'
                        : day.canClaim
                        ? isFriday
                          ? 'border-fuchsia-400/70 bg-gradient-to-b from-fuchsia-950/45 to-[#0b1730] shadow-[0_0_24px_rgba(217,70,239,0.22)]'
                          : 'border-amber-400/70 bg-gradient-to-b from-amber-950/35 to-[#0b1730] shadow-[0_0_20px_rgba(251,191,36,0.16)]'
                        : 'border-sky-400/18 bg-[#081226]/90 opacity-75'
                    }`}
                  >
                    {/* Top Weekday Header */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-display text-xs font-black tracking-wider ${
                          day.isToday
                            ? 'text-amber-300'
                            : day.claimed
                            ? 'text-emerald-300'
                            : 'text-slate-300'
                        }`}
                      >
                        {day.shortLabel}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {day.isToday ? 'Hoje' : `Dia ${day.dayIndex + 1}`}
                      </span>
                    </div>

                    {/* Reward Visual */}
                    <div className="my-1 flex flex-col items-center justify-center min-h-[72px] text-center">
                      {day.kind === 'coins' && (
                        <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center">
                          <GoldCoinIcon size={30} />
                        </div>
                      )}
                      {day.kind === 'xp' && (
                        <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center font-display text-base font-black text-sky-200">
                          XP
                        </div>
                      )}
                      {day.kind === 'pearls' && (
                        <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-400/35 grid grid-cols-2 place-items-center p-1.5">
                          <AttributePearlIcon attributeId="attack" size={16} />
                          <AttributePearlIcon attributeId="defense" size={16} />
                          <AttributePearlIcon attributeId="damage" size={16} />
                          <AttributePearlIcon attributeId="aim" size={16} />
                        </div>
                      )}
                      {day.kind === 'wDiamonds' && (
                        <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
                          <WDiamondIcon size={30} />
                        </div>
                      )}
                      {day.kind === 'weapon' && day.weaponId && (
                        <div className="w-14 h-14 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/45 flex items-center justify-center">
                          <WeaponPreview weaponKind={day.weaponId} size={50} zoom={1.12} />
                        </div>
                      )}

                      <div className="mt-2 font-display text-xs sm:text-[13px] font-extrabold text-white leading-tight">
                        {day.title}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
                        {day.alreadyOwnedWeapon && !day.claimed
                          ? `Já possui: +${WEEKLY_DUPLICATE_WEAPON_FALLBACK.coins} Ouro e +${WEEKLY_DUPLICATE_WEAPON_FALLBACK.wDiamonds} W`
                          : day.subtitle}
                      </div>
                    </div>

                    {/* Action Button */}
                    {day.claimed ? (
                      <div className="min-h-[34px] rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-emerald-200 text-[11px] font-extrabold flex items-center justify-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>{justClaimed ? 'Resgatado!' : 'Coletado'}</span>
                      </div>
                    ) : day.canClaim ? (
                      <button
                        type="button"
                        onClick={() => handleClaim(day)}
                        className={`tab-btn-interactive min-h-[34px] w-full rounded-lg font-display text-xs font-black tracking-wide flex items-center justify-center gap-1 cursor-pointer ${
                          isFriday
                            ? 'bg-gradient-to-r from-fuchsia-400 via-amber-300 to-amber-400 text-slate-950 shadow-[0_6px_18px_rgba(232,121,249,0.35)]'
                            : 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 shadow-[0_4px_14px_rgba(251,191,36,0.3)]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Coletar</span>
                      </button>
                    ) : (
                      <div className="min-h-[34px] rounded-lg bg-slate-900/80 border border-slate-700/70 text-slate-400 text-[11px] font-bold flex items-center justify-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>{day.shortLabel}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer note */}
        <footer className="shrink-0 px-4 sm:px-5 py-2.5 border-t border-sky-400/14 bg-[#060f20] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>Toda segunda-feira o calendário reinicia com uma nova arma Épica ou Rara.</span>
          <span className="font-mono-num text-sky-300 font-bold">
            Semana #{snap.weekNumber}
          </span>
        </footer>
      </div>
    </div>
  );
}
