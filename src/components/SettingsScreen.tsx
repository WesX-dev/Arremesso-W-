import { ArrowLeft, Check, HardDrive, RotateCcw } from './Icons';
import { useEffect, useRef, useState } from 'react';
import { ResourceManagerPanel } from './ResourceManagerPanel';
import {
  getDeviceDisplayInfo,
  getEffectiveDpr,
  subscribeViewportChanges,
} from '../game/display';
import { drawAimTrajectory, drawFighter } from '../game/renderer';
import { sound } from '../game/sound';
import { AIM_COLOR_PRESETS } from '../game/storage';
import {
  AimDotSize,
  AimDotStyle,
  AimLength,
  CharacterId,
  FpsCap,
  GameSettings,
  GraphicsQuality,
  ResolutionMode,
  WeaponKind,
} from '../game/types';
import {
  AimCrosshairIcon,
  AudioSpeakerIcon,
  DisplayMonitorIcon,
  FpsGaugeIcon,
  FullscreenToggleIcon,
  SettingsGearIcon,
} from './GameIcons';

interface SettingsScreenProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  soundEnabled: boolean;
  characterId: CharacterId;
  weaponKind: WeaponKind;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetSettings: () => void;
  onToggleSound: () => void;
}

const AIM_STYLES: Array<{ id: AimDotStyle; label: string }> = [
  { id: 'circle', label: 'Círculos' },
  { id: 'diamond', label: 'Diamantes' },
  { id: 'cross', label: 'Cruzes' },
  { id: 'dashed', label: 'Tracejado' },
];

const AIM_SIZES: Array<{ id: AimDotSize; label: string }> = [
  { id: 'small', label: 'Pequeno' },
  { id: 'medium', label: 'Médio' },
  { id: 'large', label: 'Grande' },
];

const AIM_LENGTHS: Array<{ id: AimLength; label: string }> = [
  { id: 'short', label: 'Curta' },
  { id: 'medium', label: 'Média' },
  { id: 'long', label: 'Longa' },
];

const FPS_OPTIONS: Array<{ value: FpsCap; label: string; hint: string }> = [
  { value: 30, label: '30', hint: 'Economia' },
  { value: 60, label: '60', hint: 'Padrão' },
  { value: 90, label: '90', hint: 'Fluido' },
  { value: 120, label: '120', hint: 'Ultra' },
  { value: 'unlimited', label: 'Ilimitado', hint: 'Máximo' },
];

const RESOLUTION_OPTIONS: Array<{ value: ResolutionMode; label: string; hint: string }> = [
  { value: 'native', label: 'Nativa', hint: 'Máxima nitidez' },
  { value: 'balanced', label: 'Equilibrada', hint: 'Até 2.0x' },
  { value: 'performance', label: 'Desempenho', hint: 'Mais FPS' },
];

const GRAPHICS_QUALITY_OPTIONS: Array<{
  value: GraphicsQuality;
  label: string;
  hint: string;
  desc: string;
}> = [
  {
    value: 'low',
    label: 'Baixa',
    hint: 'Máx. FPS Mobile',
    desc: 'Desativa blur, partículas extras e reduz resolução para máxima fluidez em celulares',
  },
  {
    value: 'medium',
    label: 'Médio',
    hint: 'Equilibrado',
    desc: 'Ótimo visual com partículas moderadas e baixo consumo de bateria',
  },
  {
    value: 'high',
    label: 'Alto',
    hint: 'Visual Completo',
    desc: 'Todos os efeitos climáticos, luzes, detalhes do terreno e partículas no máximo',
  },
];

function NativeResolutionPicker({
  mode,
  onSelect,
}: {
  mode: ResolutionMode;
  onSelect: (mode: ResolutionMode) => void;
}) {
  const [info, setInfo] = useState(() => getDeviceDisplayInfo(mode));

  useEffect(() => {
    setInfo(getDeviceDisplayInfo(mode));
    return subscribeViewportChanges(() => {
      setInfo(getDeviceDisplayInfo(mode));
    });
  }, [mode]);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-2">
        {RESOLUTION_OPTIONS.map((opt) => {
          const active = mode === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={`tab-btn-interactive min-h-[56px] px-2 py-2 rounded-xl border flex flex-col items-center justify-center ${
                active
                  ? 'bg-sky-500/22 text-white border-sky-400/60 shadow-sm'
                  : 'bg-[#071022] text-slate-300 border-sky-400/15 hover:bg-[#101f3b]'
              }`}
            >
              <span className="text-xs font-bold leading-none">{opt.label}</span>
              <span
                className={`text-[10px] mt-1 leading-none ${
                  active ? 'text-sky-300' : 'text-slate-400'
                }`}
              >
                {opt.hint}
              </span>
            </button>
          );
        })}
      </div>
      <div className="px-3.5 py-2 rounded-xl bg-[#071022] border border-sky-400/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400">
        <span>
          Tela ativa:{' '}
          <strong className="text-white">
            {info.physicalWidth}×{info.physicalHeight}px
          </strong>
        </span>
        <span>
          Escala <strong className="text-sky-300">{info.effectiveDpr.toFixed(1)}x</strong> ·{' '}
          {info.isLandscape ? 'Horizontal' : 'Vertical'}
        </span>
      </div>
    </div>
  );
}

function AimPreviewCanvas({
  settings,
  characterId,
  weaponKind,
}: {
  settings: GameSettings;
  characterId: CharacterId;
  weaponKind: WeaponKind;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  const [previewFps, setPreviewFps] = useState<number>(
    settings.fpsCap === 'unlimited' ? 60 : settings.fpsCap
  );

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    let rafId = 0;
    let lastRender = performance.now();
    let fpsWindowStart = lastRender;
    let fpsFrames = 0;
    let elapsed = 0;

    const frame = (now: number) => {
      if (document.hidden) {
        lastRender = now;
        rafId = requestAnimationFrame(frame);
        return;
      }
      const cfg = settingsRef.current;
      const effectiveCap =
        cfg.graphicsQuality === 'low'
          ? Math.min(24, cfg.fpsCap === 'unlimited' ? 24 : cfg.fpsCap)
          : cfg.fpsCap === 'unlimited'
          ? 0
          : cfg.fpsCap;
      if (effectiveCap > 0) {
        const minInterval = 1000 / effectiveCap;
        if (now - lastRender < minInterval - 0.6) {
          rafId = requestAnimationFrame(frame);
          return;
        }
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastRender) / 1000));
      lastRender = now;
      elapsed += dt;

      fpsFrames += 1;
      const fpsElapsed = now - fpsWindowStart;
      if (fpsElapsed >= 400) {
        setPreviewFps(Math.round((fpsFrames * 1000) / fpsElapsed));
        fpsFrames = 0;
        fpsWindowStart = now;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = getEffectiveDpr(cfg.resolutionMode, cfg.graphicsQuality);
        const targetW = Math.max(1, Math.round(rect.width * dpr));
        const targetH = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = rect.width;
          const h = rect.height;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const sky = ctx.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, '#38bdf8');
          sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);

          ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
          ctx.beginPath();
          ctx.arc(w * 0.78, h * 0.24, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(w * 0.78, h * 0.24, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#86efac';
          ctx.beginPath();
          ctx.moveTo(0, h);
          ctx.quadraticCurveTo(w * 0.3, h * 0.62, w * 0.6, h * 0.74);
          ctx.quadraticCurveTo(w * 0.85, h * 0.84, w, h * 0.66);
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();

          const groundY = h * 0.82;
          ctx.fillStyle = '#b47b47';
          ctx.fillRect(0, groundY + 10, w, h - groundY);
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(0, groundY, w, 13);
          ctx.strokeStyle = '#141926';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(0, groundY);
          ctx.lineTo(w, groundY);
          ctx.stroke();

          const fighterX = Math.max(66, w * 0.16);
          const fighterY = groundY;
          const originX = fighterX + 12;
          const originY = fighterY - 56;

          const angleDeg = 42 + Math.sin(elapsed * 1.4) * 11;
          const powerPct = 74 + Math.cos(elapsed * 1.1) * 10;
          const count = cfg.aimLength === 'short' ? 6 : cfg.aimLength === 'long' ? 13 : 9;

          const computeArc = (deg: number, pct: number, n: number) => {
            const rad = (deg * Math.PI) / 180;
            const spd = (290 + (1190 - 290) * (pct / 100)) * 0.48;
            const vx = Math.cos(rad) * spd;
            const vy = -Math.sin(rad) * spd;
            const g = 420;
            const pts: Array<{ x: number; y: number }> = [];
            for (let i = 1; i <= n; i++) {
              const t = i * 0.082;
              pts.push({
                x: originX + vx * t,
                y: originY + vy * t + 0.5 * g * t * t,
              });
            }
            return pts;
          };

          if (cfg.showGhostArc) {
            const ghostPts = computeArc(36, 68, count + 1);
            ctx.save();
            ghostPts.forEach((pt, idx) => {
              const alpha = Math.max(0.08, (0.36 - idx * 0.025) * cfg.aimOpacity);
              ctx.globalAlpha = alpha;
              ctx.fillStyle = cfg.aimColor;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.restore();
          }

          const activePts = computeArc(angleDeg, powerPct, count);
          drawAimTrajectory(ctx, activePts, cfg);

          drawFighter(ctx, characterId, weaponKind, fighterX, fighterY, 1, {
            time: elapsed,
            hpRatio: 1,
            smoothAimPower: powerPct / 100,
            smoothAimAngle: angleDeg,
            isAimingNow: true,
            showWeapon: true,
            scale: 0.88,
          });

          if (cfg.showSlingshot) {
            const sx = w * 0.78;
            const sy = h * 0.62;
            const rad = (angleDeg * Math.PI) / 180;
            const pull = 34 + (powerPct / 100) * 20;
            const cx = sx - Math.cos(rad) * pull;
            const cy = sy + Math.sin(rad) * pull;

            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(sx, sy, 10, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#141926';
            ctx.lineWidth = 6.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(cx, cy);
            ctx.stroke();

            ctx.strokeStyle = cfg.aimColor;
            ctx.lineWidth = 3.2;
            ctx.stroke();

            ctx.fillStyle = cfg.aimColor;
            ctx.strokeStyle = '#141926';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(cx, cy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [characterId, weaponKind]);

  return (
    <div className="apk-settings-canvas-wrap relative w-full aspect-[16/10] lg:aspect-[16/11] rounded-2xl overflow-hidden border border-sky-400/28 bg-sky-300 shadow-[0_10px_28px_rgba(2,6,23,0.45)]">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="pointer-events-none absolute top-2.5 left-3 text-[11px] font-semibold text-white bg-[#071022]/78 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-sky-400/25">
        Prévia em tempo real
      </div>
      {settings.showFpsCounter && (
        <div className="pointer-events-none absolute top-2.5 right-3 font-mono-num text-[11px] font-semibold text-white/95 bg-[#071022]/72 backdrop-blur-xs px-2 py-0.5 rounded-md border border-sky-400/20">
          {previewFps} FPS
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        sound.playClick();
        onChange();
      }}
      className="w-full min-h-[42px] px-2.5 py-1.5 rounded-xl bg-[#071022] border border-sky-400/15 flex items-center justify-between gap-2.5 text-left"
    >
      <div className="min-w-0">
        <div className="text-xs font-bold text-white truncate">{label}</div>
        {description && (
          <div className="hidden sm:block text-[10px] text-slate-400 truncate mt-0.5">
            {description}
          </div>
        )}
      </div>
      <span
        className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-sky-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsScreen({
  open,
  onClose,
  settings,
  soundEnabled,
  characterId,
  weaponKind,
  onUpdateSettings,
  onResetSettings,
  onToggleSound,
}: SettingsScreenProps) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );
  const [fullscreenNote, setFullscreenNote] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'aim' | 'graphics' | 'display' | 'storage'>('aim');

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleToggleFullscreen = async () => {
    sound.playClick();
    setFullscreenNote(null);
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else {
          setFullscreenNote('Tela cheia não suportada neste dispositivo.');
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      setFullscreenNote('Tela cheia bloqueada nesta janela.');
    }
  };

  const activeColorName =
    AIM_COLOR_PRESETS.find((p) => p.hex.toLowerCase() === settings.aimColor.toLowerCase())?.name ??
    settings.aimColor.toUpperCase();

  return (
    <div
      className="rpg-fullscreen-page fixed inset-0 z-50 h-[var(--app-vh,100dvh)] max-h-[var(--app-vh,100dvh)] bg-[#050b18] bg-[radial-gradient(ellipse_at_top,_rgba(30,64,175,0.22),_transparent_58%)] text-slate-100 flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Configurações do Jogo"
    >
      {/* Compact Header + Always-Visible 3-Category Tabs (Zero Vertical Scroll) */}
      <header className="shrink-0 rpg-modal-header backdrop-blur-md pt-safe px-safe shadow-[0_6px_18px_rgba(2,6,23,0.45)]">
        <div className="rpg-settings-header-inner max-w-5xl mx-auto px-2.5 sm:px-5 h-11 sm:h-12 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-[#0e1b35] hover:bg-[#162a50] border border-sky-400/18 text-slate-200 hover:text-white font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar
          </button>

          <h1 className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-white truncate flex items-center gap-1.5">
            <SettingsGearIcon size={18} />
            Configurações
          </h1>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResetSettings();
            }}
            className="tab-btn-interactive min-h-[34px] px-2.5 rounded-xl bg-[#0e1b35] hover:bg-[#162a50] border border-sky-400/18 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar
          </button>
        </div>

        <div className="apk-settings-tabbar max-w-5xl mx-auto px-2.5 sm:px-5 pb-2">
          <div
            role="tablist"
            aria-label="Categorias de configurações"
            className="rpg-tab-rail grid grid-cols-4 gap-1 p-0.5 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'aim'}
              onClick={() => {
                sound.playTabSwitch();
                setActiveTab('aim');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'aim'
                  ? 'bg-emerald-500/22 text-white border border-emerald-400/55 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <AimCrosshairIcon size={15} />
              <span>Mira</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'graphics'}
              onClick={() => {
                sound.playTabSwitch();
                setActiveTab('graphics');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'graphics'
                  ? 'bg-sky-500/24 text-white border border-sky-400/55 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <FpsGaugeIcon size={15} />
              <span>Gráficos</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'display'}
              onClick={() => {
                sound.playTabSwitch();
                setActiveTab('display');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'display'
                  ? 'bg-amber-500/22 text-amber-100 border border-amber-400/55 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <DisplayMonitorIcon size={15} />
              <span>Tela & Som</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'storage'}
              onClick={() => {
                sound.playTabSwitch();
                setActiveTab('storage');
              }}
              className={`tab-btn-interactive min-h-[34px] px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'storage'
                  ? 'bg-cyan-500/24 text-cyan-100 border border-cyan-400/55 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span>Recursos</span>
            </button>
          </div>
        </div>
      </header>

      {/* Zero-Vertical-Scroll Fit Body */}
      <main className="flex-1 min-h-0 overflow-hidden px-safe py-2 sm:py-3 pb-safe flex flex-col">
        <div className="tab-panel-enter max-w-5xl w-full mx-auto px-2.5 sm:px-5 flex-1 min-h-0 flex flex-col">
          {/* TAB 1: MIRA */}
          {activeTab === 'aim' && (
            <section className="rpg-panel apk-landscape-compact-card rounded-2xl p-2.5 sm:p-4 flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="rpg-settings-aim-grid flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
                {/* Live Aim Canvas + Opacity */}
                <div className="rpg-settings-aim-left md:col-span-5 flex flex-col justify-between gap-2 min-h-0">
                  <div className="flex-1 min-h-0 flex flex-col">
                    <AimPreviewCanvas
                      settings={settings}
                      characterId={characterId}
                      weaponKind={weaponKind}
                    />
                  </div>

                  <div className="shrink-0 px-3 py-2 rounded-xl bg-[#071022] border border-sky-400/15 space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="aim-opacity-range"
                        className="text-[11px] font-semibold text-slate-300"
                      >
                        Opacidade da Mira
                      </label>
                      <span className="text-[11px] font-mono-num font-bold text-sky-300">
                        {Math.round(settings.aimOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      id="aim-opacity-range"
                      type="range"
                      min={40}
                      max={100}
                      step={5}
                      value={Math.round(settings.aimOpacity * 100)}
                      onChange={(e) =>
                        onUpdateSettings({ aimOpacity: Number(e.target.value) / 100 })
                      }
                      className="w-full h-1.5 rounded-lg accent-sky-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Aim Precision Controls */}
                <div className="rpg-settings-aim-right md:col-span-7 flex flex-col justify-between gap-2 min-h-0">
                  {/* Color Palette */}
                  <div>
                    <div className="flex items-baseline justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-300">Cor da Mira</label>
                      <span className="text-[11px] font-mono-num text-sky-300">{activeColorName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {AIM_COLOR_PRESETS.map((preset) => {
                        const selected =
                          settings.aimColor.toLowerCase() === preset.hex.toLowerCase();
                        const isLight = preset.hex === '#ffffff' || preset.hex === '#facc15';
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              onUpdateSettings({ aimColor: preset.hex });
                            }}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 flex items-center justify-center transition-transform active:scale-95 ${
                              selected
                                ? 'border-white ring-2 ring-sky-400/65 scale-105'
                                : 'border-sky-400/25 hover:border-white/75'
                            }`}
                            style={{ backgroundColor: preset.hex }}
                            aria-label={`Cor ${preset.name}`}
                            title={preset.name}
                          >
                            {selected && (
                              <Check
                                className={`w-4 h-4 stroke-[3] ${
                                  isLight ? 'text-slate-900' : 'text-white'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}

                      <label className="min-h-[28px] sm:min-h-[32px] px-2 rounded-lg border border-sky-400/25 bg-[#071022] hover:bg-[#101f3b] text-[11px] font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer">
                        <span
                          className="w-3.5 h-3.5 rounded border border-white/30 shrink-0"
                          style={{ backgroundColor: settings.aimColor }}
                        />
                        <span>Outra</span>
                        <input
                          type="color"
                          value={settings.aimColor}
                          onChange={(e) => onUpdateSettings({ aimColor: e.target.value })}
                          className="sr-only"
                          aria-label="Escolher cor personalizada da mira"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Style Picker (4-col single row) */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-300 mb-1">
                      Formato dos Pontos
                    </div>
                    <div className="grid grid-cols-4 gap-1 p-0.5 rpg-tab-rail rounded-xl">
                      {AIM_STYLES.map((st) => {
                        const active = settings.aimStyle === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              onUpdateSettings({ aimStyle: st.id });
                            }}
                            className={`tab-btn-interactive min-h-[32px] px-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                              active
                                ? 'bg-sky-500/22 text-white border border-sky-400/45 shadow-sm'
                                : 'text-slate-400 hover:text-slate-100 border border-transparent'
                            }`}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size & Length Side by Side */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-300 mb-1">Tamanho</div>
                      <div className="grid grid-cols-3 gap-0.5 p-0.5 rpg-tab-rail rounded-xl">
                        {AIM_SIZES.map((sz) => {
                          const active = settings.aimDotSize === sz.id;
                          return (
                            <button
                              key={sz.id}
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onUpdateSettings({ aimDotSize: sz.id });
                              }}
                              className={`tab-btn-interactive min-h-[30px] px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold whitespace-nowrap ${
                                active
                                  ? 'bg-sky-500/22 text-white border border-sky-400/45 shadow-sm'
                                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
                              }`}
                            >
                              {sz.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold text-slate-300 mb-1">Extensão</div>
                      <div className="grid grid-cols-3 gap-0.5 p-0.5 rpg-tab-rail rounded-xl">
                        {AIM_LENGTHS.map((len) => {
                          const active = settings.aimLength === len.id;
                          return (
                            <button
                              key={len.id}
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                onUpdateSettings({ aimLength: len.id });
                              }}
                              className={`tab-btn-interactive min-h-[30px] px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold whitespace-nowrap ${
                                active
                                  ? 'bg-sky-500/22 text-white border border-sky-400/45 shadow-sm'
                                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
                              }`}
                            >
                              {len.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Aim Toggles Side by Side */}
                  <div className="grid grid-cols-2 gap-2">
                    <ToggleRow
                      label="Rastro anterior"
                      checked={settings.showGhostArc}
                      onChange={() => onUpdateSettings({ showGhostArc: !settings.showGhostArc })}
                    />
                    <ToggleRow
                      label="Linha estilingue"
                      checked={settings.showSlingshot}
                      onChange={() => onUpdateSettings({ showSlingshot: !settings.showSlingshot })}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: GRÁFICOS & FPS */}
          {activeTab === 'graphics' && (
            <section className="rpg-panel apk-landscape-compact-card rounded-2xl p-3 sm:p-5 flex-1 min-h-0 flex flex-col justify-between gap-3 overflow-hidden">
              <div className="space-y-3">
                {/* Graphics Quality Selector: Baixa / Médio / Alto */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Qualidade Gráfica
                    </span>
                    <span className="text-[11px] font-semibold text-sky-300">
                      {GRAPHICS_QUALITY_OPTIONS.find((g) => g.value === settings.graphicsQuality)
                        ?.hint ?? 'Equilibrado'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {GRAPHICS_QUALITY_OPTIONS.map((opt) => {
                      const active = settings.graphicsQuality === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onUpdateSettings({ graphicsQuality: opt.value });
                          }}
                          className={`tab-btn-interactive min-h-[48px] px-2 py-1.5 rounded-xl border flex flex-col items-center justify-center ${
                            active
                              ? opt.value === 'low'
                                ? 'bg-emerald-500/22 text-white border-emerald-400/70 shadow-sm'
                                : opt.value === 'medium'
                                ? 'bg-sky-500/22 text-white border-sky-400/70 shadow-sm'
                                : 'bg-amber-500/20 text-white border-amber-400/70 shadow-sm'
                              : 'bg-[#071022] text-slate-300 border-sky-400/15 hover:bg-[#101f3b]'
                          }`}
                        >
                          <span className="font-display text-sm font-extrabold leading-none">
                            {opt.label}
                          </span>
                          <span
                            className={`text-[10px] mt-1 leading-none whitespace-nowrap ${
                              active ? 'text-sky-200' : 'text-slate-400'
                            }`}
                          >
                            {opt.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug truncate">
                    {
                      GRAPHICS_QUALITY_OPTIONS.find((g) => g.value === settings.graphicsQuality)
                        ?.desc
                    }
                  </p>
                </div>

                {/* FPS Cap (Always 5-col single row!) */}
                <div className="space-y-1.5 pt-2 border-t border-sky-400/12">
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
                    Limite de FPS
                  </span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {FPS_OPTIONS.map((opt) => {
                      const active = settings.fpsCap === opt.value;
                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onUpdateSettings({ fpsCap: opt.value });
                          }}
                          className={`tab-btn-interactive min-h-[46px] px-1 py-1.5 rounded-xl border flex flex-col items-center justify-center ${
                            active
                              ? 'bg-sky-500/22 text-white border-sky-400/60 shadow-sm'
                              : 'bg-[#071022] text-slate-300 border-sky-400/15 hover:bg-[#101f3b]'
                          }`}
                        >
                          <span className="font-mono-num text-xs sm:text-sm font-extrabold leading-none truncate max-w-full">
                            {opt.value === 'unlimited' ? 'Máx' : opt.label}
                          </span>
                          <span
                            className={`text-[9px] mt-1 leading-none truncate ${
                              active ? 'text-sky-300' : 'text-slate-400'
                            }`}
                          >
                            {opt.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-sky-400/12">
                <ToggleRow
                  label="Contador de FPS na tela"
                  description="Mostra a taxa de quadros no canto da partida"
                  checked={settings.showFpsCounter}
                  onChange={() =>
                    onUpdateSettings({ showFpsCounter: !settings.showFpsCounter })
                  }
                />
                <ToggleRow
                  label="Tremor nos impactos"
                  description="Impacto visual ao atingir o alvo ou solo"
                  checked={settings.screenShake}
                  onChange={() => onUpdateSettings({ screenShake: !settings.screenShake })}
                />
              </div>
            </section>
          )}

          {/* TAB 3: TELA & SOM */}
          {activeTab === 'display' && (
            <section className="rpg-panel apk-landscape-compact-card rounded-2xl p-3 sm:p-5 flex-1 min-h-0 flex flex-col justify-between gap-3 overflow-hidden">
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Resolução Nativa do Celular
                </div>
                <NativeResolutionPicker
                  mode={settings.resolutionMode}
                  onSelect={(mode) => {
                    sound.playClick();
                    onUpdateSettings({ resolutionMode: mode });
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-sky-400/12">
                <div>
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className={`tab-btn-interactive w-full min-h-[46px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 ${
                      isFullscreen
                        ? 'bg-slate-800 hover:bg-slate-700 border border-sky-400/22 text-white'
                        : 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md'
                    }`}
                  >
                    <FullscreenToggleIcon size={17} active={isFullscreen} />
                    {isFullscreen ? 'Sair da Tela Cheia' : 'Ativar Tela Cheia'}
                  </button>
                  {fullscreenNote && (
                    <p className="text-[11px] text-amber-300 mt-1">{fullscreenNote}</p>
                  )}
                </div>

                <div className="px-3 py-2 rounded-xl bg-[#071022] border border-sky-400/15 flex items-center justify-between gap-3 min-h-[46px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <AudioSpeakerIcon size={19} enabled={soundEnabled} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">Efeitos Sonoros</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Arremesso, impacto e vitórias
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundEnabled}
                    onClick={() => {
                      sound.playClick();
                      onToggleSound();
                    }}
                    className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                      soundEnabled ? 'bg-sky-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                        soundEnabled ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* TAB 4: RECURSOS & CACHE NO DISPOSITIVO */}
          {activeTab === 'storage' && <ResourceManagerPanel />}
        </div>
      </main>
    </div>
  );
}
