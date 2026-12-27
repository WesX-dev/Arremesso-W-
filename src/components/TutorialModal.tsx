import { Check, ChevronLeft, ChevronRight, Target, Wind, X } from './Icons';
import { useEffect, useMemo, useState } from 'react';
import { sound } from '../game/sound';
import {
  DoubleShotPowerIcon,
  IcePowerIcon,
  InvisiblePowerIcon,
  PaperPlanePowerIcon,
  ShieldPowerIcon,
  TripleShotPowerIcon,
  WindGaugeIcon,
} from './GameIcons';

interface TutorialModalProps {
  open: boolean;
  onClose: () => void;
  onStartTraining: () => void;
}

interface PowerGuideItem {
  id: 'freeze' | 'double' | 'triple' | 'shield' | 'invisible' | 'plane';
  name: string;
  keyHint: string;
  cost: number;
  summary: string;
  detail: string;
  tone: string;
}

const POWER_ITEMS: PowerGuideItem[] = [
  {
    id: 'freeze',
    name: 'Gelo',
    keyHint: 'Tecla 1',
    cost: 40,
    summary: 'Congela o alvo por até 5 turnos.',
    detail: 'O inimigo perde a vez até o efeito acabar ou até sofrer dano. Ótimo para quebrar o ritmo de rivais fortes.',
    tone: 'border-cyan-400/45 bg-cyan-500/14 text-cyan-100',
  },
  {
    id: 'double',
    name: 'Tiro 2x',
    keyHint: 'Tecla 2',
    cost: 50,
    summary: 'Dispara 2 rajadas seguidas.',
    detail: 'Combina com o Tiro 3x para um combo devastador quando sua energia permitir. Aumenta o Delay do próximo turno.',
    tone: 'border-amber-400/45 bg-amber-500/14 text-amber-100',
  },
  {
    id: 'triple',
    name: 'Tiro 3x',
    keyHint: 'Tecla 3',
    cost: 45,
    summary: 'Lança 3 projéteis de uma vez.',
    detail: 'Excelente para cobrir uma área maior do terreno, abrir crateras fundas ou garantir acerto com vento forte.',
    tone: 'border-orange-400/45 bg-orange-500/14 text-orange-100',
  },
  {
    id: 'shield',
    name: 'Escudo',
    keyHint: 'Tecla 4',
    cost: 35,
    summary: 'Absorve dano por 3 turnos.',
    detail: 'Cria uma barreira redonda ao redor do lutador (máximo 2 usos por partida, recarga de 2 turnos).',
    tone: 'border-sky-400/45 bg-sky-500/14 text-sky-100',
  },
  {
    id: 'invisible',
    name: 'Invisível',
    keyHint: 'Tecla 5',
    cost: 40,
    summary: 'Oculta você por 3 turnos.',
    detail: 'Somente aliados enxergam sua posição. Qualquer dano recebido revela o lutador imediatamente.',
    tone: 'border-violet-400/45 bg-violet-500/14 text-violet-100',
  },
  {
    id: 'plane',
    name: 'Avião',
    keyHint: 'Tecla 6',
    cost: 60,
    summary: 'Voa e reposiciona no mapa.',
    detail: 'Seu personagem voa no trajeto do lançamento para escapar de crateras, buscar ângulos melhores ou recuar.',
    tone: 'border-emerald-400/45 bg-emerald-500/14 text-emerald-100',
  },
];

const STEPS = [
  { id: 'aim', title: 'Mirar e Arremessar', short: 'Mira' },
  { id: 'wind', title: 'Vento e Terreno', short: 'Vento' },
  { id: 'move', title: 'Movimento e Delay', short: 'Mover' },
  { id: 'powers', title: 'Poderes de Batalha', short: 'Poderes' },
  { id: 'progress', title: 'Modos e Evolução', short: 'Evolução' },
] as const;

function buildParabolaPath(angleDeg: number, powerPct: number, wind: number): {
  d: string;
  landX: number;
  hitTarget: boolean;
} {
  const startX = 48;
  const startY = 128;
  const groundY = 136;
  const rad = (angleDeg * Math.PI) / 180;
  const speed = 2.4 + (powerPct / 100) * 5.2;
  const vx0 = Math.cos(rad) * speed;
  const vy0 = -Math.sin(rad) * speed;
  const g = 0.16;
  const windAx = wind * 0.015;

  const points: string[] = [];
  let x = startX;
  let y = startY;
  let vx = vx0;
  let vy = vy0;
  for (let i = 0; i < 140; i++) {
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    x += vx;
    y += vy;
    vx += windAx;
    vy += g;
    if (y >= groundY || x > 348 || x < 12) break;
  }
  const landX = Math.max(18, Math.min(344, x));
  const hitTarget = Math.abs(landX - 278) <= 22;
  return { d: points.join(' '), landX, hitTarget };
}

function renderPowerIcon(id: PowerGuideItem['id'], size = 22) {
  switch (id) {
    case 'freeze':
      return <IcePowerIcon size={size} />;
    case 'double':
      return <DoubleShotPowerIcon size={size} />;
    case 'triple':
      return <TripleShotPowerIcon size={size} />;
    case 'shield':
      return <ShieldPowerIcon size={size} />;
    case 'invisible':
      return <InvisiblePowerIcon size={size} />;
    case 'plane':
      return <PaperPlanePowerIcon size={size} />;
  }
}

export function TutorialModal({ open, onClose, onStartTraining }: TutorialModalProps) {
  const [step, setStep] = useState(0);
  const [angleDeg, setAngleDeg] = useState(46);
  const [powerPct, setPowerPct] = useState(68);
  const [shotFiredCount, setShotFiredCount] = useState(0);
  const [simWind, setSimWind] = useState<-4 | 0 | 4>(0);
  const [simFighterX, setSimFighterX] = useState(110);
  const [simEnergy, setSimEnergy] = useState(100);
  const [selectedPowerId, setSelectedPowerId] = useState<PowerGuideItem['id']>('freeze');

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setShotFiredCount(0);
    setSimWind(0);
    setSimFighterX(110);
    setSimEnergy(100);
    setSelectedPowerId('freeze');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sound.playClick();
        onClose();
      } else if (e.key === 'ArrowRight' && step < STEPS.length - 1) {
        sound.playClick();
        setStep((s) => Math.min(STEPS.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && step > 0) {
        sound.playClick();
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, step]);

  const aimArc = useMemo(() => buildParabolaPath(angleDeg, powerPct, 0), [angleDeg, powerPct]);
  const windArc = useMemo(() => buildParabolaPath(44, 66, simWind), [simWind]);
  const selectedPower =
    POWER_ITEMS.find((item) => item.id === selectedPowerId) ?? POWER_ITEMS[0];

  if (!open) return null;

  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;
  const currentStep = STEPS[step];

  const handleMoveSim = (dir: -1 | 1) => {
    if (simEnergy < 10) return;
    sound.playClick();
    setSimFighterX((prev) => Math.max(46, Math.min(242, prev + dir * 28)));
    setSimEnergy((prev) => Math.max(0, prev - 10));
  };

  return (
    <div
      className="rpg-modal-backdrop z-[85] flex items-center justify-center bg-[#030712]/88 backdrop-blur-md p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial do Jogo"
    >
      <div className="rpg-modal-shell tab-panel-enter w-full max-w-xl rounded-2xl text-slate-100">
        {/* Header */}
        <div className="rpg-modal-header px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-sky-300 font-mono-num">
              Passo {step + 1} de {STEPS.length} · {currentStep.short}
            </div>
            <h2 className="font-display text-base sm:text-xl font-extrabold text-white leading-tight truncate">
              {currentStep.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="min-h-[38px] px-2.5 rounded-lg bg-[#0d1c38] hover:bg-[#152b54] border border-sky-400/24 text-xs font-semibold text-slate-200 flex items-center gap-1 whitespace-nowrap shrink-0"
            aria-label="Fechar tutorial"
          >
            <span>Pular</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive Step Selector */}
        <div className="rpg-modal-tabs px-4 sm:px-5 pt-2.5 pb-1">
          <div className="rpg-tab-rail grid grid-cols-5 gap-1 p-1 rounded-xl">
            {STEPS.map((s, idx) => {
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setStep(idx);
                  }}
                  className={`min-h-[32px] px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap truncate ${
                    active
                      ? 'bg-sky-500/28 text-white shadow-sm'
                      : done
                      ? 'text-emerald-300 hover:bg-white/5'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {done && <Check className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{s.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="rpg-modal-body p-4 sm:p-5 space-y-4">
          {step === 0 && (
            <div key="tut-aim" className="tab-panel-enter space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                Segure e arraste na tela para definir o <strong className="text-white">ângulo</strong> e a{' '}
                <strong className="text-white">força</strong> do lançamento. Solte para atirar no adversário.
              </p>

              {/* Interactive Trajectory Mini-Arena */}
              <div className="rounded-xl bg-[#071124] border border-sky-400/20 p-3 space-y-3">
                <svg
                  viewBox="0 0 360 156"
                  className="w-full h-36 sm:h-40 rounded-lg bg-gradient-to-b from-[#0b1f40] via-[#0c274e] to-[#08182e]"
                  aria-label="Simulador de arco de arremesso"
                >
                  {/* Ground */}
                  <path d="M 0 136 Q 180 128 360 136 L 360 156 L 0 156 Z" fill="#143d32" />
                  <path d="M 0 136 Q 180 128 360 136" fill="none" stroke="#34d399" strokeWidth="2" />

                  {/* Target Dummy */}
                  <g transform="translate(278, 128)">
                    <line x1="0" y1="-28" x2="0" y2="8" stroke="#92400e" strokeWidth="4" />
                    <circle cx="0" cy="-22" r="14" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
                    <circle cx="0" cy="-22" r="8" fill="#ffffff" />
                    <circle cx="0" cy="-22" r="3.5" fill="#dc2626" />
                  </g>

                  {/* Aiming Guide Arc */}
                  <path
                    d={aimArc.d}
                    fill="none"
                    stroke={aimArc.hitTarget ? '#34d399' : '#38bdf8'}
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />

                  {/* Landing Marker */}
                  <circle
                    cx={aimArc.landX}
                    cy={136}
                    r={shotFiredCount > 0 && aimArc.hitTarget ? 7 : 4.5}
                    fill={aimArc.hitTarget ? '#34d399' : '#fbbf24'}
                  />

                  {/* Shooter */}
                  <g transform="translate(48, 126)">
                    <rect x="-8" y="-22" width="16" height="22" rx="6" fill="#38bdf8" />
                    <circle cx="0" cy="-30" r="8" fill="#fde68a" />
                  </g>
                </svg>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">Ângulo</span>
                      <span className="font-mono-num font-bold text-sky-300">{angleDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={74}
                      value={angleDeg}
                      onChange={(e) => setAngleDeg(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">Força</span>
                      <span className="font-mono-num font-bold text-amber-300">{powerPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={28}
                      max={100}
                      value={powerPct}
                      onChange={(e) => setPowerPct(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={aimArc.hitTarget ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                    {aimArc.hitTarget
                      ? 'Mira alinhada com o alvo!'
                      : 'Ajuste ângulo e força para acertar o alvo vermelho.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setShotFiredCount((c) => c + 1);
                    }}
                    className="min-h-[34px] px-3 rounded-lg bg-sky-500/22 hover:bg-sky-500/32 border border-sky-400/40 font-bold text-sky-100 whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <Target className="w-3.5 h-3.5" />
                    Testar
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div key="tut-wind" className="tab-panel-enter space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                O indicador de <strong className="text-white">Vento</strong> no topo muda durante a partida.
                Vento a favor leva o tiro mais longe; vento contra encurta o alcance.
              </p>

              <div className="rounded-xl bg-[#071124] border border-sky-400/20 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <WindGaugeIcon wind={simWind} size={22} />
                    <span className="font-mono-num">
                      {simWind === 0
                        ? 'Vento calmo'
                        : simWind > 0
                        ? `Favorável → ${simWind}`
                        : `Contra ← ${Math.abs(simWind)}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0d1c38]">
                    {(
                      [
                        { v: -4, label: '← 4' },
                        { v: 0, label: '0' },
                        { v: 4, label: '4 →' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSimWind(opt.v);
                        }}
                        className={`min-h-[30px] px-2.5 rounded-md text-xs font-mono-num font-bold transition-colors ${
                          simWind === opt.v
                            ? 'bg-sky-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <svg
                  viewBox="0 0 360 156"
                  className="w-full h-36 sm:h-40 rounded-lg bg-gradient-to-b from-[#0b1f40] via-[#0c274e] to-[#08182e]"
                  aria-label="Efeito do vento no arremesso"
                >
                  <path d="M 0 136 Q 110 130 190 136 Q 230 148 258 136 Q 310 128 360 136 L 360 156 L 0 156 Z" fill="#1f3b3a" />
                  <path d="M 0 136 Q 110 130 190 136 Q 230 148 258 136 Q 310 128 360 136" fill="none" stroke="#38bdf8" strokeWidth="2" />
                  <text x="224" y="150" fill="#7dd3fc" fontSize="9" fontWeight="700" textAnchor="middle">Cratera</text>
                  <path d={windArc.d} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="6 5" />
                  <circle cx={windArc.landX} cy={136} r="5.5" fill="#fbbf24" />
                  <g transform="translate(48, 126)">
                    <rect x="-8" y="-22" width="16" height="22" rx="6" fill="#38bdf8" />
                    <circle cx="0" cy="-30" r="8" fill="#fde68a" />
                  </g>
                </svg>

                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Wind className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>
                    Explosões abrem <strong className="text-white">crateras</strong> no chão — use isso para derrubar o rival ou abrir vantagem de ângulo.
                  </span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div key="tut-move" className="tab-panel-enter space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                Ande durante seu turno usando os botões <strong className="text-white">← / →</strong> na tela
                (ou teclas <strong className="text-white">A / D</strong> no computador). Caminhar e usar poderes gastam{' '}
                <strong className="text-white">Energia</strong>.
              </p>

              <div className="rounded-xl bg-[#071124] border border-sky-400/20 p-3 space-y-3">
                <svg
                  viewBox="0 0 360 112"
                  className="w-full h-28 rounded-lg bg-gradient-to-b from-[#0b1f40] to-[#08182e]"
                  aria-label="Simulador de movimento e energia"
                >
                  <path d="M 0 92 L 360 92 L 360 112 L 0 112 Z" fill="#143d32" />
                  <line x1="0" y1="92" x2="360" y2="92" stroke="#34d399" strokeWidth="2" />
                  <g transform={`translate(${simFighterX}, 82)`}>
                    <rect x="-10" y="-26" width="20" height="26" rx="7" fill="#38bdf8" />
                    <circle cx="0" cy="-35" r="9" fill="#fde68a" />
                  </g>
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={simEnergy < 10}
                      onClick={() => handleMoveSim(-1)}
                      className="min-h-[42px] min-w-[46px] rounded-xl bg-[#0d1c38] hover:bg-[#17305e] disabled:opacity-40 border border-sky-400/30 font-bold text-white flex items-center justify-center"
                      aria-label="Mover para esquerda"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      disabled={simEnergy < 10}
                      onClick={() => handleMoveSim(1)}
                      className="min-h-[42px] min-w-[46px] rounded-xl bg-[#0d1c38] hover:bg-[#17305e] disabled:opacity-40 border border-sky-400/30 font-bold text-white flex items-center justify-center"
                      aria-label="Mover para direita"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSimEnergy(100);
                      }}
                      className="min-h-[42px] px-3 rounded-xl bg-[#0d1c38] hover:bg-[#17305e] border border-sky-400/20 text-xs font-semibold text-sky-200 whitespace-nowrap"
                    >
                      Recarregar
                    </button>
                  </div>

                  <div className="min-w-[132px] space-y-1">
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="text-slate-400">Energia</span>
                      <span className="font-bold text-amber-300">{simEnergy}/100</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 transition-all duration-150"
                        style={{ width: `${simEnergy}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-300">
                <div className="rounded-xl bg-[#071124] border border-sky-400/16 p-3">
                  <div className="font-bold text-white mb-0.5">Delay (DL)</div>
                  <p>
                    Poderes extras aumentam seu Delay. Disparos mais leves deixam você jogar antes no próximo turno.
                  </p>
                </div>
                <div className="rounded-xl bg-[#071124] border border-sky-400/16 p-3">
                  <div className="font-bold text-white mb-0.5">Câmera e Zoom</div>
                  <p>
                    Use os controles no canto superior esquerdo para afastar o mapa e localizar inimigos distantes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div key="tut-powers" className="tab-panel-enter space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                Toque em qualquer poder para ver como ele funciona na partida. Você também pode ativá-los pelas teclas{' '}
                <strong className="text-white">1 a 6</strong>.
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {POWER_ITEMS.map((item) => {
                  const active = item.id === selectedPowerId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedPowerId(item.id);
                      }}
                      className={`min-h-[68px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        active
                          ? `${item.tone} ring-1 ring-white/40`
                          : 'bg-[#071124] border-sky-400/18 text-slate-300 hover:border-sky-400/40'
                      }`}
                    >
                      {renderPowerIcon(item.id, 22)}
                      <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                        {item.name}
                      </span>
                      <span className="font-mono-num text-[10px] text-amber-300 leading-none">
                        {item.cost}⚡
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#071124] border border-sky-400/20 p-3.5 flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#0e1f40] border border-sky-400/25 flex items-center justify-center shrink-0">
                  {renderPowerIcon(selectedPower.id, 24)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                    <span className="font-display font-extrabold text-white">{selectedPower.name}</span>
                    <span className="text-xs font-mono-num text-amber-300">{selectedPower.cost}⚡</span>
                    <span className="text-xs text-slate-400">· {selectedPower.keyHint}</span>
                  </div>
                  <div className="text-xs font-semibold text-sky-200">{selectedPower.summary}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedPower.detail}</p>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div key="tut-progress" className="tab-panel-enter space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">
                Tudo pronto para duelar! Confira como evoluir rápido sua conta em Arremesso -W:
              </p>

              <div className="divide-y divide-sky-400/12 rounded-xl bg-[#071124] border border-sky-400/20 px-4">
                {[
                  {
                    title: '01. Modos de Jogo',
                    body: 'Treine contra Alvo ou Bot IA no Treino, dispute Ranqueada para subir de Elo e enfrente jogadores Online ou em 2P Local.',
                  },
                  {
                    title: '02. Armas, Skins e Camuflagens',
                    body: 'Abra baús na Loja para liberar novas armas e conquiste skins Ouro e Diamante jogando e vencendo batalhas.',
                  },
                  {
                    title: '03. Pets e Coleiras',
                    body: 'Cada pet acompanha você nas lutas. Complete partidas com o pet equipado para liberar pingentes de Bronze a Diamante.',
                  },
                  {
                    title: '04. Recompensa Semanal e Atributos',
                    body: 'Colete prêmios de segunda a sexta (com arma Épica na sexta) e equipe Pérolas na aba Atributos para ficar mais forte.',
                  },
                ].map((item) => (
                  <div key={item.title} className="py-3">
                    <div className="font-display text-sm font-extrabold text-white">{item.title}</div>
                    <p className="text-xs text-slate-300 leading-relaxed mt-0.5">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3 border-t border-sky-400/16 bg-[#071124]/90 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => {
              sound.playClick();
              setStep((s) => Math.max(0, s - 1));
            }}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0d1c38] hover:bg-[#142a52] disabled:opacity-35 border border-sky-400/24 text-xs font-bold text-slate-100 flex items-center gap-1 whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setStep((s) => Math.min(STEPS.length - 1, s + 1));
              }}
              className="min-h-[42px] px-5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-xs sm:text-sm font-display font-extrabold text-white flex items-center gap-1 whitespace-nowrap"
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#0d1c38] hover:bg-[#142a52] border border-sky-400/28 text-xs font-bold text-slate-100 whitespace-nowrap"
              >
                Ir ao Lobby
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playCoin();
                  onStartTraining();
                }}
                className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-xs sm:text-sm font-display font-extrabold text-slate-950 whitespace-nowrap"
              >
                Praticar no Treino
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
