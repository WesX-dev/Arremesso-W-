import type { User as FirebaseUser } from '@firebase/auth';
import {
  Check,
  Crown,
  EyeOff,
  Flag,
  Gem,
  Lock,
  LogIn,
  LogOut,
  Receipt,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from './Icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_EMAIL, isAdminUser } from '../firebase';
import {
  CHARACTER_ATTRIBUTE_DEFS,
  DIAMOND_SKIN_KILL_REQUIREMENT,
  GOLD_SKIN_KILL_REQUIREMENT,
  MAX_ATTRIBUTE_LEVEL,
  ZERO_ATTRIBUTE_PEARLS,
  ZERO_CHARACTER_ATTRIBUTES,
} from '../game/attributes';
import {
  formatBrl,
  PROFILE_EFFECTS,
  PROFILE_FRAMES,
  TITLES,
} from '../game/cosmetics';
import { DEATH_EFFECTS, PETS, WEAPONS, getLevelInfo } from '../game/data';
import { getRankFromPoints } from '../game/ranks';
import { sound } from '../game/sound';
import {
  PlayerProgress,
  PlayerReportRecord,
  PurchaseLogEntry,
  ReportStatus,
  WeaponKind,
  WeaponSkinId,
} from '../game/types';
import {
  adminDeleteReport,
  adminFetchAllPlayers,
  adminFetchRecentPurchases,
  adminFetchReports,
  adminUpdatePlayerAccount,
  adminUpdateReportStatus,
  AdminPlayerRecord,
} from '../services/playerCloud';
import { CurrencyCounter, VipBadge } from './CurrencyBadges';
import { AttributePearlIcon } from './GameIcons';
import { RankBadge } from './RankBadge';
import { REPORT_CONTEXT_LABELS, REPORT_REASON_LABELS } from './ReportPlayerModal';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser: FirebaseUser | null;
  authBusy?: boolean;
  onVerifyAdmin: () => void;
  onSignOutAdmin: () => void;
  localProgressTemplate: PlayerProgress;
  onSyncSelfProgress: (updated: PlayerProgress) => void;
  adminUnlockAll: boolean;
  onToggleAdminUnlockAll: (enabled: boolean) => void;
}

type AdminTab = 'players' | 'purchases' | 'reports';

const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pendente',
    badgeClass: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
  },
  reviewed: {
    label: 'Em Análise',
    badgeClass: 'bg-sky-500/20 border-sky-400/45 text-sky-200',
  },
  resolved: {
    label: 'Resolvida',
    badgeClass: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200',
  },
  dismissed: {
    label: 'Descartada',
    badgeClass: 'bg-slate-600/30 border-slate-500/45 text-slate-300',
  },
};

export function AdminPanelModal({
  open,
  onClose,
  firebaseUser,
  authBusy = false,
  onVerifyAdmin,
  onSignOutAdmin,
  localProgressTemplate,
  onSyncSelfProgress,
  adminUnlockAll,
  onToggleAdminUnlockAll,
}: AdminPanelModalProps) {
  const [tab, setTab] = useState<AdminTab>('players');
  const [players, setPlayers] = useState<AdminPlayerRecord[]>([]);
  const [purchases, setPurchases] = useState<PurchaseLogEntry[]>([]);
  const [reports, setReports] = useState<PlayerReportRecord[]>([]);
  const [reportFilter, setReportFilter] = useState<'all' | ReportStatus>('all');
  const [reportNoteDrafts, setReportNoteDrafts] = useState<Record<string, string>>({});
  const [reportBusyId, setReportBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlayerProgress | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [adminKillsWeapon, setAdminKillsWeapon] = useState<WeaponKind>('knife');

  const authorized = isAdminUser(firebaseUser);

  const loadData = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    setFeedback(null);
    try {
      const [allPlayers, recentPurchases, allReports] = await Promise.all([
        adminFetchAllPlayers(localProgressTemplate),
        adminFetchRecentPurchases(),
        adminFetchReports(50).catch(() => [] as PlayerReportRecord[]),
      ]);
      setPlayers(allPlayers);
      setPurchases(recentPurchases);
      setReports(allReports);
      setReportNoteDrafts((prev) => {
        const next = { ...prev };
        for (const r of allReports) {
          if (next[r.id] === undefined) {
            next[r.id] = r.adminNote ?? '';
          }
        }
        return next;
      });
      if (allPlayers.length > 0 && !selectedUid) {
        const selfRec = allPlayers.find((p) => p.uid === firebaseUser?.uid) ?? allPlayers[0]!;
        setSelectedUid(selfRec.uid);
        setDraft(selfRec.progress);
      }
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Erro ao carregar painel administrativo.'
      );
    } finally {
      setLoading(false);
    }
  }, [authorized, firebaseUser?.uid, localProgressTemplate, selectedUid]);

  useEffect(() => {
    if (open && authorized) {
      loadData();
    }
  }, [open, authorized, loadData]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) =>
        p.progress.playerNick.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.uid.toLowerCase().includes(q)
    );
  }, [players, search]);

  const selectedRecord = useMemo(
    () => players.find((p) => p.uid === selectedUid) ?? null,
    [players, selectedUid]
  );

  const totalRevenueBrl = useMemo(
    () => purchases.reduce((sum, item) => sum + item.amountBrl, 0),
    [purchases]
  );

  const pendingReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'pending').length,
    [reports]
  );

  const filteredReports = useMemo(
    () => (reportFilter === 'all' ? reports : reports.filter((r) => r.status === reportFilter)),
    [reports, reportFilter]
  );

  if (!open) return null;

  if (!authorized) {
    return (
      <div
        className="rpg-modal-backdrop z-[70] flex items-center justify-center bg-[#030712]/80 backdrop-blur-md p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Acesso Administrativo ADM"
        onClick={onClose}
      >
        <div
          className="tab-panel-enter w-full max-w-md rpg-modal-shell text-slate-100 rounded-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-4 rpg-modal-header text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="rpg-header-icon w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold">Acesso Exclusivo ADM</h2>
                <p className="text-[11px] text-slate-400 font-mono-num">{ADMIN_EMAIL}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rpg-header-close min-h-[38px] min-w-[38px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="rpg-modal-body p-5 space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              O Painel Administrativo é restrito à conta autorizada{' '}
              <strong className="text-white font-mono-num">{ADMIN_EMAIL}</strong>.
            </p>

            {firebaseUser && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
                Conta verificada atual (<strong>{firebaseUser.email}</strong>) não possui permissão
                administrativa. Saia e entre com a conta ADM autorizada.
              </div>
            )}

            <div className="flex flex-col gap-2">
              {firebaseUser ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    sound.playClick();
                    onSignOutAdmin();
                  }}
                  className="tab-btn-interactive w-full min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Trocar conta verificada
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    sound.playClick();
                    onVerifyAdmin();
                  }}
                  className="tab-btn-interactive w-full min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  {authBusy ? 'Verificando...' : 'Verificar Identidade ADM'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="tab-btn-interactive w-full min-h-[40px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Voltar ao Jogo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectRecord = (rec: AdminPlayerRecord) => {
    sound.playClick();
    setSelectedUid(rec.uid);
    setDraft({ ...rec.progress });
    setFeedback(null);
  };

  const handleSaveChanges = async () => {
    if (!selectedRecord || !draft) return;
    setSaving(true);
    setFeedback(null);
    try {
      const normalized: PlayerProgress = {
        ...draft,
        peakRankPoints: Math.max(draft.peakRankPoints, draft.rankPoints),
      };
      await adminUpdatePlayerAccount(selectedRecord.uid, selectedRecord.email, normalized);
      setPlayers((prev) =>
        prev.map((p) => (p.uid === selectedRecord.uid ? { ...p, progress: normalized } : p))
      );
      if (firebaseUser && selectedRecord.uid === firebaseUser.uid) {
        onSyncSelfProgress(normalized);
      }
      sound.playVipUnlock();
      setFeedback(`Conta "${normalized.playerNick}" atualizada com sucesso no Firebase!`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Falha ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  };

  const handleUnlockEverything = () => {
    if (!draft) return;
    sound.playCoin();
    const curPearls = draft.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;
    const allWeaponKills: Partial<Record<WeaponKind, number>> = { ...(draft.weaponKills ?? {}) };
    const allGoldSkins: Partial<Record<WeaponKind, WeaponSkinId>> = {
      ...(draft.equippedWeaponSkins ?? {}),
    };
    for (const w of WEAPONS) {
      allWeaponKills[w.id] = Math.max(DIAMOND_SKIN_KILL_REQUIREMENT, allWeaponKills[w.id] ?? 0);
      allGoldSkins[w.id] = 'diamond';
    }
    setDraft({
      ...draft,
      vipLevel: 16,
      unlockedWeapons: WEAPONS.map((w) => w.id),
      unlockedGoldenWeapons: WEAPONS.map((w) => w.id),
      unlockedDiamondWeapons: WEAPONS.map((w) => w.id),
      weaponKills: allWeaponKills,
      equippedWeaponSkins: allGoldSkins,
      characterAttributes: {
        attack: MAX_ATTRIBUTE_LEVEL,
        defense: MAX_ATTRIBUTE_LEVEL,
        damage: MAX_ATTRIBUTE_LEVEL,
        aim: MAX_ATTRIBUTE_LEVEL,
      },
      attributePearls: {
        attack: Math.max(50, curPearls.attack),
        defense: Math.max(50, curPearls.defense),
        damage: Math.max(50, curPearls.damage),
        aim: Math.max(50, curPearls.aim),
      },
      unlockedDeathEffects: DEATH_EFFECTS.map((d) => d.id),
      unlockedFrames: PROFILE_FRAMES.map((f) => f.id),
      unlockedProfileEffects: PROFILE_EFFECTS.map((e) => e.id),
      unlockedPets: PETS.map((p) => p.id),
      claimedTitles: TITLES.map((t) => t.id),
    });
  };

  const handleUpdateReport = async (reportId: string, nextStatus: ReportStatus) => {
    setReportBusyId(reportId);
    setFeedback(null);
    const note = (reportNoteDrafts[reportId] ?? '').trim().slice(0, 240);
    try {
      await adminUpdateReportStatus(reportId, nextStatus, note);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, status: nextStatus, adminNote: note, updatedAtMs: Date.now() }
            : r
        )
      );
      sound.playCoin();
      setFeedback(`Denúncia marcada como "${REPORT_STATUS_META[nextStatus].label}".`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Falha ao atualizar denúncia.');
    } finally {
      setReportBusyId(null);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    setReportBusyId(reportId);
    setFeedback(null);
    try {
      await adminDeleteReport(reportId);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      sound.playClick();
      setFeedback('Denúncia excluída.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Falha ao excluir denúncia.');
    } finally {
      setReportBusyId(null);
    }
  };

  return (
    <div
      className="rpg-modal-backdrop z-[70] flex items-end sm:items-center justify-center bg-[#030712]/80 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Painel Administrativo ADM"
      onClick={onClose}
    >
      <div
        className="rpg-modal-shell w-full sm:max-w-5xl text-slate-100 rounded-t-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Admin Header */}
        <div className="px-5 sm:px-6 py-4 rpg-modal-header text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rpg-header-icon w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold truncate">
                Painel Administrativo · Arremesso -W
              </h2>
              <p className="text-xs text-slate-400 font-mono-num truncate flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {ADMIN_EMAIL} · Modo ADM Oculto ·{' '}
                  {adminUnlockAll ? 'Tudo Desbloqueado' : 'Modo Ver Preços'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                loadData();
              }}
              className="rpg-header-close tab-btn-interactive min-h-[40px] min-w-[40px] rounded-xl bg-slate-800/70 hover:bg-slate-700 border border-sky-400/15 text-slate-300 hover:text-white flex items-center justify-center"
              aria-label="Recarregar dados"
              title="Recarregar dados"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="rpg-header-close tab-btn-interactive min-h-[40px] min-w-[40px] rounded-xl bg-slate-800/70 hover:bg-slate-700 border border-sky-400/15 text-slate-300 hover:text-white flex items-center justify-center"
              aria-label="Fechar painel ADM"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin Quick Toggle: Desbloquear Tudo vs Ver Preços */}
        <div className="px-5 sm:px-6 py-2.5 border-b border-sky-400/15 bg-[#071124] flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Desbloquear Tudo na Conta ADM</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              {adminUnlockAll
                ? 'Ativado: todos os itens, armas, pets e cosméticos estão liberados para você.'
                : 'Desativado: exibindo preços reais de todos os itens na Loja (sem alterar sua conta na nuvem).'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={adminUnlockAll}
            onClick={() => {
              sound.playClick();
              onToggleAdminUnlockAll(!adminUnlockAll);
            }}
            className={`tab-btn-interactive min-h-[38px] px-3.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 shrink-0 transition-colors ${
              adminUnlockAll
                ? 'bg-emerald-500/22 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30'
                : 'bg-amber-500/20 border-amber-400/55 text-amber-200 hover:bg-amber-500/30'
            }`}
          >
            <span
              className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors ${
                adminUnlockAll ? 'bg-emerald-400 justify-end' : 'bg-slate-600 justify-start'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-slate-950 shadow-sm" />
            </span>
            <span>{adminUnlockAll ? 'ATIVADO' : 'VER PREÇOS'}</span>
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="rpg-modal-tabs px-5 sm:px-6 pt-3 pb-2.5 border-b border-sky-400/15 flex flex-wrap items-center justify-between gap-3 bg-[#091326]">
          <div className="rpg-tab-rail grid grid-cols-3 gap-1.5 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTab('players');
              }}
              className={`tab-btn-interactive min-h-[38px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'players'
                  ? 'bg-sky-500/22 text-white border border-sky-400/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Users className="w-4 h-4 text-sky-400" />
              <span>Jogadores ({players.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTab('reports');
              }}
              className={`tab-btn-interactive min-h-[38px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'reports'
                  ? 'bg-rose-500/22 text-white border border-rose-400/45 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Flag className="w-4 h-4 text-rose-400" />
              <span>Denúncias ({reports.length})</span>
              {pendingReportsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-black font-mono-num">
                  {pendingReportsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTab('purchases');
              }}
              className={`tab-btn-interactive min-h-[38px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'purchases'
                  ? 'bg-sky-500/22 text-white border border-sky-400/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Receipt className="w-4 h-4 text-emerald-400" />
              <span>Recargas ({purchases.length})</span>
            </button>
          </div>

          <div className="text-xs font-mono-num text-slate-400">
            Receita registrada:{' '}
            <strong className="text-emerald-300">{formatBrl(totalRevenueBrl)}</strong>
          </div>
        </div>

        {/* Body */}
        <div className="rpg-modal-body p-5 sm:p-6 pb-safe">
          {feedback && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                {feedback}
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-xs font-bold text-emerald-300 hover:text-white"
              >
                OK
              </button>
            </div>
          )}

          {tab === 'players' ? (
            <div key="players" className="tab-panel-enter grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Player List */}
              <div className="lg:col-span-5 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por nick, email ou UID..."
                    className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white placeholder:text-slate-500 text-xs sm:text-sm focus:outline-2 focus:outline-sky-400"
                  />
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {filteredPlayers.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#0f1d36] border border-sky-400/15 text-center text-xs text-slate-400">
                      Nenhuma conta encontrada.
                    </div>
                  ) : (
                    filteredPlayers.map((rec) => {
                      const active = rec.uid === selectedUid;
                      return (
                        <button
                          key={rec.uid}
                          type="button"
                          onClick={() => handleSelectRecord(rec)}
                          className={`tab-btn-interactive w-full text-left p-3 rounded-xl border ${
                            active
                              ? 'border-sky-400 bg-sky-500/20 text-white'
                              : 'border-sky-400/15 bg-[#0f1d36] hover:bg-[#142646] text-slate-100'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <RankBadge
                                rankPoints={rec.progress.rankPoints}
                                size={20}
                                animated={false}
                              />
                              <span className="font-display font-bold text-sm truncate">
                                {rec.progress.playerNick}
                              </span>
                            </div>
                            <VipBadge vipLevel={rec.progress.vipLevel} size="xs" />
                          </div>
                          <div className="text-[11px] font-mono-num truncate mt-1 text-slate-400">
                            {rec.email || rec.uid}
                          </div>
                          <div className="text-[11px] font-mono-num mt-1 flex items-center gap-3 text-amber-300">
                            <span>Moedas: {rec.progress.coins}</span>
                            <span className="text-sky-300">W: {rec.progress.wDiamonds}</span>
                            <span className="text-slate-300">
                              Nv.{getLevelInfo(rec.progress.xp).level}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Player Editor */}
              <div className="lg:col-span-7">
                {selectedRecord && draft ? (
                  <div className="p-4 sm:p-5 rounded-2xl border border-sky-400/18 bg-[#0f1d36] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-400/15">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg font-extrabold text-white">
                            {draft.playerNick}
                          </h3>
                          <VipBadge vipLevel={draft.vipLevel} size="sm" />
                        </div>
                        <div className="text-xs font-mono-num text-slate-400">
                          {selectedRecord.email || selectedRecord.uid} ·{' '}
                          {getRankFromPoints(draft.rankPoints).fullName} · Nv.
                          {getLevelInfo(draft.xp).level}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <CurrencyCounter type="coins" value={draft.coins} compact />
                        <CurrencyCounter type="wDiamonds" value={draft.wDiamonds} compact />
                      </div>
                    </div>

                    {/* Quick Admin Grant Presets */}
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Ações Rápidas ADM
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            setDraft({ ...draft, coins: draft.coins + 10000 });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-xs font-bold"
                        >
                          +10.000 Moedas
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            setDraft({ ...draft, wDiamonds: draft.wDiamonds + 1000 });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-xs font-bold"
                        >
                          +1.000 Moedas W
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            setDraft({ ...draft, vipLevel: 16 });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/35 text-yellow-200 text-xs font-bold flex items-center gap-1"
                        >
                          <Crown className="w-3.5 h-3.5" />
                          Definir VIP 16
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            setDraft({
                              ...draft,
                              rankPoints: 4950,
                              peakRankPoints: Math.max(draft.peakRankPoints, 4950),
                            });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-indigo-200 text-xs font-bold"
                        >
                          Campeão I (4950 PDL)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            const cur = draft.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;
                            setDraft({
                              ...draft,
                              attributePearls: {
                                attack: cur.attack + 20,
                                defense: cur.defense + 20,
                                damage: cur.damage + 20,
                                aim: cur.aim + 20,
                              },
                            });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-xs font-bold"
                        >
                          +20 Cada Pérola
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            const targetWeapon = adminKillsWeapon;
                            setDraft({
                              ...draft,
                              unlockedWeapons: Array.from(
                                new Set([...(draft.unlockedWeapons ?? ['knife']), targetWeapon])
                              ),
                              weaponKills: {
                                ...(draft.weaponKills ?? { knife: 0 }),
                                [targetWeapon]: Math.max(
                                  GOLD_SKIN_KILL_REQUIREMENT,
                                  draft.weaponKills?.[targetWeapon] ?? 0
                                ),
                              },
                              unlockedGoldenWeapons: Array.from(
                                new Set([...(draft.unlockedGoldenWeapons ?? []), targetWeapon])
                              ),
                              equippedWeaponSkins: {
                                ...(draft.equippedWeaponSkins ?? {}),
                                [targetWeapon]: 'gold',
                              },
                            });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/45 text-amber-200 text-xs font-bold"
                        >
                          Liberar Skin Ouro ({GOLD_SKIN_KILL_REQUIREMENT} Kills)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playCoin();
                            const targetWeapon = adminKillsWeapon;
                            setDraft({
                              ...draft,
                              unlockedWeapons: Array.from(
                                new Set([...(draft.unlockedWeapons ?? ['knife']), targetWeapon])
                              ),
                              weaponKills: {
                                ...(draft.weaponKills ?? { knife: 0 }),
                                [targetWeapon]: Math.max(
                                  DIAMOND_SKIN_KILL_REQUIREMENT,
                                  draft.weaponKills?.[targetWeapon] ?? 0
                                ),
                              },
                              unlockedGoldenWeapons: Array.from(
                                new Set([...(draft.unlockedGoldenWeapons ?? []), targetWeapon])
                              ),
                              unlockedDiamondWeapons: Array.from(
                                new Set([...(draft.unlockedDiamondWeapons ?? []), targetWeapon])
                              ),
                              equippedWeaponSkins: {
                                ...(draft.equippedWeaponSkins ?? {}),
                                [targetWeapon]: 'diamond',
                              },
                            });
                          }}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/50 text-cyan-100 text-xs font-bold flex items-center gap-1"
                        >
                          <Gem className="w-3.5 h-3.5" />
                          Liberar Diamante ({DIAMOND_SKIN_KILL_REQUIREMENT} Kills)
                        </button>
                        <button
                          type="button"
                          onClick={handleUnlockEverything}
                          className="tab-btn-interactive px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Desbloquear Tudo
                        </button>
                      </div>
                    </div>

                    {/* Numeric Controls */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>Moedas</span>
                        <input
                          type="number"
                          min={0}
                          max={100000000}
                          value={draft.coins}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              coins: Math.max(0, Math.min(100000000, Math.floor(Number(e.target.value) || 0))),
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-sm"
                        />
                      </label>

                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>Moedas W (Diamante)</span>
                        <input
                          type="number"
                          min={0}
                          max={100000000}
                          value={draft.wDiamonds}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              wDiamonds: Math.max(0, Math.min(100000000, Math.floor(Number(e.target.value) || 0))),
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-sm"
                        />
                      </label>

                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>Nível VIP (0 a 16)</span>
                        <input
                          type="number"
                          min={0}
                          max={16}
                          value={draft.vipLevel}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              vipLevel: Math.max(0, Math.min(16, Math.floor(Number(e.target.value) || 0))),
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-sm"
                        />
                      </label>

                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>PDL Ranqueada</span>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          value={draft.rankPoints}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              rankPoints: Math.max(0, Math.min(100000, Math.floor(Number(e.target.value) || 0))),
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-sm"
                        />
                      </label>

                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>XP Total</span>
                        <input
                          type="number"
                          min={0}
                          max={100000000}
                          value={draft.xp}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              xp: Math.max(0, Math.min(100000000, Math.floor(Number(e.target.value) || 0))),
                            })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-sm"
                        />
                      </label>

                      <label className="text-xs font-semibold text-slate-300 space-y-1">
                        <span>Vitórias / Kills</span>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={1000000}
                            value={draft.wins}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                wins: Math.max(0, Math.min(1000000, Math.floor(Number(e.target.value) || 0))),
                              })
                            }
                            aria-label="Vitórias"
                            className="w-full min-h-[40px] px-2 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            max={1000000}
                            value={draft.kills}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                kills: Math.max(0, Math.min(1000000, Math.floor(Number(e.target.value) || 0))),
                              })
                            }
                            aria-label="Kills"
                            className="w-full min-h-[40px] px-2 rounded-xl border border-sky-400/25 bg-[#071022] text-white font-mono-num text-xs"
                          />
                        </div>
                      </label>
                    </div>

                    {/* Character Attributes (0-50), Colored Pearls & Golden Knife Kills */}
                    <div className="pt-3 border-t border-sky-400/15 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Atributos (0–50) &amp; Pérolas Coloridas
                        </span>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-200 font-semibold">
                          <span>
                            Kills Arma (Ouro {GOLD_SKIN_KILL_REQUIREMENT} · Diamante{' '}
                            {DIAMOND_SKIN_KILL_REQUIREMENT}):
                          </span>
                          <select
                            value={adminKillsWeapon}
                            onChange={(e) => setAdminKillsWeapon(e.target.value as WeaponKind)}
                            aria-label="Selecionar arma para editar kills"
                            className="min-h-[34px] px-2 rounded-lg border border-amber-400/35 bg-[#071022] text-amber-100 text-xs font-semibold"
                          >
                            {WEAPONS.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min={0}
                            max={1000000}
                            value={draft.weaponKills?.[adminKillsWeapon] ?? 0}
                            onChange={(e) => {
                              const nextK = Math.max(0, Math.min(1000000, Number(e.target.value) || 0));
                              const unlockedGold = new Set(draft.unlockedGoldenWeapons ?? []);
                              const unlockedDiamond = new Set(draft.unlockedDiamondWeapons ?? []);
                              if (nextK >= GOLD_SKIN_KILL_REQUIREMENT) {
                                unlockedGold.add(adminKillsWeapon);
                              }
                              if (nextK >= DIAMOND_SKIN_KILL_REQUIREMENT) {
                                unlockedDiamond.add(adminKillsWeapon);
                              }
                              setDraft({
                                ...draft,
                                weaponKills: {
                                  ...(draft.weaponKills ?? { knife: 0 }),
                                  [adminKillsWeapon]: nextK,
                                },
                                unlockedGoldenWeapons: Array.from(unlockedGold),
                                unlockedDiamondWeapons: Array.from(unlockedDiamond),
                              });
                            }}
                            className="w-24 min-h-[34px] px-2 rounded-lg border border-amber-400/35 bg-[#071022] text-amber-200 font-mono-num text-xs"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {CHARACTER_ATTRIBUTE_DEFS.map((def) => {
                          const attrs = draft.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES;
                          const pearls = draft.attributePearls ?? ZERO_ATTRIBUTE_PEARLS;
                          return (
                            <div
                              key={def.id}
                              className={`p-2.5 rounded-xl border ${def.borderClass} bg-[#071022] space-y-1.5`}
                            >
                              <div className="flex items-center gap-1.5">
                                <AttributePearlIcon attributeId={def.id} size={18} />
                                <span className={`text-xs font-bold ${def.textClass}`}>
                                  {def.name}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <label className="text-[10px] text-slate-400">
                                  Nível
                                  <input
                                    type="number"
                                    min={0}
                                    max={MAX_ATTRIBUTE_LEVEL}
                                    value={attrs[def.id] ?? 0}
                                    onChange={(e) =>
                                      setDraft({
                                        ...draft,
                                        characterAttributes: {
                                          ...attrs,
                                          [def.id]: Math.max(
                                            0,
                                            Math.min(
                                              MAX_ATTRIBUTE_LEVEL,
                                              Number(e.target.value) || 0
                                            )
                                          ),
                                        },
                                      })
                                    }
                                    className="mt-0.5 w-full min-h-[32px] px-1.5 rounded-lg border border-sky-400/20 bg-[#0d1a33] text-white font-mono-num text-xs"
                                  />
                                </label>
                                <label className="text-[10px] text-slate-400">
                                  Pérolas
                                  <input
                                    type="number"
                                    min={0}
                                    max={99999}
                                    value={pearls[def.id] ?? 0}
                                    onChange={(e) =>
                                      setDraft({
                                        ...draft,
                                        attributePearls: {
                                          ...pearls,
                                          [def.id]: Math.max(
                                            0,
                                            Math.min(99999, Number(e.target.value) || 0)
                                          ),
                                        },
                                      })
                                    }
                                    className="mt-0.5 w-full min-h-[32px] px-1.5 rounded-lg border border-sky-400/20 bg-[#0d1a33] text-white font-mono-num text-xs"
                                  />
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveChanges}
                        className="tab-btn-interactive min-h-[44px] px-5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 text-sm font-extrabold flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Salvando...' : 'Salvar Alterações na Conta'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl border border-sky-400/15 bg-[#0f1d36] text-center text-sm text-slate-400">
                    Selecione um jogador à esquerda para gerenciar recursos, VIP, Elo e desbloqueios.
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'reports' ? (
            <div key="reports" className="tab-panel-enter space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: `Todas (${reports.length})` },
                      {
                        id: 'pending',
                        label: `Pendentes (${reports.filter((r) => r.status === 'pending').length})`,
                      },
                      {
                        id: 'reviewed',
                        label: `Em Análise (${reports.filter((r) => r.status === 'reviewed').length})`,
                      },
                      {
                        id: 'resolved',
                        label: `Resolvidas (${reports.filter((r) => r.status === 'resolved').length})`,
                      },
                      {
                        id: 'dismissed',
                        label: `Descartadas (${reports.filter((r) => r.status === 'dismissed').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setReportFilter(f.id);
                      }}
                      className={`tab-btn-interactive min-h-[34px] px-3 rounded-lg text-xs font-bold border ${
                        reportFilter === f.id
                          ? 'bg-sky-500/22 border-sky-400/50 text-white'
                          : 'bg-[#081327] border-sky-400/18 text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReports.length === 0 ? (
                <div className="p-8 rounded-2xl border border-sky-400/15 bg-[#0f1d36] text-center text-sm text-slate-400">
                  Nenhuma denúncia encontrada neste filtro.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredReports.map((rep) => {
                    const statusMeta = REPORT_STATUS_META[rep.status];
                    const busy = reportBusyId === rep.id;
                    return (
                      <div
                        key={rep.id}
                        className="p-4 rounded-2xl border border-sky-400/18 bg-[#0f1d36] space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${statusMeta.badgeClass}`}
                              >
                                {statusMeta.label}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-rose-500/16 border border-rose-400/35 text-rose-200 text-[11px] font-bold">
                                {REPORT_REASON_LABELS[rep.reason]}
                              </span>
                              <span className="text-[11px] font-mono-num text-slate-400">
                                {REPORT_CONTEXT_LABELS[rep.context]} ·{' '}
                                {rep.createdAtMs
                                  ? new Date(rep.createdAtMs).toLocaleString('pt-BR')
                                  : 'Recente'}
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm text-slate-200">
                              Denunciado:{' '}
                              <strong className="text-rose-200">{rep.reportedNick}</strong>{' '}
                              {rep.reportedUid && (
                                <span className="text-[11px] font-mono-num text-slate-500">
                                  ({rep.reportedUid.slice(0, 12)})
                                </span>
                              )}{' '}
                              · Por: <strong className="text-sky-200">{rep.reporterNick}</strong>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteReport(rep.id)}
                            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/24 border border-rose-400/30 text-rose-300 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                            title="Excluir denúncia"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Excluir
                          </button>
                        </div>

                        {rep.details && (
                          <div className="p-2.5 rounded-xl bg-[#071022] border border-sky-400/15 text-xs text-slate-200 whitespace-pre-wrap break-words">
                            {rep.details}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            value={reportNoteDrafts[rep.id] ?? ''}
                            onChange={(e) =>
                              setReportNoteDrafts((prev) => ({
                                ...prev,
                                [rep.id]: e.target.value.slice(0, 240),
                              }))
                            }
                            maxLength={240}
                            placeholder="Nota interna da moderação (opcional)..."
                            className="flex-1 min-h-[36px] px-3 rounded-xl border border-sky-400/20 bg-[#071022] text-xs text-white placeholder:text-slate-500"
                          />
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleUpdateReport(rep.id, 'reviewed')}
                              className="tab-btn-interactive min-h-[36px] px-3 rounded-xl bg-sky-500/18 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-bold disabled:opacity-50"
                            >
                              Em Análise
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleUpdateReport(rep.id, 'resolved')}
                              className="tab-btn-interactive min-h-[36px] px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200 text-xs font-bold disabled:opacity-50"
                            >
                              Resolver
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleUpdateReport(rep.id, 'dismissed')}
                              className="tab-btn-interactive min-h-[36px] px-3 rounded-xl bg-slate-700/60 hover:bg-slate-600/70 border border-slate-500/40 text-slate-200 text-xs font-bold disabled:opacity-50"
                            >
                              Descartar
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div key="purchases" className="tab-panel-enter space-y-3">
              {purchases.length === 0 ? (
                <div className="p-8 rounded-2xl border border-sky-400/15 bg-[#0f1d36] text-center text-sm text-slate-400">
                  Nenhuma recarga em dinheiro real (R$) registrada ainda.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-sky-400/15 bg-[#0f1d36]">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#081226] border-b border-sky-400/15 text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-bold">Jogador</th>
                        <th className="px-4 py-3 font-bold">Pacote</th>
                        <th className="px-4 py-3 font-bold">Valor (R$)</th>
                        <th className="px-4 py-3 font-bold">Itens</th>
                        <th className="px-4 py-3 font-bold">Método</th>
                        <th className="px-4 py-3 font-bold">VIP</th>
                        <th className="px-4 py-3 font-bold">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-400/10">
                      {purchases.map((p) => (
                        <tr key={p.id} className="hover:bg-sky-500/8">
                          <td className="px-4 py-3 font-semibold text-white">{p.nick}</td>
                          <td className="px-4 py-3 text-slate-300">{p.label}</td>
                          <td className="px-4 py-3 font-mono-num font-bold text-emerald-300">
                            {formatBrl(p.amountBrl)}
                          </td>
                          <td className="px-4 py-3 font-mono-num font-bold text-sky-300 whitespace-nowrap">
                            {p.wDiamondsGranted > 0 ? `+${p.wDiamondsGranted} W` : ''}
                            {p.wDiamondsGranted > 0 && (p.keysGranted ?? 0) > 0 ? ' · ' : ''}
                            {(p.keysGranted ?? 0) > 0 ? (
                              <span className="text-amber-300">+{p.keysGranted} Chaves</span>
                            ) : p.wDiamondsGranted === 0 ? (
                              '—'
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-300 uppercase font-mono-num">
                            {p.paymentMethod ?? 'pix'}
                          </td>
                          <td className="px-4 py-3 font-mono-num text-slate-300 whitespace-nowrap">
                            VIP {p.vipLevelBefore} → VIP {p.vipLevelAfter}
                          </td>
                          <td className="px-4 py-3 font-mono-num text-xs text-slate-400 whitespace-nowrap">
                            {p.createdAtMs
                              ? new Date(p.createdAtMs).toLocaleString('pt-BR')
                              : 'Recente'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
