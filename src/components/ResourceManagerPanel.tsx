import { CheckCircle2, Download, HardDrive, Loader2, Sparkles, Swords, Trash2, Image as ImageIcon, Frame } from './Icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ASSET_PACKS,
  AssetPackId,
  clearAllAssetPacks,
  clearAssetPack,
  DeviceStorageSummary,
  downloadAllAssetPacks,
  downloadAssetPack,
  formatBytes,
  getAssetPacksStatus,
} from '../game/assetPacks';
import { sound } from '../game/sound';

const PACK_ICONS: Record<AssetPackId, typeof Swords> = {
  weapons: Swords,
  frames_titles: Frame,
  badges_emojis: Sparkles,
  backdrops: ImageIcon,
};

interface ActiveProgress {
  packId: AssetPackId | 'all';
  done: number;
  total: number;
  pct: number;
}

export function ResourceManagerPanel() {
  const [summary, setSummary] = useState<DeviceStorageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<ActiveProgress | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    const next = await getAssetPacksStatus();
    setSummary(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      abortRef.current?.abort();
    };
  }, [refresh]);

  const handleDownloadPack = async (packId: AssetPackId) => {
    if (active) return;
    sound.playClick();
    setNotice(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const pack = ASSET_PACKS.find((p) => p.id === packId);
    const total = pack?.urls.length ?? 1;
    setActive({ packId, done: 0, total, pct: 0 });
    try {
      const res = await downloadAssetPack(
        packId,
        (done, t) => {
          setActive({
            packId,
            done,
            total: t,
            pct: Math.min(100, Math.round((done / Math.max(1, t)) * 100)),
          });
        },
        controller.signal
      );
      if (res.failed > 0 && res.completed === 0) {
        setNotice('Não foi possível baixar este pacote agora. Verifique sua conexão.');
      } else if (res.failed > 0) {
        setNotice(`${res.completed} arquivos baixados (${res.failed} falharam).`);
      } else {
        sound.playCoin();
        setNotice(`Pacote "${pack?.name ?? packId}" salvo no dispositivo!`);
      }
    } finally {
      abortRef.current = null;
      setActive(null);
      await refresh();
    }
  };

  const handleDownloadAll = async () => {
    if (active) return;
    sound.playClick();
    setNotice(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const totalAll = ASSET_PACKS.reduce((sum, p) => sum + p.urls.length, 0);
    setActive({ packId: 'all', done: 0, total: totalAll, pct: 0 });
    try {
      await downloadAllAssetPacks((_pid, done, total, overallPct) => {
        setActive({ packId: 'all', done, total, pct: overallPct });
      }, controller.signal);
      sound.playCoin();
      setNotice('Todos os pacotes foram salvos no dispositivo!');
    } finally {
      abortRef.current = null;
      setActive(null);
      await refresh();
    }
  };

  const handleClearPack = async (packId: AssetPackId) => {
    if (active) return;
    sound.playClick();
    setNotice(null);
    await clearAssetPack(packId);
    await refresh();
  };

  const handleClearAll = async () => {
    if (active) return;
    sound.playClick();
    setNotice(null);
    await clearAllAssetPacks();
    setNotice('Cache de recursos removido do dispositivo.');
    await refresh();
  };

  const allComplete =
    Boolean(summary) &&
    summary!.totalAssetCount > 0 &&
    summary!.totalCachedCount >= summary!.totalAssetCount;
  const totalEstimated = ASSET_PACKS.reduce((sum, p) => sum + p.estimatedBytes, 0);
  const overallPct =
    summary && summary.totalAssetCount > 0
      ? Math.round((summary.totalCachedCount / summary.totalAssetCount) * 100)
      : 0;

  return (
    <section className="rpg-panel apk-landscape-compact-card rounded-2xl p-3 sm:p-4 flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
      {/* Top summary bar */}
      <div className="shrink-0 rounded-xl bg-[#071022] border border-sky-400/20 p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-500/18 border border-sky-400/40 flex items-center justify-center shrink-0">
            <HardDrive className="w-4.5 h-4.5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-white truncate">
              Recursos no Dispositivo
            </div>
            <div className="text-[11px] text-slate-400 font-mono-num truncate">
              {loading
                ? 'Verificando arquivos salvos...'
                : !summary?.supported
                ? 'Armazenamento offline indisponível neste navegador.'
                : `${formatBytes(summary.totalCachedBytes)} baixados · ${summary.totalCachedCount}/${summary.totalAssetCount} arquivos (${overallPct}%)`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {summary && summary.totalCachedCount > 0 && !active && (
            <button
              type="button"
              onClick={() => void handleClearAll()}
              className="tab-btn-interactive min-h-[34px] px-2.5 rounded-lg bg-slate-800/90 hover:bg-rose-500/20 border border-slate-600/50 hover:border-rose-400/45 text-slate-200 hover:text-rose-200 text-xs font-bold flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar
            </button>
          )}
          <button
            type="button"
            disabled={loading || !summary?.supported || Boolean(active) || allComplete}
            onClick={() => void handleDownloadAll()}
            className={`tab-btn-interactive min-h-[34px] px-3 rounded-lg text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap ${
              allComplete
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 cursor-default'
                : active?.packId === 'all'
                ? 'bg-sky-500/30 text-sky-100 border border-sky-400/60'
                : 'bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950'
            }`}
          >
            {active?.packId === 'all' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {active.pct}%
              </>
            ) : allComplete ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tudo Baixado
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Baixar Tudo (~{formatBytes(totalEstimated)})
              </>
            )}
          </button>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="shrink-0 h-2 rounded-full bg-[#071022] border border-sky-400/15 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-300"
          style={{ width: `${active?.packId === 'all' ? active.pct : overallPct}%` }}
        />
      </div>

      {notice && (
        <div className="shrink-0 px-3 py-1.5 rounded-lg bg-sky-500/14 border border-sky-400/35 text-[11px] font-semibold text-sky-100">
          {notice}
        </div>
      )}

      {/* Pack grid */}
      <div className="apk-scroll-area apk-thin-scroll flex-1 min-h-0 pr-0.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start pb-1">
          {ASSET_PACKS.map((pack) => {
            const Icon = PACK_ICONS[pack.id];
            const st = summary?.packs[pack.id];
            const isBusy = active?.packId === pack.id || active?.packId === 'all';
            const isThisDownloading = active?.packId === pack.id;
            const pct = isThisDownloading
              ? active.pct
              : st && st.totalCount > 0
              ? Math.round((st.cachedCount / st.totalCount) * 100)
              : 0;
            const complete = Boolean(st?.isComplete);

            return (
              <div
                key={pack.id}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                  complete
                    ? 'bg-emerald-500/8 border-emerald-400/38'
                    : 'bg-[#071022]/95 border-sky-400/18'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: `${pack.accentColor}20`,
                      borderColor: `${pack.accentColor}55`,
                      color: pack.accentColor,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                        {pack.name}
                      </h3>
                      <span className="text-[10px] font-mono-num font-bold text-slate-400 shrink-0">
                        ~{formatBytes(pack.estimatedBytes)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                      {pack.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-num">
                    <span className={complete ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                      {st ? `${st.cachedCount}/${st.totalCount} arquivos` : `0/${pack.urls.length} arquivos`}
                    </span>
                    <span className="text-slate-300 font-bold">
                      {complete && st ? formatBytes(st.cachedBytes) : `${pct}%`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        complete
                          ? 'bg-emerald-400'
                          : 'bg-gradient-to-r from-sky-400 to-cyan-300'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  {st && st.cachedCount > 0 && !isBusy && (
                    <button
                      type="button"
                      onClick={() => void handleClearPack(pack.id)}
                      className="tab-btn-interactive min-h-[32px] px-2.5 rounded-lg bg-slate-800/85 hover:bg-rose-500/20 border border-slate-600/45 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 text-[11px] font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Apagar
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={loading || !summary?.supported || isBusy || complete}
                    onClick={() => void handleDownloadPack(pack.id)}
                    className={`tab-btn-interactive min-h-[32px] px-3 rounded-lg text-[11px] font-extrabold flex items-center gap-1 ${
                      complete
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 cursor-default'
                        : isThisDownloading
                        ? 'bg-sky-500/28 text-sky-100 border border-sky-400/55'
                        : 'bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950'
                    }`}
                  >
                    {isThisDownloading ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Baixando {pct}%
                      </>
                    ) : complete ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        Baixado
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        Baixar
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="shrink-0 text-[10px] text-slate-400 leading-snug text-center">
        Os arquivos baixados ficam salvos apenas no seu aparelho para carregar armas, skins e cenários mais rápido e economizar internet.
      </p>
    </section>
  );
}
