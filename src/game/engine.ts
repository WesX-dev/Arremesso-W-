import {
  computeEffectiveCombatStats,
  sanitizeCharacterAttributes,
  ZERO_CHARACTER_ATTRIBUTES,
} from './attributes';
import { type ChatBubbleId, sanitizeChatBubbleId } from './chatBubbles';
import {
  ARENA_MAP,
  DEATH_EFFECT_MAP,
  getPetAttributes,
  getWeaponCraterSpec,
  MAX_TERRAIN_EXCAVATION,
  TERRAIN_ABYSS_LIMIT,
  WEAPON_MAP,
} from './data';
import {
  MatchParticipant,
  MatchSeedConfig,
  RemoteAimPayload,
  ShotBroadcastPayload,
  TurnSyncPayload,
} from './multiplayerTypes';
import { DragVisualState, renderGameScene } from './renderer';
import { sound } from './sound';
import { DEFAULT_SETTINGS } from './storage';
import {
  ActiveBattlePowers,
  AimSnapshot,
  ArenaId,
  BattlePowerId,
  CameraZoomMode,
  CharacterAttributes,
  CharacterId,
  DeathEffectId,
  Difficulty,
  EarringId,
  EyeStyleId,
  FighterState,
  FloatingCallout,
  GameMode,
  GameSettings,
  HairColorId,
  HairId,
  HatId,
  HudFighterItem,
  HudSnapshot,
  KillCamHudState,
  MatchParticipantSummary,
  MatchSummary,
  MouthAccessoryId,
  OutfitColorId,
  OutfitId,
  OwnedPetId,
  Particle,
  PetId,
  PetPendantId,
  PowerFloatAlert,
  Projectile,
  StuckWeapon,
  TeamSize,
  TerrainCrater,
  TerrainImpactMark,
  TitleId,
  TrainingDummyMode,
  TrainingTargetState,
  TurnOrderEntry,
  TurnPhase,
  WeaponKind,
  WeaponSkinId,
  WingId,
} from './types';

interface KillCamFrame {
  time: number;
  camX: number;
  camY: number;
  camZoom: number;
  shakeX: number;
  shakeY: number;
  screenFlashAlpha: number;
  screenFlashColor: string;
  wind: number;
  activeTurn: 'left' | 'right';
  activeSlotId: string;
  fighters: FighterState[];
  projectiles: Projectile[];
  stuckWeapons: StuckWeapon[];
  terrainMarks: TerrainImpactMark[];
  particles: Particle[];
  callouts: FloatingCallout[];
}

interface KillCamMeta {
  killerLabel: string;
  killerCharacterId: CharacterId;
  killerWeaponKind: WeaponKind;
  killerSide: 'left' | 'right';
  victimLabel: string;
  victimCharacterId: CharacterId;
  victimSide: 'left' | 'right';
  wasHeadshot: boolean;
  lethalDamage: number;
  distanceMeters: number;
  deathEffectLabel: string;
}

const GRAVITY = 880;
const MAX_LAUNCH_SPEED = 1190;
const MIN_LAUNCH_SPEED = 290;
const PIXELS_PER_METER = 34;
const FIXED_PHYSICS_DT = 1 / 120;
const MAX_ENERGY = 100;
const TURN_ENERGY_REGEN = 35;
const TURN_TIME_LIMIT = 15;

export const BATTLE_POWER_COSTS: Record<BattlePowerId, number> = {
  freeze: 40,
  double_shot: 50,
  triple_shot: 45,
  shield: 35,
  invisible: 40,
  paper_plane: 60,
};

export const BATTLE_POWER_DELAYS: Record<BattlePowerId, number> = {
  freeze: 65,
  double_shot: 115,
  triple_shot: 130,
  shield: 45,
  invisible: 35,
  paper_plane: 75,
};

export const MAX_POWER_USES_PER_MATCH = {
  freeze: 2,
  paper_plane: 2,
  shield: 2,
  invisible: 2,
} as const;

export const SHIELD_DURATION_TURNS = 3;
export const SHIELD_COOLDOWN_TURNS = 2;
export const INVISIBLE_DURATION_TURNS = 3;

const BASE_SHOT_DELAY = 100;
const SKIP_TURN_DELAY = 85;
const WALK_SPEED_PX_PER_SEC = 128;
const WALK_ENERGY_PER_SEC = 24;
const WALK_DELAY_PER_PX = 0.14;

function stepSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): [number, number] {
  const force = (target - value) * stiffness - velocity * damping;
  const nextVel = velocity + force * dt;
  const nextVal = value + nextVel * dt;
  return [nextVal, nextVel];
}

function closestPointOnSegment(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  px: number,
  py: number
): { x: number; y: number; dist: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    return { x: bx, y: by, dist: Math.hypot(px - bx, py - by) };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  return { x: cx, y: cy, dist: Math.hypot(px - cx, py - cy) };
}

export interface EngineConfig {
  mode: GameMode;
  teamSize?: TeamSize;
  isRanked?: boolean;
  arenaId: ArenaId;
  difficulty: Difficulty;
  leftNick: string;
  leftLevel: number;
  leftRankPoints: number;
  leftVipLevel?: number;
  leftTitle?: TitleId;
  leftPet?: PetId;
  leftPetPendant?: PetPendantId;
  leftPetPendantLetter?: string;
  rightNick: string;
  rightLevel: number;
  rightRankPoints: number;
  rightVipLevel?: number;
  rightTitle?: TitleId;
  rightPet?: PetId;
  rightPetPendant?: PetPendantId;
  rightPetPendantLetter?: string;
  leftCharacterId: CharacterId;
  rightCharacterId: CharacterId;
  leftWeaponKind: WeaponKind;
  rightWeaponKind: WeaponKind;
  leftWeaponSkin?: WeaponSkinId;
  rightWeaponSkin?: WeaponSkinId;
  leftOutfitId?: OutfitId;
  rightOutfitId?: OutfitId;
  leftOutfitColor?: OutfitColorId;
  rightOutfitColor?: OutfitColorId;
  leftWingsId?: WingId;
  rightWingsId?: WingId;
  leftHairId?: HairId;
  rightHairId?: HairId;
  leftHairColor?: HairColorId;
  rightHairColor?: HairColorId;
  leftEyesId?: EyeStyleId;
  rightEyesId?: EyeStyleId;
  leftMouthId?: MouthAccessoryId;
  rightMouthId?: MouthAccessoryId;
  leftEarringId?: EarringId;
  rightEarringId?: EarringId;
  leftHatId?: HatId;
  rightHatId?: HatId;
  leftAttributes?: CharacterAttributes;
  rightAttributes?: CharacterAttributes;
  leftDeathEffectId: DeathEffectId;
  rightDeathEffectId: DeathEffectId;
  participants?: MatchParticipant[] | null;
  localClientId?: string;
  onlineSeed?: MatchSeedConfig | null;
  onlineBotRoomCode?: string | null;
  onLocalAimUpdate?: (
    active: boolean,
    angleDeg: number,
    powerPct: number,
    slotId?: string,
    extra?: {
      posX?: number;
      energy?: number;
      powers?: ActiveBattlePowers;
      instantPower?: 'shield' | 'invisible';
    }
  ) => void;
  onLocalShotFire?: (
    angleDeg: number,
    powerPct: number,
    slotId?: string,
    powers?: ActiveBattlePowers
  ) => void;
  onLocalTurnResolved?: (payload: {
    shotSeq: number;
    leftHp: number;
    rightHp: number;
    hpBySlot: Record<string, number>;
    energyBySlot?: Record<string, number>;
    frozenBySlot?: Record<string, number>;
    shieldHpBySlot?: Record<string, number>;
    shieldTurnsBySlot?: Record<string, number>;
    shieldCooldownBySlot?: Record<string, number>;
    invisibleTurnsBySlot?: Record<string, number>;
    posXBySlot?: Record<string, number>;
    delayBySlot?: Record<string, number>;
    turnStolen?: boolean;
    deadSlots: string[];
    dizzySlotId: string | null;
    isFinishHim: boolean;
    nextTurn: 'left' | 'right';
    nextSlotId: string;
    matchWinner: 'left' | 'right' | null;
    timedOut?: boolean;
  }) => void;
  onHudUpdate: (hud: HudSnapshot) => void;
  onMatchEnd: (summary: MatchSummary) => void;
  onKillCamReplayEnd?: () => void;
  settings?: GameSettings;
}

export class ArremessoEngine {
  private config: EngineConfig;
  private settings: GameSettings;
  private teamSize: TeamSize = 1;
  private worldWidth = 2750;
  private baseGroundY = 520;
  private terrainSeeds: number[] = [];

  private fighters: FighterState[] = [];
  private trainingTarget: TrainingTargetState | null = null;
  private projectiles: Projectile[] = [];
  private stuckWeapons: StuckWeapon[] = [];
  private terrainMarks: TerrainImpactMark[] = [];
  private terrainCraters: TerrainCrater[] = [];
  private craterSampleStep = 4;
  private craterDepthMap: Float32Array = new Float32Array(760);
  private lastCraterBlockedBannerTime = -10;
  private particles: Particle[] = [];
  private callouts: FloatingCallout[] = [];
  private props: Array<{ x: number; scale: number; seed: number }> = [];
  private clouds: Array<{ x: number; y: number; scale: number; speed: number }> = [];

  private phase: TurnPhase = 'AIMING';
  private activeTurn: 'left' | 'right' = 'left';
  private activeSlotId = 'left_0';
  private localSide: 'left' | 'right' = 'left';
  private localSlotId = 'left_0';
  private lastSlotIndexBySide: Record<'left' | 'right', number> = { left: -1, right: -1 };
  private wind = 0;
  private time = 0;
  private physicsAccumulator = 0;
  private hitstopTimer = 0;
  private slowMoTimer = 0;
  private impactPauseTimer = 0;
  private deathAnimTimer = 0;
  private deathWinnerSide: 'left' | 'right' = 'left';
  private focusDeadSlotId: string | null = null;
  private deathCinemaTimer = 0;
  private deathCinemaMax = 1.95;
  private deathCinemaColor = '#facc15';
  private deathCinemaWorldX = 0;
  private deathCinemaWorldY = 0;
  private trainingDummyMode: TrainingDummyMode = 'target';
  private trainingBotRespawnTimer = 0;
  private trainingDeathCamTimer = 0;
  private trainingBotVariantIdx = 0;
  private turnBanner: string | null = null;
  private turnBannerTimer = 0;
  private isFinishHim = false;

  // Final KillCam (adaptive rolling ring buffer + cinematic slow-motion player)
  private static readonly KILLCAM_CAPACITY = 160;
  private static readonly EMPTY_ARR: never[] = [];
  private killCamBuffer: KillCamFrame[] = [];
  private killCamWriteIdx = 0;
  private killCamClip: KillCamFrame[] = [];
  private killCamRecordAccum = 0;
  private killCamImpactTime = 0;
  private killCamCursorTime = 0;
  private killCamSpeedMult = 1;
  private killCamImpactSoundPlayed = false;
  private killCamIsReplay = false;
  private killCamMeta: KillCamMeta | null = null;
  private lastLethalShot: {
    killerSlotId: string;
    victimSlotId: string;
    wasHeadshot: boolean;
    lethalDamage: number;
    distanceMeters: number;
    weaponKind: WeaponKind;
  } | null = null;

  // Online multiplayer deterministic tracking
  private lastExecutedShotSeq = 0;
  private pendingNextWind: number | null = null;
  private awaitingTurnSync = false;
  private remoteAim: RemoteAimPayload | null = null;
  private remoteSelectedPowers: ActiveBattlePowers = {
    freeze: false,
    doubleShot: false,
    tripleShot: false,
    paperPlane: false,
  };

  // Human-like Bot aiming & tactical walking state (per bot slot)
  private aiThinkTimer = 0;
  private aiThinkDuration = 1.3;
  private aiPlannedAngle = 45;
  private aiPlannedPower = 75;
  private aiTargetSlotId: string | null = null;
  private aiWalkTargetX: number | null = null;
  private aiWalkEnergyReserve = 0;
  private aiWalkDone = true;
  private aiPlannedPowers: ActiveBattlePowers = {
    freeze: false,
    doubleShot: false,
    tripleShot: false,
    paperPlane: false,
  };
  private aiLastErrorBySlot: Record<string, number> = {};
  private aiShotCountBySlot: Record<string, number> = {};

  // DDTank-style Battle Powers, Turn Delay, Walking & 15s Turn Timer
  private selectedPowers: ActiveBattlePowers = {
    freeze: false,
    doubleShot: false,
    tripleShot: false,
    paperPlane: false,
  };
  private lastShotPowersUsed: ActiveBattlePowers = {
    freeze: false,
    doubleShot: false,
    tripleShot: false,
    paperPlane: false,
  };
  private turnBonusDelay = 0;
  private localWalkDir: -1 | 0 | 1 = 0;
  private turnWalkDistance = 0;
  private walkStepAccum = 0;
  private lastWalkSyncMs = 0;
  private turnTimeLeft = TURN_TIME_LIMIT;
  private lastTurnTickSec = TURN_TIME_LIMIT;
  private turnWasSkipped = false;
  private pendingDoubleShot: {
    angleDeg: number;
    powerPct: number;
    specialKind: 'normal' | 'freeze';
    tripleShot: boolean;
    delay: number;
  } | null = null;

  // Camera (critically damped spring + smooth harmonic shake)
  private camX = 360;
  private camY = 430;
  private camZoom = 1;
  private camVx = 0;
  private camVy = 0;
  private camZoomV = 0;
  private targetCamX = 360;
  private targetCamY = 430;
  private targetCamZoom = 1;
  private zoomMode: CameraZoomMode = 'normal';
  private shakeIntensity = 0;
  private shakeTime = 0;
  private screenFlashAlpha = 0;
  private screenFlashColor = '#ffffff';

  // Pointer drag state
  private dragActive = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragCurX = 0;
  private dragCurY = 0;
  private dragCancelX = 0;
  private dragCancelY = 0;
  private dragCancelHovered = false;
  private currentAim: AimSnapshot | null = null;
  private powerAlerts: PowerFloatAlert[] = [];
  private nextPowerAlertId = 1;
  private shownTurnPowerAlertKey: string | null = null;

  // Match stats
  private nextId = 1;
  private localShots = 0;
  private longestHitMeters = 0;
  private hitOccurredThisTurn = false;
  private lastHudPush = 0;
  private lastHudFingerprint = '';
  private viewWidth = 800;
  private viewHeight = 600;

  constructor(config: EngineConfig) {
    this.config = config;
    this.settings = config.settings ?? { ...DEFAULT_SETTINGS };
    this.initMatch();
  }

  public updateSettings(next: GameSettings): void {
    this.settings = next;
  }

  public setZoomMode(mode: CameraZoomMode): void {
    if (this.zoomMode === mode) return;
    this.zoomMode = mode;
    this.pushHud(true);
  }

  public toggleOverviewZoom(): void {
    this.zoomMode = this.zoomMode === 'overview' ? 'normal' : 'overview';
    this.pushHud(true);
  }

  public stepZoom(direction: 'in' | 'out'): void {
    const order: CameraZoomMode[] = ['overview', 'medium', 'normal'];
    const idx = order.indexOf(this.zoomMode);
    const nextIdx =
      direction === 'in'
        ? Math.min(order.length - 1, idx + 1)
        : Math.max(0, idx - 1);
    if (nextIdx !== idx) {
      this.zoomMode = order[nextIdx]!;
      this.pushHud(true);
    }
  }

  public hasKillCamClip(): boolean {
    return this.killCamClip.length >= 14 && this.killCamMeta !== null;
  }

  public skipKillCam(): void {
    if (this.phase !== 'KILLCAM') return;
    this.completeKillCam();
  }

  public replayKillCam(): boolean {
    if (!this.hasKillCamClip()) return false;
    this.phase = 'KILLCAM';
    this.killCamIsReplay = true;
    this.killCamCursorTime = this.killCamClip[0]!.time;
    this.killCamSpeedMult = 0.8;
    this.killCamImpactSoundPlayed = false;
    this.turnBanner = null;
    sound.playKillCamWhoosh();
    this.pushHud(true);
    return true;
  }

  private createFighter(
    slotId: string,
    slotIndex: number,
    side: 'left' | 'right',
    label: string,
    level: number,
    rankPoints: number,
    characterId: CharacterId,
    weaponKind: WeaponKind,
    deathEffectId: DeathEffectId,
    x: number,
    y: number,
    meta?: {
      clientId?: string | null;
      isBot?: boolean;
      vipLevel?: number;
      selectedTitle?: TitleId;
      petId?: PetId;
      petPendant?: PetPendantId;
      petPendantLetter?: string;
      weaponSkin?: WeaponSkinId;
      outfitId?: OutfitId;
      outfitColor?: OutfitColorId;
      wingsId?: WingId;
      hairId?: HairId;
      hairColor?: HairColorId;
      eyesId?: EyeStyleId;
      mouthId?: MouthAccessoryId;
      earringId?: EarringId;
      hatId?: HatId;
      characterAttributes?: CharacterAttributes;
    }
  ): FighterState {
    const petId: PetId = meta?.petId ?? '';
    const petPendant: PetPendantId = meta?.petPendant ?? 'none';
    const petPendantLetter: string = meta?.petPendantLetter ?? 'W';
    const petAttrs = getPetAttributes(petId);
    const weaponSkin: WeaponSkinId =
      meta?.weaponSkin === 'diamond'
        ? 'diamond'
        : meta?.weaponSkin === 'gold'
        ? 'gold'
        : 'default';
    const outfitId: OutfitId = meta?.outfitId ?? 'default';
    const outfitColor: OutfitColorId = meta?.outfitColor ?? 'original';
    const wingsId: WingId = meta?.wingsId ?? 'none';
    const hairId: HairId = meta?.hairId ?? 'default';
    const hairColor: HairColorId = meta?.hairColor ?? 'original';
    const eyesId: EyeStyleId = meta?.eyesId ?? 'default';
    const mouthId: MouthAccessoryId = meta?.mouthId ?? 'none';
    const earringId: EarringId = meta?.earringId ?? 'none';
    const hatId: HatId = meta?.hatId ?? 'none';
    const characterAttributes = sanitizeCharacterAttributes(meta?.characterAttributes);
    const combatStats = computeEffectiveCombatStats(characterAttributes, weaponSkin, petAttrs, outfitId);
    const maxHp = 100 + combatStats.bonusHp;
    const maxEnergy = MAX_ENERGY + combatStats.bonusMaxEnergy;
    return {
      slotId,
      slotIndex,
      side,
      clientId: meta?.clientId ?? undefined,
      isBot: Boolean(meta?.isBot),
      label,
      level,
      rankPoints,
      vipLevel: Math.max(0, Math.floor(meta?.vipLevel ?? 0)),
      selectedTitle: meta?.selectedTitle ?? '',
      petId,
      petPendant,
      petPendantLetter,
      characterId,
      weaponKind,
      weaponSkin,
      outfitId,
      outfitColor,
      wingsId,
      hairId,
      hairColor,
      eyesId,
      mouthId,
      earringId,
      hatId,
      characterAttributes,
      deathEffectId,
      x,
      y,
      fallVy: 0,
      hp: maxHp,
      maxHp,
      energy: maxEnergy,
      maxEnergy,
      displayEnergy: maxEnergy,
      freezeUsesLeft: MAX_POWER_USES_PER_MATCH.freeze,
      paperPlaneUsesLeft: MAX_POWER_USES_PER_MATCH.paper_plane,
      shieldUsesLeft: MAX_POWER_USES_PER_MATCH.shield,
      invisibleUsesLeft: MAX_POWER_USES_PER_MATCH.invisible,
      shieldHp: 0,
      shieldMaxHp: Math.round(maxHp * 0.55),
      shieldTurns: 0,
      shieldCooldownTurns: 0,
      invisibleTurns: 0,
      frozenTurns: 0,
      facing: side === 'left' ? 1 : -1,
      hurtTimer: 0,
      throwAnimTimer: 0,
      dizzy: false,
      lastAim: null,
      hitCount: 0,
      headshotCount: 0,
      killCount: 0,
      smoothAimPower: 0,
      smoothAimAngle: 35,
      squashX: 1,
      squashY: 1,
      squashVelX: 0,
      squashVelY: 0,
      bodyOffsetX: 0,
      bodyVelX: 0,
      bodyOffsetY: 0,
      bodyVelY: 0,
      torsoTilt: 0,
      torsoTiltVel: 0,
      headTilt: 0,
      headTiltVel: 0,
      hairSwing: 0,
      hairSwingVel: 0,
      readyBlend: 0,
      stridePhase: 0,
      lastLaunchAngle: side === 'left' ? -0.6 : -Math.PI + 0.6,
      terrainSlope: this.getTerrainSlope(x),
      throwArmAngle: 1.04,
      throwArmVel: 0,
      frontArmAngle: 0.24,
      frontArmVel: 0,
      displayHp: maxHp,
      damageTrailHp: maxHp,
      blinkTimer: 1.5 + Math.random() * 2.5,
      isBlinking: false,
      lookAngle: 0,
      lookTargetX: side === 'left' ? 1 : -1,
      lookTargetY: 0,
      emoteText: null,
      emoteEmojiId: null,
      emoteBubbleId: 'classic',
      emoteTimer: 0,
      emoteMaxDuration: 2.3,
      isDead: false,
      deathTimer: 0,
      deathOffsetX: 0,
      deathOffsetY: 0,
      deathVx: 0,
      deathVy: 0,
      deathRot: 0,
      deathScale: 1,
      deathHidden: false,
      skyGlintSpawned: false,
      skyTrailAccum: 0,
      victoryJumpTimer: 0,
      delay: 0,
      walkDir: 0,
      walkBlend: 0,
      petReactTimer: 0,
      petReactType: '',
      selfHitSurviving: false,
      fallingIntoAbyss: false,
    };
  }

  private getSlotX(side: 'left' | 'right', slotIndex: number, baseRightX: number): number {
    if (side === 'left') {
      if (this.teamSize === 1) return 320;
      return 245 + slotIndex * 134;
    }
    return baseRightX + slotIndex * 128;
  }

  private initMatch(): void {
    const seed = this.config.mode === 'duel_online' ? this.config.onlineSeed : null;
    this.teamSize = seed?.teamSize ?? this.config.teamSize ?? 1;

    if (seed) {
      this.terrainSeeds = [...seed.terrainSeeds];
      this.localSide = seed.localSide;
      this.localSlotId = seed.localSlotId || `${seed.localSide}_0`;
      this.activeTurn = seed.startingTurn;
      this.activeSlotId = seed.startingSlotId || `${seed.startingTurn}_0`;
      this.wind = seed.initialWind;
    } else {
      this.terrainSeeds = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        0.7 + Math.random() * 0.5,
      ];
      this.localSide = 'left';
      this.localSlotId = 'left_0';
      this.activeTurn = 'left';
      this.activeSlotId = 'left_0';
      this.rollWind();
    }

    this.lastSlotIndexBySide = { left: -1, right: -1 };
    this.projectiles = [];
    this.stuckWeapons = [];
    this.terrainMarks = [];
    this.terrainCraters = [];
    this.resetCraterDepthMap();
    this.lastCraterBlockedBannerTime = -10;
    this.particles = [];
    this.callouts = [];
    this.powerAlerts = [];
    this.shownTurnPowerAlertKey = null;
    this.dragCancelHovered = false;
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.impactPauseTimer = 0;
    this.deathAnimTimer = 0;
    this.focusDeadSlotId = null;
    this.physicsAccumulator = 0;
    this.lastExecutedShotSeq = 0;
    this.pendingNextWind = null;
    this.awaitingTurnSync = false;
    this.remoteAim = null;
    this.remoteSelectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.aiLastErrorBySlot = {};
    this.aiShotCountBySlot = {};
    this.aiWalkTargetX = null;
    this.aiWalkDone = true;
    this.localWalkDir = 0;
    this.turnWalkDistance = 0;
    this.walkStepAccum = 0;
    this.localShots = 0;
    this.longestHitMeters = 0;
    this.isFinishHim = false;
    this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.lastShotPowersUsed = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.aiPlannedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.turnBonusDelay = 0;
    this.turnTimeLeft = TURN_TIME_LIMIT;
    this.lastTurnTickSec = TURN_TIME_LIMIT;
    this.turnWasSkipped = false;
    this.pendingDoubleShot = null;

    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: i * 260 + ((i * 73) % 110),
      y: 0.1 + ((i * 37) % 65) / 100,
      scale: 0.78 + ((i * 29) % 55) / 100,
      speed: 0.65 + ((i * 19) % 55) / 100,
    }));

    const baseRightX =
      this.config.mode === 'training'
        ? 320 + 36 * PIXELS_PER_METER
        : seed
        ? seed.rightX
        : (this.teamSize === 1 ? 1580 : this.teamSize === 2 ? 1720 : 1860) +
          Math.floor(Math.random() * 340);

    const farthestRightX = baseRightX + (this.teamSize - 1) * 128;
    this.worldWidth = Math.max(2750, farthestRightX + 520);

    const participants = seed?.participants ?? this.config.participants ?? null;

    if (this.config.mode === 'training') {
      const leftX = 320;
      const leftFighter = this.createFighter(
        'left_0',
        0,
        'left',
        this.config.leftNick,
        this.config.leftLevel,
        this.config.leftRankPoints,
        this.config.leftCharacterId,
        this.config.leftWeaponKind,
        this.config.leftDeathEffectId,
        leftX,
        this.getTerrainY(leftX),
        {
          vipLevel: this.config.leftVipLevel ?? 0,
          selectedTitle: this.config.leftTitle ?? '',
          petId: this.config.leftPet ?? '',
          petPendant: this.config.leftPetPendant ?? 'none',
          petPendantLetter: this.config.leftPetPendantLetter ?? 'W',
          weaponSkin: this.config.leftWeaponSkin ?? 'default',
          outfitId: this.config.leftOutfitId ?? 'default',
          outfitColor: this.config.leftOutfitColor ?? 'original',
          wingsId: this.config.leftWingsId ?? 'none',
          hairId: this.config.leftHairId ?? 'default',
          hairColor: this.config.leftHairColor ?? 'original',
          eyesId: this.config.leftEyesId ?? 'default',
          mouthId: this.config.leftMouthId ?? 'none',
          earringId: this.config.leftEarringId ?? 'none',
          hatId: this.config.leftHatId ?? 'none',
          characterAttributes: this.config.leftAttributes ?? ZERO_CHARACTER_ATTRIBUTES,
        }
      );
      this.fighters = [leftFighter];
      const dummyX = leftX + 36 * PIXELS_PER_METER;
      this.trainingTarget = {
        x: dummyX,
        y: this.getTerrainY(dummyX),
        distanceMeters: 36,
        shots: 0,
        hits: 0,
        headshots: 0,
        streak: 0,
        bestStreak: 0,
        lastDamage: 0,
        flinchTimer: 0,
        recoilAngle: 0,
        recoilVel: 0,
        squashX: 1,
        squashY: 1,
        squashVelX: 0,
        squashVelY: 0,
      };
      this.wind = 0;
      this.trainingDummyMode = 'target';
      this.trainingBotRespawnTimer = 0;
      this.trainingDeathCamTimer = 0;
      this.deathCinemaTimer = 0;
      this.phase = 'AIMING';
      this.showBanner('Modo Treino · Tiros livres', 1.8);
    } else if (participants && participants.length >= 2) {
      this.trainingTarget = null;
      this.fighters = participants.map((p) => {
        const fx = this.getSlotX(p.side, p.slotIndex, baseRightX);
        const fy = this.getTerrainY(fx);
        return this.createFighter(
          p.slotId,
          p.slotIndex,
          p.side,
          p.loadout.nick,
          p.loadout.level,
          p.loadout.rankPoints,
          p.loadout.characterId,
          p.loadout.weaponKind,
          p.loadout.deathEffectId,
          fx,
          fy,
          {
            clientId: p.clientId,
            isBot: p.isBot,
            vipLevel: p.loadout.vipLevel ?? 0,
            selectedTitle: p.loadout.selectedTitle ?? '',
            petId: p.loadout.selectedPet ?? '',
            petPendant: p.loadout.selectedPetPendant ?? 'none',
            petPendantLetter: p.loadout.selectedPetPendantLetter ?? 'W',
            weaponSkin: p.loadout.weaponSkin ?? 'default',
            outfitId: p.loadout.selectedOutfit ?? 'default',
            outfitColor: p.loadout.selectedOutfitColor ?? 'original',
            wingsId: p.loadout.selectedWings ?? 'none',
            hairId: p.loadout.selectedHair ?? 'default',
            hairColor: p.loadout.selectedHairColor ?? 'original',
            eyesId: p.loadout.selectedEyes ?? 'default',
            mouthId: p.loadout.selectedMouth ?? 'none',
            earringId: p.loadout.selectedEarring ?? 'none',
            hatId: p.loadout.selectedHat ?? 'none',
            characterAttributes: p.loadout.characterAttributes ?? ZERO_CHARACTER_ATTRIBUTES,
          }
        );
      });

      const localParticipant = this.fighters.find(
        (f) => f.slotId === this.localSlotId || (!f.isBot && f.side === this.localSide)
      );
      if (localParticipant) {
        this.localSlotId = localParticipant.slotId;
        this.localSide = localParticipant.side;
      }

      this.initializeFighterDelays();
      const teamTag = this.teamSize > 1 ? ` ${this.teamSize}x${this.teamSize}` : '';
      const prefix = this.config.isRanked ? `Ranqueada${teamTag}` : `Online${teamTag}`;
      this.enterTurnPhase(true, prefix);
    } else {
      const leftX = 320;
      const rightX = baseRightX;
      const leftFighter = this.createFighter(
        'left_0',
        0,
        'left',
        this.config.mode === 'duel_local' ? 'Jogador 1' : this.config.leftNick,
        this.config.leftLevel,
        this.config.leftRankPoints,
        this.config.leftCharacterId,
        this.config.leftWeaponKind,
        this.config.leftDeathEffectId,
        leftX,
        this.getTerrainY(leftX),
        {
          isBot: false,
          vipLevel: this.config.leftVipLevel ?? 0,
          selectedTitle: this.config.leftTitle ?? '',
          petId: this.config.leftPet ?? '',
          petPendant: this.config.leftPetPendant ?? 'none',
          petPendantLetter: this.config.leftPetPendantLetter ?? 'W',
          weaponSkin: this.config.leftWeaponSkin ?? 'default',
          outfitId: this.config.leftOutfitId ?? 'default',
          outfitColor: this.config.leftOutfitColor ?? 'original',
          wingsId: this.config.leftWingsId ?? 'none',
          hairId: this.config.leftHairId ?? 'default',
          hairColor: this.config.leftHairColor ?? 'original',
          eyesId: this.config.leftEyesId ?? 'default',
          mouthId: this.config.leftMouthId ?? 'none',
          earringId: this.config.leftEarringId ?? 'none',
          hatId: this.config.leftHatId ?? 'none',
          characterAttributes: this.config.leftAttributes ?? ZERO_CHARACTER_ATTRIBUTES,
        }
      );
      const offlineBotPetPool: readonly OwnedPetId[] = [
        'pig',
        'frog',
        'siamese_cat',
        'spider',
        'bat',
        'scorpion',
        'boar',
        'pitbull',
        'bear',
        'owl',
        'bull',
        'moose',
        'gorilla',
        'rhino',
        'tiger',
      ];
      const offlineBotPet: PetId =
        this.config.mode === 'duel_ai' && !this.config.rightPet && !this.config.onlineBotRoomCode
          ? Math.random() < 0.5
            ? offlineBotPetPool[Math.floor(Math.random() * offlineBotPetPool.length)] ?? 'pig'
            : ''
          : this.config.rightPet ?? '';
      const rightFighter = this.createFighter(
        'right_0',
        0,
        'right',
        this.config.mode === 'duel_local' ? 'Jogador 2' : this.config.rightNick,
        this.config.rightLevel,
        this.config.rightRankPoints,
        this.config.rightCharacterId,
        this.config.rightWeaponKind,
        this.config.rightDeathEffectId,
        rightX,
        this.getTerrainY(rightX),
        {
          isBot: this.config.mode === 'duel_ai',
          vipLevel: this.config.rightVipLevel ?? 0,
          selectedTitle: this.config.rightTitle ?? '',
          petId: offlineBotPet,
          petPendant: this.config.rightPetPendant ?? 'none',
          petPendantLetter: this.config.rightPetPendantLetter ?? 'W',
          weaponSkin: this.config.rightWeaponSkin ?? 'default',
          outfitId: this.config.rightOutfitId ?? 'default',
          outfitColor: this.config.rightOutfitColor ?? 'original',
          wingsId: this.config.rightWingsId ?? 'none',
          hairId: this.config.rightHairId ?? 'default',
          hairColor: this.config.rightHairColor ?? 'original',
          eyesId: this.config.rightEyesId ?? 'default',
          mouthId: this.config.rightMouthId ?? 'none',
          earringId: this.config.rightEarringId ?? 'none',
          hatId: this.config.rightHatId ?? 'none',
          characterAttributes: this.config.rightAttributes ?? ZERO_CHARACTER_ATTRIBUTES,
        }
      );
      this.fighters = [leftFighter, rightFighter];
      this.initializeFighterDelays();
      this.trainingTarget = null;
      this.phase = 'AIMING';
      this.showBanner(
        this.config.isRanked
          ? `Ranqueada · ${this.config.leftNick} vs ${this.config.rightNick}`
          : this.config.mode === 'duel_local'
          ? 'Vez do Jogador 1'
          : `${this.config.leftNick} vs ${this.config.rightNick}`,
        2.0
      );
    }

    // Deterministic decorative props based on terrainSeeds (extended past map edges so wide screens never see barren ground)
    this.props = [];
    let propCursor = -760;
    let idx = 0;
    while (propCursor < this.worldWidth + 760) {
      const nearFighter = this.fighters.some((f) => Math.abs(f.x - propCursor) < 72);
      const nearDummy = this.trainingTarget
        ? Math.abs(this.trainingTarget.x - propCursor) < 98
        : false;
      if (!nearFighter && !nearDummy) {
        const pseudo = Math.abs(Math.sin((idx + 1) * 12.9898 + (this.terrainSeeds[0] ?? 1)));
        this.props.push({
          x: propCursor,
          scale: 0.72 + pseudo * 0.52,
          seed: pseudo,
        });
      }
      propCursor += 165 + ((idx * 53) % 95);
      idx += 1;
    }

    const startFocus = this.getActiveFighter();
    this.camX = startFocus.x + startFocus.facing * 180;
    this.camY = startFocus.y - 90;
    this.camVx = 0;
    this.camVy = 0;
    this.camZoomV = 0;
    this.targetCamX = this.camX;
    this.targetCamY = this.camY;
    this.pushHud(true);
  }

  private getViewerSide(): 'left' | 'right' {
    if (this.config.mode === 'training') return 'left';
    if (this.config.mode === 'duel_local') return this.activeTurn;
    return this.localSide;
  }

  private isFighterHiddenFromViewer(f: FighterState): boolean {
    if (f.isDead || f.invisibleTurns <= 0) return false;
    return f.side !== this.getViewerSide();
  }

  private getPowerAlertKind(powers: ActiveBattlePowers): PowerFloatAlert['kind'] | null {
    if (powers.paperPlane) return 'paper_plane';
    if (powers.doubleShot && powers.tripleShot) return 'double_triple';
    if (powers.freeze && powers.tripleShot) return 'freeze_triple';
    if (powers.freeze && powers.doubleShot) return 'freeze_double';
    if (powers.tripleShot) return 'triple_shot';
    if (powers.freeze) return 'freeze';
    if (powers.doubleShot) return 'double_shot';
    return null;
  }

  private getSelectedShotPowersCost(powers: ActiveBattlePowers): number {
    if (powers.paperPlane) return BATTLE_POWER_COSTS.paper_plane;
    return (
      (powers.freeze ? BATTLE_POWER_COSTS.freeze : 0) +
      (powers.doubleShot ? BATTLE_POWER_COSTS.double_shot : 0) +
      (powers.tripleShot ? BATTLE_POWER_COSTS.triple_shot : 0)
    );
  }

  private pruneUnaffordableSelectedPowers(energy: number): void {
    if (this.selectedPowers.paperPlane && energy < BATTLE_POWER_COSTS.paper_plane) {
      this.selectedPowers.paperPlane = false;
    }
    while (this.getSelectedShotPowersCost(this.selectedPowers) > energy) {
      if (this.selectedPowers.tripleShot) {
        this.selectedPowers.tripleShot = false;
      } else if (this.selectedPowers.doubleShot) {
        this.selectedPowers.doubleShot = false;
      } else if (this.selectedPowers.freeze) {
        this.selectedPowers.freeze = false;
      } else {
        break;
      }
    }
  }

  private activateInstantPower(fighter: FighterState, kind: 'shield' | 'invisible', fromRemote = false): boolean {
    if (kind === 'shield') {
      if (!fromRemote) {
        if (fighter.shieldUsesLeft <= 0) {
          sound.playClick();
          this.showBanner(`Escudo esgotado (máx. ${MAX_POWER_USES_PER_MATCH.shield} por partida)`, 1.25);
          return false;
        }
        if (fighter.shieldTurns > 0 && fighter.shieldHp > 0) {
          sound.playClick();
          this.showBanner('Escudo já está ativo!', 1.05);
          return false;
        }
        if (fighter.shieldCooldownTurns > 0) {
          sound.playClick();
          this.showBanner(`Escudo recarregando (${fighter.shieldCooldownTurns} turno${fighter.shieldCooldownTurns > 1 ? 's' : ''})`, 1.2);
          return false;
        }
        if (fighter.energy < BATTLE_POWER_COSTS.shield) {
          sound.playClick();
          this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.shield} necessária)`, 1.15);
          return false;
        }
        fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.shield);
        this.pruneUnaffordableSelectedPowers(fighter.energy);
      }
      fighter.shieldUsesLeft = Math.max(0, fighter.shieldUsesLeft - 1);
      fighter.shieldMaxHp = Math.max(45, Math.round(fighter.maxHp * 0.55));
      fighter.shieldHp = fighter.shieldMaxHp;
      fighter.shieldTurns = SHIELD_DURATION_TURNS;
      fighter.shieldCooldownTurns = SHIELD_COOLDOWN_TURNS;
      this.turnBonusDelay += BATTLE_POWER_DELAYS.shield;

      if (!this.isFighterHiddenFromViewer(fighter)) {
        sound.playShieldCast();
        this.spawnRing(fighter.x, fighter.y - 46, '#38bdf8', 74, 0.72, 0.36);
        this.spawnPowerFloatAlert(fighter, 'shield', 'equip');
      }
      return true;
    }

    // Invisible power
    if (!fromRemote) {
      if (fighter.invisibleUsesLeft <= 0) {
        sound.playClick();
        this.showBanner(`Invisível esgotado (máx. ${MAX_POWER_USES_PER_MATCH.invisible} por partida)`, 1.25);
        return false;
      }
      if (fighter.invisibleTurns > 0) {
        sound.playClick();
        this.showBanner('Você já está invisível!', 1.05);
        return false;
      }
      if (fighter.energy < BATTLE_POWER_COSTS.invisible) {
        sound.playClick();
        this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.invisible} necessária)`, 1.15);
        return false;
      }
      fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.invisible);
      this.pruneUnaffordableSelectedPowers(fighter.energy);
    }
    fighter.invisibleUsesLeft = Math.max(0, fighter.invisibleUsesLeft - 1);
    fighter.invisibleTurns = INVISIBLE_DURATION_TURNS;
    this.turnBonusDelay += BATTLE_POWER_DELAYS.invisible;

    // Only allies (and the caster) hear/see the stealth cloak shimmer; opponents see nothing!
    if (fighter.side === this.getViewerSide()) {
      sound.playInvisibleCast();
      this.spawnBurst(fighter.x, fighter.y - 44, '#c4b5fd', 10, 'puff', 0.72);
      this.spawnPowerFloatAlert(fighter, 'invisible', 'equip');
    }
    return true;
  }

  private revealInvisibleFighter(target: FighterState): void {
    if (target.invisibleTurns <= 0) return;
    target.invisibleTurns = 0;
    sound.playInvisibleReveal();
    this.spawnRing(target.x, target.y - 48, '#c084fc', 64, 0.75, 0.32);
    this.spawnBurst(target.x, target.y - 44, '#e9d5ff', 8, 'puff', 0.65);
    this.addCallout(
      target.x,
      target.y - 118,
      'REVELADO!',
      undefined,
      '#d8b4fe',
      0.86,
      false,
      0.95
    );
  }

  private spawnPowerFloatAlert(
    fighter: FighterState,
    kind: PowerFloatAlert['kind'],
    stage: 'equip' | 'launch'
  ): void {
    // Never leak floating power indicators for an invisible enemy!
    if (this.isFighterHiddenFromViewer(fighter)) return;
    const turnKey = `${fighter.slotId}:${kind}`;
    // Never show a duplicate alert on shot launch if we already showed it when this power was selected this turn
    if (stage === 'launch' && this.shownTurnPowerAlertKey === turnKey) {
      return;
    }
    this.shownTurnPowerAlertKey = turnKey;
    // Replace any active floating icon for the same fighter so icons never stack or duplicate
    this.powerAlerts = this.powerAlerts.filter((a) => a.fighterLabel !== fighter.label);
    this.powerAlerts.push({
      id: this.nextPowerAlertId++,
      kind,
      fighterLabel: fighter.label,
      side: fighter.side,
      worldX: fighter.x,
      worldY: fighter.y - 102,
      age: 0,
      maxAge: 1.3,
      stage,
    });
    if (this.powerAlerts.length > 3) {
      this.powerAlerts.shift();
    }
  }

  public toggleBattlePower(powerId: BattlePowerId): void {
    if (this.config.mode === 'training') return;
    if (this.phase !== 'AIMING' && this.phase !== 'FINISH_HIM') return;
    if (!this.isLocalPlayersTurn() || this.dragActive) return;

    const fighter = this.getActiveFighter();
    if (fighter.isDead || fighter.frozenTurns > 0) return;

    if (powerId === 'shield' || powerId === 'invisible') {
      const ok = this.activateInstantPower(fighter, powerId, false);
      if (ok && this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          energy: Math.round(fighter.energy),
          powers: { ...this.selectedPowers },
          instantPower: powerId,
        });
      }
      this.pushHud(true);
      return;
    }

    if (powerId === 'paper_plane') {
      if (this.selectedPowers.paperPlane) {
        this.selectedPowers.paperPlane = false;
        sound.playPowerToggle(false);
      } else if (fighter.paperPlaneUsesLeft <= 0) {
        sound.playClick();
        this.showBanner(
          `Avião esgotado (máx. ${MAX_POWER_USES_PER_MATCH.paper_plane} por partida)`,
          1.25
        );
      } else if (fighter.energy >= BATTLE_POWER_COSTS.paper_plane) {
        this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: true };
        sound.playPowerToggle(true);
        this.spawnPowerFloatAlert(fighter, 'paper_plane', 'equip');
      } else {
        sound.playClick();
        this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.paper_plane} necessária)`, 1.15);
      }
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
      return;
    }

    if (powerId === 'freeze') {
      if (this.selectedPowers.freeze) {
        this.selectedPowers.freeze = false;
        sound.playPowerToggle(false);
      } else if (fighter.freezeUsesLeft <= 0) {
        sound.playClick();
        this.showBanner(
          `Gelo esgotado (máx. ${MAX_POWER_USES_PER_MATCH.freeze} por partida)`,
          1.25
        );
      } else {
        const candidate: ActiveBattlePowers = {
          freeze: true,
          doubleShot: this.selectedPowers.doubleShot,
          tripleShot: this.selectedPowers.tripleShot,
          paperPlane: false,
        };
        if (fighter.energy >= this.getSelectedShotPowersCost(candidate)) {
          this.selectedPowers = candidate;
        } else if (
          candidate.tripleShot &&
          fighter.energy >= BATTLE_POWER_COSTS.freeze + BATTLE_POWER_COSTS.triple_shot
        ) {
          this.selectedPowers = { freeze: true, doubleShot: false, tripleShot: true, paperPlane: false };
        } else if (
          candidate.doubleShot &&
          fighter.energy >= BATTLE_POWER_COSTS.freeze + BATTLE_POWER_COSTS.double_shot
        ) {
          this.selectedPowers = { freeze: true, doubleShot: true, tripleShot: false, paperPlane: false };
        } else if (fighter.energy >= BATTLE_POWER_COSTS.freeze) {
          this.selectedPowers = { freeze: true, doubleShot: false, tripleShot: false, paperPlane: false };
        } else {
          sound.playClick();
          this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.freeze} necessária)`, 1.15);
          this.pushHud(true);
          return;
        }
        sound.playPowerToggle(true);
        const alertKind = this.getPowerAlertKind(this.selectedPowers);
        if (alertKind) this.spawnPowerFloatAlert(fighter, alertKind, 'equip');
      }
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
      return;
    }

    if (powerId === 'double_shot') {
      if (this.selectedPowers.doubleShot) {
        this.selectedPowers.doubleShot = false;
        sound.playPowerToggle(false);
      } else {
        const candidate: ActiveBattlePowers = {
          freeze: this.selectedPowers.freeze && fighter.freezeUsesLeft > 0,
          doubleShot: true,
          tripleShot: this.selectedPowers.tripleShot,
          paperPlane: false,
        };
        if (fighter.energy >= this.getSelectedShotPowersCost(candidate)) {
          this.selectedPowers = candidate;
        } else if (
          candidate.tripleShot &&
          fighter.energy >= BATTLE_POWER_COSTS.double_shot + BATTLE_POWER_COSTS.triple_shot
        ) {
          this.selectedPowers = { freeze: false, doubleShot: true, tripleShot: true, paperPlane: false };
        } else if (
          candidate.freeze &&
          fighter.energy >= BATTLE_POWER_COSTS.double_shot + BATTLE_POWER_COSTS.freeze
        ) {
          this.selectedPowers = { freeze: true, doubleShot: true, tripleShot: false, paperPlane: false };
        } else if (fighter.energy >= BATTLE_POWER_COSTS.double_shot) {
          this.selectedPowers = { freeze: false, doubleShot: true, tripleShot: false, paperPlane: false };
        } else {
          sound.playClick();
          this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.double_shot} necessária)`, 1.15);
          this.pushHud(true);
          return;
        }
        sound.playPowerToggle(true);
        const alertKind = this.getPowerAlertKind(this.selectedPowers);
        if (alertKind) this.spawnPowerFloatAlert(fighter, alertKind, 'equip');
      }
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
      return;
    }

    if (powerId === 'triple_shot') {
      if (this.selectedPowers.tripleShot) {
        this.selectedPowers.tripleShot = false;
        sound.playPowerToggle(false);
      } else {
        const candidate: ActiveBattlePowers = {
          freeze: this.selectedPowers.freeze && fighter.freezeUsesLeft > 0,
          doubleShot: this.selectedPowers.doubleShot,
          tripleShot: true,
          paperPlane: false,
        };
        if (fighter.energy >= this.getSelectedShotPowersCost(candidate)) {
          this.selectedPowers = candidate;
        } else if (
          candidate.doubleShot &&
          fighter.energy >= BATTLE_POWER_COSTS.triple_shot + BATTLE_POWER_COSTS.double_shot
        ) {
          this.selectedPowers = { freeze: false, doubleShot: true, tripleShot: true, paperPlane: false };
        } else if (
          candidate.freeze &&
          fighter.energy >= BATTLE_POWER_COSTS.triple_shot + BATTLE_POWER_COSTS.freeze
        ) {
          this.selectedPowers = { freeze: true, doubleShot: false, tripleShot: true, paperPlane: false };
        } else if (fighter.energy >= BATTLE_POWER_COSTS.triple_shot) {
          this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: true, paperPlane: false };
        } else {
          sound.playClick();
          this.showBanner(`Energia insuficiente (${BATTLE_POWER_COSTS.triple_shot} necessária)`, 1.15);
          this.pushHud(true);
          return;
        }
        sound.playPowerToggle(true);
        const alertKind = this.getPowerAlertKind(this.selectedPowers);
        if (alertKind) this.spawnPowerFloatAlert(fighter, alertKind, 'equip');
      }
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
    }
  }

  public setWalkDirection(dir: -1 | 0 | 1): void {
    if (this.localWalkDir === dir) return;
    this.localWalkDir = dir;
    const active = this.getActiveFighter();
    if (dir === 0 && active && !active.isDead) {
      active.walkDir = 0;
      this.restoreFighterFacingTowardTarget(active);
      if (this.config.mode === 'duel_online' && this.isLocalPlayersTurn()) {
        this.config.onLocalAimUpdate?.(false, 35, 0, active.slotId, {
          posX: Math.round(active.x),
          energy: Math.round(active.energy),
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
    }
  }

  private restoreFighterFacingTowardTarget(f: FighterState): void {
    if (this.trainingTarget) {
      f.facing = this.trainingTarget.x >= f.x ? 1 : -1;
      return;
    }
    const enemies = this.getLivingOpponents(f.side).filter((e) => e.invisibleTurns <= 0);
    const nearest = enemies.reduce<FighterState | null>((best, curr) => {
      if (!best) return curr;
      return Math.abs(curr.x - f.x) < Math.abs(best.x - f.x) ? curr : best;
    }, null);
    if (nearest) {
      f.facing = nearest.x >= f.x ? 1 : -1;
    }
  }

  private stepFighterWalk(f: FighterState, dir: -1 | 1, dt: number): boolean {
    if (f.isDead || f.frozenTurns > 0 || f.fallingIntoAbyss) {
      f.walkDir = 0;
      return false;
    }
    const consumesEnergy = this.config.mode !== 'training';
    if (consumesEnergy && f.energy <= 0.25) {
      f.walkDir = 0;
      this.restoreFighterFacingTowardTarget(f);
      return false;
    }

    const desiredX = f.x + dir * WALK_SPEED_PX_PER_SEC * dt;
    let clampedX = Math.max(115, Math.min(this.worldWidth - 115, desiredX));

    // Players can freely walk past and behind both allies and enemies!
    if (this.trainingTarget && Math.abs(clampedX - this.trainingTarget.x) < 95) {
      clampedX =
        dir > 0
          ? Math.min(clampedX, this.trainingTarget.x - 95)
          : Math.max(clampedX, this.trainingTarget.x + 95);
    }

    const moved = Math.abs(clampedX - f.x);
    if (moved < 0.05) {
      f.walkDir = 0;
      return false;
    }

    // Destructible crater climbing check: characters cannot climb out of steep/deep craters taller than them!
    // Only Paper Plane (Avião) can escape a deep crater.
    if (!this.canFighterClimbDirection(f, dir, clampedX)) {
      f.walkDir = 0;
      if (f.slotId === this.localSlotId && this.time - this.lastCraterBlockedBannerTime > 2.6) {
        this.lastCraterBlockedBannerTime = this.time;
        this.showBanner('Cratera muito funda! Use o poder Avião para sair!', 1.8);
      }
      return false;
    }

    const nextGroundY = this.getTerrainY(clampedX);
    f.x = clampedX;
    // If stepping off a ledge into a deeper crater, let gravity pull the fighter down smoothly!
    if (nextGroundY > f.y + 5) {
      f.fallVy = Math.max(f.fallVy, 45);
    } else {
      f.y = nextGroundY;
      f.fallVy = 0;
    }
    f.terrainSlope = this.getTerrainSlope(f.x);
    f.facing = dir;
    f.walkDir = dir;
    // Exact distance-locked stride phase (one half-step every ~28px = zero foot sliding!)
    f.stridePhase += moved * 0.112;
    this.turnWalkDistance += moved;

    if (consumesEnergy) {
      f.energy = Math.max(0, f.energy - WALK_ENERGY_PER_SEC * dt);
      this.pruneUnaffordableSelectedPowers(f.energy);
    }

    this.walkStepAccum += moved;
    if (this.walkStepAccum >= 28) {
      this.walkStepAccum -= 28;
      sound.playFootstep();
      // Crisp double heel-strike dust puffs synced with each boot planting!
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: f.x - dir * (5 + i * 5),
          y: f.y - 1.5,
          vx: -dir * (18 + Math.random() * 26) + (Math.random() - 0.5) * 10,
          vy: -(12 + Math.random() * 20),
          size: 3.8 + Math.random() * 2.8,
          color: i === 0 ? '#f1f5f9' : '#cbd5e1',
          alpha: 0.55,
          life: 0.3 + Math.random() * 0.1,
          maxLife: 0.4,
          gravity: -10,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4,
        });
      }
    }

    if (this.config.mode === 'duel_online' && f.slotId === this.localSlotId) {
      const now = performance.now();
      if (now - this.lastWalkSyncMs > 75) {
        this.lastWalkSyncMs = now;
        this.config.onLocalAimUpdate?.(false, 35, 0, f.slotId, {
          posX: Math.round(f.x),
          energy: Math.round(f.energy),
          powers: { ...this.selectedPowers },
        });
      }
    }

    return true;
  }

  private initializeFighterDelays(): void {
    const lefts = this.fighters
      .filter((f) => f.side === 'left')
      .sort((a, b) => a.slotIndex - b.slotIndex);
    const rights = this.fighters
      .filter((f) => f.side === 'right')
      .sort((a, b) => a.slotIndex - b.slotIndex);
    const startLeft = this.activeTurn === 'left';
    const primary = startLeft ? lefts : rights;
    const secondary = startLeft ? rights : lefts;
    const interleaved: FighterState[] = [];
    const maxLen = Math.max(primary.length, secondary.length);
    for (let i = 0; i < maxLen; i++) {
      if (primary[i]) interleaved.push(primary[i]!);
      if (secondary[i]) interleaved.push(secondary[i]!);
    }
    // Put exact starting activeSlotId first at delay 0
    const startIdx = interleaved.findIndex((f) => f.slotId === this.activeSlotId);
    if (startIdx > 0) {
      const [first] = interleaved.splice(startIdx, 1);
      interleaved.unshift(first!);
    }
    interleaved.forEach((f, idx) => {
      f.delay = idx * 10;
    });
  }

  private computeActionDelay(
    f: FighterState,
    powers: ActiveBattlePowers,
    walkPx: number,
    wasSkipped = false
  ): number {
    if (wasSkipped) {
      return Math.round(SKIP_TURN_DELAY + walkPx * WALK_DELAY_PER_PX);
    }
    const weapon = WEAPON_MAP[f.weaponKind];
    const weightMod = Math.round((weapon.weight - 1) * 18); // Light weapons are slightly faster!
    const aimAgility = Math.min(6, Math.floor((f.characterAttributes?.aim ?? 0) * 0.2));
    let total = BASE_SHOT_DELAY + weightMod - aimAgility + this.turnBonusDelay;
    if (powers.paperPlane) {
      total += BATTLE_POWER_DELAYS.paper_plane;
    } else {
      if (powers.freeze) total += BATTLE_POWER_DELAYS.freeze;
      if (powers.doubleShot) total += BATTLE_POWER_DELAYS.double_shot;
      if (powers.tripleShot) total += BATTLE_POWER_DELAYS.triple_shot;
    }
    total += Math.round(walkPx * WALK_DELAY_PER_PX);
    return Math.max(78, total);
  }

  private advanceDelayAndPickNext(
    current: FighterState
  ): { side: 'left' | 'right'; slotId: string; turnStolen: boolean; delayAdded: number } {
    const delayAdded = this.computeActionDelay(
      current,
      this.lastShotPowersUsed,
      this.turnWalkDistance,
      this.turnWasSkipped
    );
    current.delay += delayAdded;

    const alive = this.fighters.filter((f) => this.isFighterAlive(f));
    if (alive.length === 0) {
      return { side: current.side, slotId: current.slotId, turnStolen: false, delayAdded };
    }

    // Pick living fighter with lowest delay (tie-breaker: opposing side first, then slotIndex)
    const sorted = [...alive].sort((a, b) => {
      if (a.delay !== b.delay) return a.delay - b.delay;
      const aDiff = a.side !== current.side ? 0 : 1;
      const bDiff = b.side !== current.side ? 0 : 1;
      if (aDiff !== bDiff) return aDiff - bDiff;
      return a.slotIndex - b.slotIndex;
    });

    const next = sorted[0]!;
    const minDelay = next.delay;
    for (const f of alive) {
      f.delay = Math.max(0, Math.round(f.delay - minDelay));
    }

    const turnStolen = next.slotId === current.slotId && !this.turnWasSkipped && !this.isFinishHim;
    return { side: next.side, slotId: next.slotId, turnStolen, delayAdded };
  }

  private getTurnOrderPreview(): TurnOrderEntry[] {
    const alive = this.fighters.filter((f) => this.isFighterAlive(f));
    const sorted = [...alive].sort((a, b) => {
      if (a.slotId === this.activeSlotId && b.slotId !== this.activeSlotId) return -1;
      if (b.slotId === this.activeSlotId && a.slotId !== this.activeSlotId) return 1;
      if (a.delay !== b.delay) return a.delay - b.delay;
      return a.slotIndex - b.slotIndex;
    });
    return sorted.map((f) => ({
      slotId: f.slotId,
      side: f.side,
      label: f.label,
      delay: Math.round(f.delay),
      isActive: f.slotId === this.activeSlotId,
      frozenTurns: f.frozenTurns,
      isLocal: f.slotId === this.localSlotId,
    }));
  }

  private getActiveHeldSpecialKind(): 'normal' | 'freeze' | 'paper_plane' {
    const active = this.getActiveFighter();
    if (!active || active.isDead || active.frozenTurns > 0) return 'normal';
    if (this.phase === 'AIMING' || this.phase === 'FINISH_HIM') {
      if (this.selectedPowers.paperPlane) return 'paper_plane';
      if (this.selectedPowers.freeze) return 'freeze';
      return 'normal';
    }
    if (this.phase === 'AI_THINKING') {
      if (this.aiPlannedPowers.paperPlane) return 'paper_plane';
      if (this.aiPlannedPowers.freeze) return 'freeze';
      return 'normal';
    }
    if (this.phase === 'REMOTE_WAITING' && this.config.mode === 'duel_online') {
      if (this.remoteSelectedPowers.paperPlane) return 'paper_plane';
      if (this.remoteSelectedPowers.freeze) return 'freeze';
      return 'normal';
    }
    return 'normal';
  }

  private handleTurnTimeout(): void {
    const active = this.getActiveFighter();
    this.localWalkDir = 0;
    active.walkDir = 0;
    this.dragActive = false;
    this.currentAim = null;
    this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.lastShotPowersUsed = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.turnWasSkipped = true;
    this.hitOccurredThisTurn = false;
    if (this.config.mode === 'duel_online') {
      this.config.onLocalAimUpdate?.(false, 35, 0, active.slotId);
    }
    sound.playTurnTimeout();
    this.addCallout(
      active.x,
      active.y - 108,
      'TEMPO!',
      'Passou a vez',
      '#fca5a5',
      0.95,
      false,
      1.0
    );
    this.showBanner(`TEMPO ESGOTADO! ${active.label} passou a vez!`, 1.45);
    this.phase = 'IMPACT_PAUSE';
    this.impactPauseTimer = 0.9;
    this.pushHud(true);
  }

  private enterTurnPhase(isInitial = false, prefix?: string, turnStolen = false): void {
    const active = this.getActiveFighter();
    this.localWalkDir = 0;
    this.turnWalkDistance = 0;
    this.walkStepAccum = 0;
    for (const f of this.fighters) {
      f.walkDir = 0;
    }
    this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.remoteSelectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.lastShotPowersUsed = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.turnBonusDelay = 0;
    this.shownTurnPowerAlertKey = null;
    this.pendingDoubleShot = null;
    this.turnWasSkipped = false;
    this.turnTimeLeft = TURN_TIME_LIMIT;
    this.lastTurnTickSec = TURN_TIME_LIMIT;

    // DDTank-style turn energy regeneration + Shield/Invisibility turn duration & cooldown tick!
    if (!isInitial && this.config.mode !== 'training' && !active.isDead) {
      const activeStats = computeEffectiveCombatStats(
        active.characterAttributes,
        active.weaponSkin,
        getPetAttributes(active.petId),
        active.outfitId
      );
      const regenAmt = TURN_ENERGY_REGEN + activeStats.bonusEnergyRegen;
      active.energy = Math.min(active.maxEnergy, active.energy + regenAmt);

      if (active.shieldCooldownTurns > 0) {
        active.shieldCooldownTurns = Math.max(0, active.shieldCooldownTurns - 1);
      }
      if (active.shieldTurns > 0) {
        active.shieldTurns = Math.max(0, active.shieldTurns - 1);
        if (active.shieldTurns <= 0) {
          active.shieldHp = 0;
        }
      }
      if (active.invisibleTurns > 0) {
        active.invisibleTurns = Math.max(0, active.invisibleTurns - 1);
        if (active.invisibleTurns <= 0 && active.side === this.getViewerSide()) {
          this.spawnBurst(active.x, active.y - 44, '#e9d5ff', 6, 'puff', 0.55);
        }
      }
    }

    // Frozen fighters automatically skip their turn (lasts up to 5 turns unless thawed early by a hit!)
    if (!isInitial && this.config.mode !== 'training' && !active.isDead && active.frozenTurns > 0) {
      active.frozenTurns = Math.max(0, active.frozenTurns - 1);
      this.turnWasSkipped = true;
      this.hitOccurredThisTurn = false;
      sound.playFreezeHit();
      for (let i = 0; i < 12; i++) {
        this.particles.push({
          x: active.x + (Math.random() - 0.5) * 44,
          y: active.y - 20 - Math.random() * 68,
          vx: (Math.random() - 0.5) * 80,
          vy: -30 - Math.random() * 50,
          size: 5 + Math.random() * 4.5,
          color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
          alpha: 0.9,
          life: 0.65,
          maxLife: 0.65,
          gravity: 50,
          shape: 'snowflake',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 6,
        });
      }
      this.addCallout(
        active.x,
        active.y - 118,
        'CONGELADO!',
        active.frozenTurns > 0 ? `Passou a vez · ${active.frozenTurns}T` : 'Descongela no próx.',
        '#7dd3fc',
        1.05,
        false,
        1.04
      );
      this.showBanner(`CONGELADO! ${active.label} passou a vez!`, 1.45);
      this.phase = 'IMPACT_PAUSE';
      this.impactPauseTimer = 1.25;
      this.pushHud(true);
      return;
    }

    const stolenPrefix = turnStolen ? 'ROUBOU A VEZ! · ' : '';
    const bannerPrefix = `${stolenPrefix}${prefix ? `${prefix} · ` : ''}`;
    if (turnStolen && !active.isDead) {
      sound.playTurnSteal();
      active.bodyVelY = -112;
      active.squashX = 1.16;
      active.squashY = 0.86;
      this.addCallout(
        active.x,
        active.y - 126,
        'ROUBOU A VEZ!',
        'Turno Duplo!',
        '#fde047',
        1.15,
        false,
        1.08
      );
    }

    if (this.config.mode === 'duel_online') {
      if (active.isBot) {
        if (this.shouldLocalRunBotAi()) {
          this.phase = 'AI_THINKING';
          this.planHumanLikeAiShot();
        } else {
          this.phase = 'REMOTE_WAITING';
        }
        this.showBanner(`${bannerPrefix}Vez de ${active.label}`, isInitial ? 1.9 : 1.35);
      } else if (active.slotId === this.localSlotId) {
        this.phase = this.isFinishHim ? 'FINISH_HIM' : 'AIMING';
        this.showBanner(
          this.isFinishHim ? 'GOLPE FINAL!' : `${bannerPrefix}Sua Vez!`,
          isInitial ? 1.9 : 1.45
        );
      } else {
        this.phase = 'REMOTE_WAITING';
        this.showBanner(
          this.isFinishHim
            ? `Golpe Final · ${active.label}`
            : `${bannerPrefix}Vez de ${active.label}`,
          isInitial ? 1.9 : 1.35
        );
      }
      return;
    }

    // Offline / solo bot-fill modes
    if (active.isBot) {
      this.phase = 'AI_THINKING';
      this.planHumanLikeAiShot();
      this.showBanner(`${bannerPrefix}Vez de ${active.label}`, isInitial ? 1.8 : 1.3);
    } else {
      this.phase = this.isFinishHim ? 'FINISH_HIM' : 'AIMING';
      const label = this.isFinishHim
        ? 'GOLPE FINAL!'
        : this.config.mode === 'duel_local'
        ? `${stolenPrefix}Vez do ${active.label}`
        : `${bannerPrefix}Sua Vez!`;
      this.showBanner(label, isInitial ? 1.9 : 1.4);
    }
  }

  private shouldLocalRunBotAi(): boolean {
    if (this.config.mode !== 'duel_online') return true;
    const seed = this.config.onlineSeed;
    if (!seed) return true;
    return seed.botControllerClientId === this.config.localClientId;
  }

  public isLocalPlayersTurn(): boolean {
    const active = this.getActiveFighter();
    if (this.config.mode === 'duel_online') {
      return active.slotId === this.localSlotId && !active.isBot;
    }
    if (this.config.mode === 'duel_ai') {
      return active.slotId === this.localSlotId && !active.isBot;
    }
    return true;
  }

  public applyRemoteAim(aim: RemoteAimPayload): void {
    if (this.config.mode !== 'duel_online') return;
    if (aim.slotId === this.localSlotId) return;
    this.remoteAim = aim.active ? aim : null;

    const remoteFighter = this.fighters.find((f) => f.slotId === aim.slotId);
    if (remoteFighter && !remoteFighter.isDead) {
      if (typeof aim.posX === 'number' && Number.isFinite(aim.posX)) {
        const clampedX = Math.max(105, Math.min(this.worldWidth - 105, aim.posX));
        const dx = clampedX - remoteFighter.x;
        if (Math.abs(dx) > 1.5) {
          remoteFighter.x = clampedX;
          remoteFighter.y = this.getTerrainY(clampedX);
          remoteFighter.terrainSlope = this.getTerrainSlope(clampedX);
          remoteFighter.stridePhase += Math.abs(dx) * 0.14;
          remoteFighter.facing = dx >= 0 ? 1 : -1;
          remoteFighter.walkDir = dx >= 0 ? 1 : -1;
        } else {
          remoteFighter.walkDir = 0;
          this.restoreFighterFacingTowardTarget(remoteFighter);
        }
      } else if (aim.active) {
        remoteFighter.walkDir = 0;
        this.restoreFighterFacingTowardTarget(remoteFighter);
      }
      if (typeof aim.energy === 'number' && Number.isFinite(aim.energy)) {
        remoteFighter.energy = Math.max(0, Math.min(remoteFighter.maxEnergy, aim.energy));
      }
    }
    if (aim.instantPower && remoteFighter && !remoteFighter.isDead) {
      this.activateInstantPower(remoteFighter, aim.instantPower, true);
    }
    if (aim.powers) {
      const prev = this.remoteSelectedPowers;
      const next: ActiveBattlePowers = {
        freeze: Boolean(aim.powers.freeze),
        doubleShot: Boolean(aim.powers.doubleShot),
        tripleShot: Boolean(aim.powers.tripleShot),
        paperPlane: Boolean(aim.powers.paperPlane),
      };
      this.remoteSelectedPowers = next;
      if (remoteFighter && !remoteFighter.isDead && !this.isFighterHiddenFromViewer(remoteFighter)) {
        const nextKind = this.getPowerAlertKind(next);
        const prevKind = this.getPowerAlertKind(prev);
        if (nextKind && nextKind !== prevKind) {
          this.spawnPowerFloatAlert(remoteFighter, nextKind, 'equip');
        }
      }
    }
    this.pushHud(false);
  }

  public executeNetworkShot(shot: ShotBroadcastPayload): void {
    if (this.config.mode !== 'duel_online') return;
    if (shot.shotSeq <= this.lastExecutedShotSeq) return; // Idempotency guard

    this.lastExecutedShotSeq = shot.shotSeq;
    this.pendingNextWind = shot.nextWind;
    this.remoteAim = null;
    this.dragActive = false;
    this.currentAim = null;
    this.activeTurn = shot.side;
    this.activeSlotId = shot.slotId || `${shot.side}_0`;
    this.awaitingTurnSync = false;
    this.fireShotInternal(shot.angleDeg, shot.powerPct, shot.powers);
  }

  public applyTurnSync(sync: TurnSyncPayload): void {
    if (this.config.mode !== 'duel_online') return;
    const active = this.getActiveFighter();

    // Sync HP, energy, frozenTurns, shield, invisibility, delay, position & dead status across every fighter slot
    if (sync.hpBySlot) {
      for (const f of this.fighters) {
        if (typeof sync.hpBySlot[f.slotId] === 'number') {
          f.hp = sync.hpBySlot[f.slotId];
        }
        if (sync.energyBySlot && typeof sync.energyBySlot[f.slotId] === 'number') {
          f.energy = Math.max(0, Math.min(f.maxEnergy, sync.energyBySlot[f.slotId]));
        }
        if (sync.frozenBySlot && typeof sync.frozenBySlot[f.slotId] === 'number') {
          f.frozenTurns = Math.max(0, Math.min(5, sync.frozenBySlot[f.slotId]));
        }
        if (sync.shieldHpBySlot && typeof sync.shieldHpBySlot[f.slotId] === 'number') {
          f.shieldHp = Math.max(0, Math.min(f.shieldMaxHp, sync.shieldHpBySlot[f.slotId]));
        }
        if (sync.shieldTurnsBySlot && typeof sync.shieldTurnsBySlot[f.slotId] === 'number') {
          f.shieldTurns = Math.max(0, Math.min(SHIELD_DURATION_TURNS, sync.shieldTurnsBySlot[f.slotId]));
        }
        if (sync.shieldCooldownBySlot && typeof sync.shieldCooldownBySlot[f.slotId] === 'number') {
          f.shieldCooldownTurns = Math.max(
            0,
            Math.min(SHIELD_COOLDOWN_TURNS, sync.shieldCooldownBySlot[f.slotId])
          );
        }
        if (sync.invisibleTurnsBySlot && typeof sync.invisibleTurnsBySlot[f.slotId] === 'number') {
          f.invisibleTurns = Math.max(
            0,
            Math.min(INVISIBLE_DURATION_TURNS, sync.invisibleTurnsBySlot[f.slotId])
          );
        }
        if (sync.delayBySlot && typeof sync.delayBySlot[f.slotId] === 'number') {
          f.delay = Math.max(0, Math.round(sync.delayBySlot[f.slotId]));
        }
        if (sync.posXBySlot && typeof sync.posXBySlot[f.slotId] === 'number') {
          const clampedX = Math.max(110, Math.min(this.worldWidth - 110, sync.posXBySlot[f.slotId]));
          if (Math.abs(f.x - clampedX) > 4) {
            f.x = clampedX;
            f.y = this.getTerrainY(f.x);
            f.terrainSlope = this.getTerrainSlope(f.x);
            const nearestEnemy = this.getLivingOpponents(f.side)[0];
            if (nearestEnemy) {
              f.facing = nearestEnemy.x >= f.x ? 1 : -1;
            }
          }
        }
        f.dizzy = sync.dizzySlotId === f.slotId && sync.isFinishHim;
        if (sync.deadSlots?.includes(f.slotId) && !f.isDead) {
          this.triggerFighterElimination(f, active);
        }
        f.selfHitSurviving = f.hp <= 0 && !f.isDead && !f.dizzy;
      }
    } else {
      const left0 = this.fighters.find((f) => f.slotId === 'left_0');
      const right0 = this.fighters.find((f) => f.slotId === 'right_0');
      if (left0) left0.hp = sync.leftHp;
      if (right0) right0.hp = sync.rightHp;
    }

    this.wind = sync.wind;
    this.isFinishHim = sync.isFinishHim;

    if (sync.matchWinner) {
      if (
        this.phase !== 'DEATH_ANIM' &&
        this.phase !== 'KILLCAM' &&
        this.phase !== 'MATCH_END'
      ) {
        const winnerSide = sync.matchWinner;
        const winner =
          this.fighters.find((f) => f.side === winnerSide && !f.isDead) ??
          this.fighters.find((f) => f.side === winnerSide)!;
        const loser =
          this.fighters.find((f) => f.side !== winnerSide && !f.isDead) ??
          this.fighters.find((f) => f.side !== winnerSide)!;
        this.startMatchEndDeathAnimation(loser, winner);
      }
      return;
    }

    if (this.phase === 'DEATH_ANIM' || this.phase === 'KILLCAM' || this.phase === 'MATCH_END') {
      return;
    }

    this.awaitingTurnSync = false;
    this.activeTurn = sync.activeTurn;
    this.activeSlotId = sync.activeSlotId || `${sync.activeTurn}_0`;
    this.enterTurnPhase(false, undefined, Boolean(sync.turnStolen));
    this.pushHud(true);
  }

  public showEmote(
    side: 'left' | 'right',
    text: string,
    slotId?: string,
    options?: { emojiId?: string | null; bubbleId?: ChatBubbleId | string | null }
  ): void {
    const fighter =
      (slotId ? this.fighters.find((f) => f.slotId === slotId) : null) ??
      this.fighters.find((f) => f.side === side && !f.isDead) ??
      this.fighters.find((f) => f.side === side);
    if (!fighter) return;
    const cleanText = text ? text.trim() : '';
    const hasText = cleanText.length > 0;
    const duration = hasText ? 3.6 : 2.6;
    fighter.emoteText = hasText ? cleanText : null;
    fighter.emoteEmojiId = options?.emojiId ?? null;
    fighter.emoteBubbleId = sanitizeChatBubbleId(options?.bubbleId);
    fighter.emoteMaxDuration = duration;
    fighter.emoteTimer = duration;
    fighter.squashX = 1.12;
    fighter.squashY = 0.9;
    fighter.squashVelX = -0.8;
    fighter.squashVelY = 0.9;
    fighter.bodyVelY = -125;
    sound.playClick();
  }

  private rollWind(): void {
    if (this.config.mode === 'training' || this.config.mode === 'duel_online') return;
    if (this.config.mode === 'duel_ai' && this.config.difficulty === 'easy') {
      this.wind = 0;
      return;
    }
    const maxWind = this.config.difficulty === 'hard' ? 7 : 5;
    this.wind = Math.round((Math.random() * 2 - 1) * maxWind);
  }

  public adjustTrainingDistance(deltaMeters: number): void {
    if (this.config.mode !== 'training' || !this.trainingTarget) return;
    if (this.phase !== 'AIMING') return;
    const leftX = this.fighters[0].x;
    const nextMeters = Math.max(
      20,
      Math.min(62, this.trainingTarget.distanceMeters + deltaMeters)
    );
    const newX = leftX + nextMeters * PIXELS_PER_METER;
    this.trainingTarget.distanceMeters = nextMeters;
    this.trainingTarget.x = newX;
    this.trainingTarget.y = this.getTerrainY(newX);
    this.stuckWeapons = [];
    this.terrainMarks = [];
    this.terrainCraters = [];
    this.resetCraterDepthMap();
    const bot = this.fighters.find((f) => f.slotId === 'right_0');
    if (bot) {
      bot.x = newX;
      bot.y = this.getTerrainY(newX);
    }
    this.showBanner(
      this.trainingDummyMode === 'bot' ? `BOT a ${nextMeters}m` : `Alvo a ${nextMeters}m`,
      1.1
    );
    this.pushHud(true);
  }

  public setTrainingDummyMode(mode: TrainingDummyMode): void {
    if (this.config.mode !== 'training' || !this.trainingTarget) return;
    if (this.trainingDummyMode === mode) return;
    this.trainingDummyMode = mode;
    this.trainingBotRespawnTimer = 0;
    this.trainingDeathCamTimer = 0;
    this.deathCinemaTimer = 0;
    this.focusDeadSlotId = null;
    this.projectiles = [];
    this.stuckWeapons = [];
    this.terrainMarks = [];
    this.terrainCraters = [];
    this.resetCraterDepthMap();
    this.dragActive = false;
    this.currentAim = null;
    this.phase = 'AIMING';

    if (mode === 'bot') {
      this.spawnTrainingBot(this.trainingTarget.x);
      this.showBanner('Treino · BOT Parado (Teste de Morte)', 1.5);
    } else {
      this.fighters = this.fighters.filter((f) => f.slotId === 'left_0');
      this.trainingTarget.y = this.getTerrainY(this.trainingTarget.x);
      this.showBanner('Treino · Alvo de Precisão', 1.3);
    }
    sound.playClick();
    this.pushHud(true);
  }

  public toggleTrainingDummyMode(): void {
    this.setTrainingDummyMode(this.trainingDummyMode === 'target' ? 'bot' : 'target');
  }

  public setLeftDeathEffect(effectId: DeathEffectId): void {
    if (this.config.mode !== 'training') return;
    const left = this.fighters[0];
    if (!left) return;
    left.deathEffectId = effectId;
    this.config.leftDeathEffectId = effectId;
    const label = DEATH_EFFECT_MAP[effectId]?.name ?? effectId;
    this.showBanner(`Efeito: ${label}`, 1.25);
    sound.playClick();
    this.pushHud(true);
  }

  private spawnTrainingBot(atX: number): void {
    const idx = this.trainingBotVariantIdx++;
    const charId: CharacterId = idx % 2 === 0 ? 'feminino' : 'masculino';
    const y = this.getTerrainY(atX);
    const bot = this.createFighter(
      'right_0',
      0,
      'right',
      'BOT Parado',
      Math.max(1, this.config.leftLevel),
      0,
      charId,
      'axe',
      'tombstone',
      atX,
      y,
      {
        isBot: true,
      }
    );
    // Low HP (60) so 1-2 shots or a clean headshot triggers the player's death effect immediately!
    bot.maxHp = 60;
    bot.hp = 60;
    bot.displayHp = 60;
    bot.damageTrailHp = 60;

    const leftOnly = this.fighters.filter((f) => f.slotId === 'left_0');
    this.fighters = [...leftOnly, bot];

    // Crisp arrival ring & sparkle burst when the new BOT materializes
    this.particles.push({
      x: atX,
      y: y - 4,
      vx: 0,
      vy: 0,
      size: 62,
      color: '#38bdf8',
      alpha: 0.9,
      life: 0.42,
      maxLife: 0.42,
      gravity: 0,
      shape: 'groundring',
      rotation: 0,
      vRot: 0,
    });
    this.spawnBurst(atX, y - 44, '#e0f2fe', 8, 'glint', 0.8);
    this.spawnBurst(atX, y - 24, '#ffffff', 7, 'puff', 0.8);
  }

  public cycleTrainingWind(): void {
    if (this.config.mode !== 'training') return;
    const presets = [0, 3, -3, 6, -6];
    const currentIdx = presets.indexOf(this.wind);
    this.wind = presets[(currentIdx + 1) % presets.length];
    const label =
      this.wind === 0
        ? 'Vento calmo'
        : this.wind > 0
        ? `Vento → ${this.wind}`
        : `Vento ← ${Math.abs(this.wind)}`;
    this.showBanner(label, 1.1);
    this.pushHud(true);
  }

  public finishTraining(): void {
    if (this.config.mode !== 'training' || !this.trainingTarget) return;
    if (this.phase === 'MATCH_END') return;
    this.finishTrainingSession();
  }

  private resetCraterDepthMap(): void {
    const count = Math.ceil((this.worldWidth + 240) / this.craterSampleStep) + 4;
    if (this.craterDepthMap.length !== count) {
      this.craterDepthMap = new Float32Array(count);
    } else {
      this.craterDepthMap.fill(0);
    }
  }

  private getBaseTerrainY(x: number): number {
    const s0 = this.terrainSeeds[0] ?? 0;
    const s1 = this.terrainSeeds[1] ?? 1;
    const amp = this.terrainSeeds[2] ?? 1;

    let h = Math.sin(x * 0.0028 + s0) * 52 * amp + Math.cos(x * 0.0062 + s1) * 24;

    if (x < 480) {
      const t = Math.max(0, Math.min(1, (480 - x) / 160));
      h = h * (1 - t * 0.65);
    }

    return this.baseGroundY + h;
  }

  public getCraterDepthAt = (x: number): number => {
    const step = this.craterSampleStep;
    const fIdx = x / step;
    if (fIdx <= 0) return this.craterDepthMap[0] ?? 0;
    const i0 = Math.floor(fIdx);
    if (i0 >= this.craterDepthMap.length - 1) {
      return this.craterDepthMap[this.craterDepthMap.length - 1] ?? 0;
    }
    const frac = fIdx - i0;
    const d0 = this.craterDepthMap[i0] ?? 0;
    const d1 = this.craterDepthMap[i0 + 1] ?? 0;
    return d0 + (d1 - d0) * frac;
  };

  public getTerrainY = (x: number): number => {
    return this.getBaseTerrainY(x) + this.getCraterDepthAt(x);
  };

  private getTerrainSlope(x: number): number {
    const dy = this.getTerrainY(x + 12) - this.getTerrainY(x - 12);
    return Math.max(-0.34, Math.min(0.34, Math.atan2(dy, 24)));
  }

  /**
   * Characters can walk freely on normal hills and shallow divots,
   * but CANNOT climb up steep crater walls or out of deep craters taller than them (~62px+).
   * When trapped in a deep crater, only the Paper Plane (Avião) power can lift them out!
   */
  private canFighterClimbDirection(f: FighterState, dir: -1 | 1, nextX: number): boolean {
    const currY = this.getTerrainY(f.x);
    const nextY = this.getTerrainY(nextX);
    const stepRise = currY - nextY; // positive means climbing UP

    // Always allow walking flat or downhill into a crater
    if (stepRise <= 0.15) return true;

    const dx = Math.max(0.5, Math.abs(nextX - f.x));
    const instantSlope = stepRise / dx;

    // Look ahead along the slope to measure the crater wall height & steepness
    const look10Y = this.getTerrainY(f.x + dir * 10);
    const look22Y = this.getTerrainY(f.x + dir * 22);
    const look44Y = this.getTerrainY(f.x + dir * 44);
    const look72Y = this.getTerrainY(f.x + dir * 72);
    const rimY = Math.min(look10Y, look22Y, look44Y, look72Y);
    const wallHeightAhead = currY - rimY;
    const slope10 = (currY - look10Y) / 10;
    const slope22 = (currY - look22Y) / 22;

    const currentCraterDepth = this.getCraterDepthAt(f.x);
    const aheadCraterDepth = this.getCraterDepthAt(f.x + dir * 14);
    const isClimbingCraterWall = currentCraterDepth > 18 && aheadCraterDepth < currentCraterDepth - 2;

    // Deep crater taller than character's climb reach (> 58px) -> cannot walk out!
    if (isClimbingCraterWall && currentCraterDepth >= 58 && wallHeightAhead >= 44) {
      return false;
    }
    // Very steep excavated crater cliff wall -> cannot climb!
    if (
      isClimbingCraterWall &&
      wallHeightAhead >= 34 &&
      (instantSlope > 0.72 || slope10 > 0.68 || slope22 > 0.62)
    ) {
      return false;
    }
    return true;
  }

  private isFighterTrappedInCrater(f: FighterState): boolean {
    if (this.getCraterDepthAt(f.x) < 52) return false;
    const canLeft = this.canFighterClimbDirection(f, -1, Math.max(115, f.x - 10));
    const canRight = this.canFighterClimbDirection(f, 1, Math.min(this.worldWidth - 115, f.x + 10));
    return !canLeft || !canRight;
  }

  private isFighterAlive(f: FighterState): boolean {
    return !f.isDead && (f.hp > 0 || f.dizzy || Boolean(f.selfHitSurviving));
  }

  private isAbyssAt(x: number): boolean {
    return this.getCraterDepthAt(x) >= TERRAIN_ABYSS_LIMIT - 2;
  }

  private triggerAbyssFall(f: FighterState): void {
    if (f.isDead || f.fallingIntoAbyss) return;
    f.fallingIntoAbyss = true;
    f.walkDir = 0;
    f.frozenTurns = 0;
    f.fallVy = Math.max(f.fallVy, 155);
    f.hurtTimer = 0.65;
    if (f.slotId === this.activeSlotId) {
      this.dragActive = false;
      this.currentAim = null;
    }
    this.shakeIntensity = Math.max(this.shakeIntensity, 12);
    const lipY = this.getBaseTerrainY(f.x) + TERRAIN_ABYSS_LIMIT - 8;
    this.spawnBurst(f.x, lipY, ARENA_MAP[this.config.arenaId].dirtDark, 14, 'clod', 1.0);
    this.addCallout(
      f.x,
      Math.min(f.y - 96, lipY - 40),
      'ABISMO!',
      'O chão cedeu!',
      '#f87171',
      1.05,
      false,
      1.06
    );
  }

  private eliminateFighterByAbyss(loser: FighterState): void {
    if (loser.isDead) return;

    const lipY = this.getBaseTerrainY(loser.x) + TERRAIN_ABYSS_LIMIT - 10;

    if (this.config.mode === 'training') {
      sound.playHeadshot(loser.weaponKind);
      this.shakeIntensity = Math.max(this.shakeIntensity, 14);
      this.spawnBurst(loser.x, lipY, '#1e293b', 14, 'puff', 1.05);
      this.addCallout(
        loser.x,
        lipY - 44,
        'CAIU NO ABISMO!',
        'Respawn no Treino',
        '#fca5a5',
        1.15,
        false,
        1.04
      );
      this.terrainCraters = [];
      this.terrainMarks = [];
      this.resetCraterDepthMap();
      const respawnX = 320;
      loser.x = respawnX;
      loser.y = this.getTerrainY(respawnX);
      loser.hp = loser.maxHp;
      loser.displayHp = loser.maxHp;
      loser.damageTrailHp = loser.maxHp;
      loser.selfHitSurviving = false;
      loser.fallingIntoAbyss = false;
      loser.fallVy = 0;
      loser.torsoTilt = 0;
      loser.headTilt = 0;
      loser.terrainSlope = this.getTerrainSlope(respawnX);
      if (this.trainingTarget) {
        this.trainingTarget.y = this.getTerrainY(this.trainingTarget.x);
      }
      this.phase = 'AIMING';
      this.showBanner('Caiu no abismo! Reaparecendo no Treino...', 1.7);
      this.pushHud(true);
      return;
    }

    const active = this.getActiveFighter();
    const killer =
      (active.side !== loser.side && !active.isDead ? active : null) ??
      this.fighters.find((f) => f.side !== loser.side && this.isFighterAlive(f)) ??
      this.fighters.find((f) => f.side !== loser.side) ??
      active;

    loser.hp = 0;
    loser.displayHp = 0;
    loser.damageTrailHp = 0;
    loser.isDead = true;
    loser.dizzy = false;
    loser.selfHitSurviving = false;
    loser.fallingIntoAbyss = false;
    loser.deathHidden = true;
    loser.deathTimer = 0;
    if (killer && killer.side !== loser.side) {
      killer.killCount += 1;
      this.lastLethalShot = {
        killerSlotId: killer.slotId,
        victimSlotId: loser.slotId,
        wasHeadshot: false,
        lethalDamage: loser.maxHp,
        distanceMeters: Math.max(
          4,
          Math.round(Math.abs(loser.x - killer.x) / PIXELS_PER_METER)
        ),
        weaponKind: killer.weaponKind,
      };
    }

    sound.playHeadshot(killer?.weaponKind);
    this.shakeIntensity = Math.max(this.shakeIntensity, 18);
    this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.16);
    this.screenFlashColor = '#ef4444';
    this.spawnBurst(loser.x, lipY, '#1e293b', 18, 'puff', 1.15);
    this.spawnBurst(loser.x, lipY - 6, '#f97316', 14, 'ember', 1.05);
    this.spawnSparks(loser.x, lipY - 12, '#fde047', 12, -Math.PI / 2, 0.9);
    this.addCallout(
      loser.x,
      lipY - 46,
      'CAIU NO ABISMO!',
      loser.label,
      '#fca5a5',
      1.2,
      false,
      1.08
    );

    const remainingOnSide = this.fighters.filter(
      (f) => f.side === loser.side && this.isFighterAlive(f)
    );
    if (remainingOnSide.length === 0) {
      if (
        this.phase !== 'DEATH_ANIM' &&
        this.phase !== 'KILLCAM' &&
        this.phase !== 'MATCH_END'
      ) {
        const winnerSide: 'left' | 'right' = loser.side === 'left' ? 'right' : 'left';
        const winnerFighter =
          this.fighters.find((f) => f.side === winnerSide && this.isFighterAlive(f)) ??
          this.fighters.find((f) => f.side === winnerSide) ??
          killer;
        if (this.config.mode === 'duel_online' && this.canLocalReportTurn()) {
          this.reportOnlineTurnResolved(winnerSide, {
            side: winnerFighter.side,
            slotId: winnerFighter.slotId,
          });
        }
        this.startMatchEndDeathAnimation(loser, winnerFighter, true);
      }
      return;
    }

    // Teammates still alive: if the fallen player was taking their turn, advance turn cleanly
    if (
      loser.slotId === this.activeSlotId &&
      (this.phase === 'AIMING' || this.phase === 'FINISH_HIM' || this.phase === 'AI_THINKING')
    ) {
      this.dragActive = false;
      this.currentAim = null;
      this.turnWasSkipped = true;
      const nextTarget = this.advanceDelayAndPickNext(loser);
      if (this.config.mode === 'duel_online') {
        if (!this.awaitingTurnSync && this.canLocalReportTurn()) {
          this.awaitingTurnSync = true;
          this.reportOnlineTurnResolved(null, nextTarget, false);
        }
      } else {
        this.activeTurn = nextTarget.side;
        this.activeSlotId = nextTarget.slotId;
        this.rollWind();
        this.enterTurnPhase(false, undefined, false);
      }
    }
    this.pushHud(true);
  }

  private carveTerrainCrater(
    worldX: number,
    weaponKind: WeaponKind,
    specialKind?: 'normal' | 'freeze' | 'paper_plane',
    scaleMult = 1,
    weaponSkin: WeaponSkinId = 'default',
    normalAngleOverride?: number,
    fromFighterHit = false
  ): TerrainCrater {
    const spec = getWeaponCraterSpec(weaponKind, specialKind);
    const radius = spec.radius * scaleMult;
    const depth = spec.depth * scaleMult;
    const step = this.craterSampleStep;
    const startIdx = Math.max(0, Math.floor((worldX - radius) / step));
    const endIdx = Math.min(
      this.craterDepthMap.length - 1,
      Math.ceil((worldX + radius) / step)
    );

    let breachedNow = false;
    for (let i = startIdx; i <= endIdx; i++) {
      const sx = i * step;
      const dx = sx - worldX;
      const distNorm = Math.abs(dx) / radius;
      if (distNorm >= 1) continue;
      // Bowl-shaped DDTank crater excavation profile with steep carved walls
      const prevDepth = this.craterDepthMap[i] ?? 0;
      const carve = depth * Math.pow(1 - distNorm * distNorm, 1.28);
      const nextDepth = Math.min(MAX_TERRAIN_EXCAVATION, prevDepth + carve);
      this.craterDepthMap[i] = nextDepth;
      if (prevDepth < TERRAIN_ABYSS_LIMIT - 2 && nextDepth >= TERRAIN_ABYSS_LIMIT - 2) {
        breachedNow = true;
      }
    }

    const crater: TerrainCrater = {
      id: this.nextId++,
      x: worldX,
      radius,
      depth,
      weaponKind,
      weaponSkin,
      effectStyle: spec.effectStyle,
      accentColor: spec.accentColor,
      createdAt: this.time,
      seed: Math.random() * 100,
    };
    // Merge overlapping visual crater overlays at the same spot so shots stay crisp & optimized
    const mergeIdx = this.terrainCraters.findIndex(
      (existing) => Math.abs(existing.x - worldX) < Math.min(radius, existing.radius) * 0.58
    );
    if (mergeIdx >= 0) {
      const prev = this.terrainCraters[mergeIdx]!;
      crater.radius = Math.max(radius, prev.radius * 0.96);
      crater.depth = Math.min(MAX_TERRAIN_EXCAVATION, Math.max(depth, prev.depth + depth * 0.35));
      this.terrainCraters.splice(mergeIdx, 1);
    }
    this.terrainCraters.push(crater);
    if (this.terrainCraters.length > 24) {
      this.terrainCraters.shift();
    }

    if (breachedNow) {
      const breachY = this.getBaseTerrainY(worldX) + TERRAIN_ABYSS_LIMIT;
      this.shakeIntensity = Math.max(this.shakeIntensity, 14);
      this.spawnBurst(worldX, breachY - 8, '#0f172a', 14, 'puff', 1.15);
      this.spawnBurst(worldX, breachY - 6, ARENA_MAP[this.config.arenaId].dirtDark, 14, 'clod', 1.1);
    }

    // Wake up falling physics (or abyss fall death!) for any living fighter standing over the newly excavated pit!
    for (const f of this.fighters) {
      if (f.isDead) continue;
      if (this.isAbyssAt(f.x)) {
        this.triggerAbyssFall(f);
        continue;
      }
      const newGroundY = this.getTerrainY(f.x);
      if (newGroundY > f.y + 1.5) {
        f.fallVy = Math.max(f.fallVy, 35);
      }
    }
    if (this.trainingTarget) {
      this.trainingTarget.y = this.getTerrainY(this.trainingTarget.x);
    }

    // Spawn weapon-specific impact burst aligned to the carved terrain slope!
    const gy = this.getTerrainY(worldX);
    const slope = this.getTerrainSlope(worldX);
    const normalAngle = normalAngleOverride ?? -Math.PI * 0.5 + slope;
    if (!fromFighterHit) {
      this.spawnWeaponImpactParticles(
        worldX,
        gy - 4,
        weaponKind,
        weaponSkin,
        normalAngle,
        Math.max(0.88, Math.min(1.32, radius / 44)),
        false,
        specialKind,
        slope
      );
    } else {
      // Compact ground crater ripple under fighter hit (main weapon impact burst fires on the fighter!)
      const isDiamond = weaponSkin === 'diamond' && specialKind !== 'freeze';
      const isGold = weaponSkin === 'gold' && specialKind !== 'freeze';
      this.particles.push({
        x: worldX,
        y: gy - 1,
        vx: 0,
        vy: 0,
        size: Math.max(22, radius * 0.78),
        color: isDiamond ? '#38bdf8' : isGold ? '#facc15' : spec.edgeHighlight,
        secondaryColor: isDiamond ? '#e0f2fe' : isGold ? '#fef08a' : spec.accentColor,
        alpha: 0.76,
        life: 0.28,
        maxLife: 0.28,
        gravity: 0,
        shape: 'groundring',
        rotation: slope,
        vRot: 0,
      });
    }

    return crater;
  }

  /**
   * Multi-layered weapon-authentic impact choreography:
   * Layer 1: Luminous impact flash + expanding blast shockwaves + terrain-aligned ground ripple
   * Layer 2: Elemental & weapon-signature secondary effects (fireballs, X-slashes, frost shards, toxic splashes, water geysers, petals/hearts, golden glints)
   * Layer 3: Real cropped cutouts of the weapon's own sprite tumbling cleanly through the air
   */
  private spawnWeaponImpactParticles(
    x: number,
    y: number,
    weaponKind: WeaponKind,
    weaponSkin: WeaponSkinId = 'default',
    normalAngle = -Math.PI * 0.5,
    intensity = 1,
    isFighterHit = false,
    specialKind?: 'normal' | 'freeze' | 'paper_plane',
    surfaceSlope = 0
  ): void {
    const spec = getWeaponCraterSpec(weaponKind, specialKind);
    const weapon = WEAPON_MAP[weaponKind];
    const quality = this.settings.graphicsQuality ?? 'high';
    const maxTotalParticles = quality === 'low' ? 84 : quality === 'medium' ? 190 : 340;
    if (this.particles.length >= maxTotalParticles) return;
    const qScale = quality === 'low' ? 0.45 : quality === 'medium' ? 0.76 : 1;

    const rarityBoost =
      weapon?.rarity === 'mythic'
        ? 1.24
        : weapon?.rarity === 'legendary'
        ? 1.15
        : weapon?.rarity === 'epic'
        ? 1.08
        : 1.0;
    const power = Math.min(1.55, intensity * rarityBoost);
    const isDiamondSkin = weaponSkin === 'diamond' && specialKind !== 'freeze';
    const isGoldSkin = weaponSkin === 'gold' && specialKind !== 'freeze';
    const coreColor = isDiamondSkin ? '#7dd3fc' : isGoldSkin ? '#fde047' : spec.accentColor;
    const rimColor = isDiamondSkin ? '#ffffff' : isGoldSkin ? '#fef9c3' : spec.edgeHighlight;
    const isExplosive =
      specialKind !== 'freeze' &&
      (spec.effectStyle === 'explosive' ||
        weaponKind === 'dynamite' ||
        weaponKind === 'explosive_barrel' ||
        weaponKind === 'grenade' ||
        weaponKind === 'gas_cylinder' ||
        weaponKind === 'japanese_lantern');
    const isFrost =
      specialKind === 'freeze' ||
      spec.effectStyle === 'frost' ||
      weaponKind === 'snowball' ||
      weaponKind === 'fridge';
    const isToxic = specialKind !== 'freeze' && weaponKind === 'toxic_potion';
    const isBlade =
      specialKind !== 'freeze' &&
      (spec.effectStyle === 'blade' ||
        spec.effectStyle === 'mythic_dark' ||
        weaponKind === 'reaper_scythe' ||
        weaponKind === 'ninja_katana' ||
        weaponKind === 'shadow_axe' ||
        weaponKind === 'knife' ||
        weaponKind === 'katana' ||
        weaponKind === 'sword' ||
        weaponKind === 'rapier' ||
        weaponKind === 'kunai' ||
        weaponKind === 'scissors' ||
        weaponKind === 'axe' ||
        weaponKind === 'sai');
    const isSea =
      specialKind !== 'freeze' &&
      (spec.effectStyle === 'mythic_sea' ||
        weaponKind === 'trident' ||
        weaponKind === 'surfboard' ||
        weaponKind === 'water_jug' ||
        weaponKind === 'umbrella');
    const isHeavyMetal =
      specialKind !== 'freeze' &&
      (weaponKind === 'anvil' ||
        weaponKind === 'hammer' ||
        weaponKind === 'medieval_mace' ||
        weaponKind === 'horseshoe');

    // LAYER 1: Crisp Impact Flash Core + Expanding Blast Shockwave(s) + Terrain Ground Ripple
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: (24 + 13 * power) * (isFighterHit ? 0.94 : 1.12),
      color: coreColor,
      secondaryColor: rimColor,
      alpha: 0.96,
      life: 0.21,
      maxLife: 0.21,
      gravity: 0,
      shape: 'impact_flash',
      rotation: Math.random() * Math.PI,
      vRot: 2.2,
    });

    // Primary expanding energy/blast shockwave ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: (30 + 18 * power) * (isFighterHit ? 0.88 : 1.12),
      color: coreColor,
      secondaryColor: rimColor,
      alpha: 0.9,
      life: 0.3,
      maxLife: 0.3,
      gravity: 0,
      shape: 'shockwave',
      rotation: 0,
      vRot: 0,
    });

    // Secondary tight high-velocity shockwave on dramatic weapons, high intensity, or gold/diamond mastery skins
    if (
      quality !== 'low' &&
      (isExplosive ||
        isFrost ||
        isToxic ||
        isGoldSkin ||
        isDiamondSkin ||
        spec.effectStyle === 'mythic_dark' ||
        spec.effectStyle === 'mythic_sea' ||
        spec.effectStyle === 'golden' ||
        isHeavyMetal ||
        rarityBoost >= 1.14)
    ) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: (19 + 11 * power) * (isFighterHit ? 0.84 : 1.0),
        color: rimColor,
        secondaryColor: '#ffffff',
        alpha: 0.88,
        life: 0.22,
        maxLife: 0.22,
        gravity: 0,
        shape: 'shockwave',
        rotation: 0,
        vRot: 0,
      });
    }

    // Slope-aligned surface ripple hugging the carved terrain crater rim
    if (!isFighterHit) {
      this.particles.push({
        x,
        y: y + 3,
        vx: 0,
        vy: 0,
        size: Math.max(28, spec.radius * (isGoldSkin || isDiamondSkin ? 1.08 : 0.95) * Math.min(1.25, intensity)),
        color: coreColor,
        secondaryColor: rimColor,
        alpha: isGoldSkin || isDiamondSkin ? 0.92 : 0.86,
        life: isGoldSkin || isDiamondSkin ? 0.42 : 0.34,
        maxLife: isGoldSkin || isDiamondSkin ? 0.42 : 0.34,
        gravity: 0,
        shape: 'groundring',
        rotation: surfaceSlope,
        vRot: 0,
      });

      // Second wide luminous ripple expanding over the crater for Ouro / Diamante impacts
      if ((isGoldSkin || isDiamondSkin) && quality !== 'low') {
        this.particles.push({
          x,
          y: y + 2,
          vx: 0,
          vy: 0,
          size: Math.max(40, spec.radius * 1.48 * Math.min(1.25, intensity)),
          color: rimColor,
          secondaryColor: isDiamondSkin ? '#38bdf8' : '#f59e0b',
          alpha: 0.78,
          life: 0.52,
          maxLife: 0.52,
          gravity: 0,
          shape: 'groundring',
          rotation: surfaceSlope,
          vRot: 0,
        });
      }
    }

    // Crisp radial anime speed-lines on heavy/explosive/mythic/legendary/gold/diamond impacts or headshots
    if (
      quality !== 'low' &&
      (isExplosive ||
        isGoldSkin ||
        isDiamondSkin ||
        spec.effectStyle === 'mythic_dark' ||
        spec.effectStyle === 'golden' ||
        isHeavyMetal ||
        rarityBoost >= 1.14 ||
        (isFighterHit && intensity >= 1.08))
    ) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: (18 + 9 * power) * (isFighterHit ? 0.86 : 1.08),
        color: rimColor,
        alpha: 0.88,
        life: 0.22,
        maxLife: 0.22,
        gravity: 0,
        shape: 'speed_burst',
        rotation: Math.random() * Math.PI,
        vRot: 1.6,
      });
    }

    // Extra dazzling pure-crystal diamond eruption on impact (crater + fighter hits)
    if (isDiamondSkin && quality !== 'low') {
      const diamondStars = Math.max(6, Math.round(12 * qScale));
      for (let i = 0; i < diamondStars; i++) {
        const a = isFighterHit
          ? (i / diamondStars) * Math.PI * 2 + (Math.random() - 0.5) * 0.32
          : normalAngle + ((i / Math.max(1, diamondStars - 1)) - 0.5) * 2.5 + (Math.random() - 0.5) * 0.22;
        const spd = (95 + Math.random() * 195) * power;
        const life = 0.42 + Math.random() * 0.3;
        const shape = i % 3 === 0 ? 'glint' : 'star';
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - (isFighterHit ? 26 : 55),
          size: shape === 'glint' ? 4.4 + Math.random() * 3.8 : 4.0 + Math.random() * 3.8,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#e0f2fe' : '#7dd3fc',
          alpha: 0.98,
          life,
          maxLife: life,
          gravity: shape === 'glint' ? 75 : 115,
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 13,
        });
      }

      // Faceted flying diamond crystal shards bouncing away from the crater
      const shardCount = Math.max(4, Math.round(8 * qScale));
      for (let i = 0; i < shardCount; i++) {
        const a = normalAngle + (Math.random() - 0.5) * (isFighterHit ? Math.PI * 1.9 : 2.1);
        const spd = (110 + Math.random() * 185) * power;
        const life = 0.48 + Math.random() * 0.28;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 65,
          size: 4.5 + Math.random() * 4.0,
          color: i % 2 === 0 ? '#bae6fd' : '#38bdf8',
          secondaryColor: '#ffffff',
          alpha: 0.96,
          life,
          maxLife: life,
          gravity: 340,
          shape: 'shard',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 16,
        });
      }

      // Soft luminous ice-crystal mist puff
      if (!isFighterHit) {
        for (let i = 0; i < Math.max(2, Math.round(3 * qScale)); i++) {
          const life = 0.4 + Math.random() * 0.22;
          this.particles.push({
            x: x + (Math.random() - 0.5) * 20,
            y: y - 4,
            vx: (Math.random() - 0.5) * 68,
            vy: -38 - Math.random() * 42,
            size: 10 + Math.random() * 7,
            color: i % 2 === 0 ? '#e0f2fe' : '#bae6fd',
            alpha: 0.62,
            life,
            maxLife: life,
            gravity: -28,
            shape: 'puff',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4,
          });
        }
      }
    }

    // Extra radiant 24k stardust flare burst when hitting with a Golden weapon
    if (isGoldSkin && quality !== 'low') {
      const goldStars = Math.max(6, Math.round(13 * qScale));
      for (let i = 0; i < goldStars; i++) {
        const a = isFighterHit
          ? (i / goldStars) * Math.PI * 2 + (Math.random() - 0.5) * 0.35
          : normalAngle + ((i / Math.max(1, goldStars - 1)) - 0.5) * 2.4 + (Math.random() - 0.5) * 0.25;
        const spd = (95 + Math.random() * 190) * power;
        const life = 0.42 + Math.random() * 0.28;
        const shape = i % 4 === 0 ? 'glint' : i % 3 === 0 ? 'spark' : 'star';
        this.particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - (isFighterHit ? 28 : 52),
          size: shape === 'glint' ? 4.2 + Math.random() * 3.4 : 3.8 + Math.random() * 3.8,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#facc15',
          alpha: 0.98,
          life,
          maxLife: life,
          gravity: shape === 'spark' ? 210 : 115,
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 11,
        });
      }

      // Tumbling metallic 24k gold flakes & warm luminous stardust puff on crater impacts
      if (!isFighterHit) {
        const flakeCount = Math.max(3, Math.round(6 * qScale));
        for (let i = 0; i < flakeCount; i++) {
          const a = normalAngle + (Math.random() - 0.5) * 2.0;
          const spd = (100 + Math.random() * 165) * power;
          const life = 0.46 + Math.random() * 0.26;
          this.particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y - 2,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 62,
            size: 4.0 + Math.random() * 3.2,
            color: i % 2 === 0 ? '#facc15' : '#f59e0b',
            secondaryColor: '#fef9c3',
            alpha: 0.96,
            life,
            maxLife: life,
            gravity: 320,
            shape: 'shard',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
          });
        }
        for (let i = 0; i < Math.max(2, Math.round(3 * qScale)); i++) {
          const life = 0.4 + Math.random() * 0.2;
          this.particles.push({
            x: x + (Math.random() - 0.5) * 18,
            y: y - 4,
            vx: (Math.random() - 0.5) * 62,
            vy: -34 - Math.random() * 38,
            size: 9.5 + Math.random() * 6.5,
            color: i % 2 === 0 ? '#fef08a' : '#fde047',
            alpha: 0.56,
            life,
            maxLife: life,
            gravity: -24,
            shape: 'puff',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4,
          });
        }
      }
    }

    // LAYER 2: Signature Elemental & Weapon Choreography
    if (isExplosive) {
      // Multi-layered cartoon fireball + rising blast smoke ring + incandescent ember shower
      const firePuffs = Math.max(3, Math.round(6 * qScale));
      const firePalette =
        weaponKind === 'japanese_lantern'
          ? ['#fef08a', '#fb923c', '#ef4444', '#f97316']
          : ['#fef08a', '#fb923c', '#ef4444', '#475569'];
      for (let i = 0; i < firePuffs; i++) {
        const ang = normalAngle + (Math.random() - 0.5) * (isFighterHit ? Math.PI * 1.8 : 1.8);
        const spd = (40 + Math.random() * 110) * power;
        const life = 0.36 + Math.random() * 0.26;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 36,
          size: (9 + Math.random() * 8) * Math.min(1.25, power),
          color: firePalette[i % firePalette.length]!,
          alpha: 0.9,
          life,
          maxLife: life,
          gravity: -55,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5,
        });
      }
      if (!isFighterHit && quality !== 'low') {
        this.particles.push({
          x,
          y: y - 8,
          vx: 0,
          vy: -48,
          size: 16 * Math.min(1.3, power),
          color: weaponKind === 'japanese_lantern' ? '#fed7aa' : '#e2e8f0',
          alpha: 0.78,
          life: 0.58,
          maxLife: 0.58,
          gravity: -28,
          shape: 'smoke_ring',
          rotation: surfaceSlope * 0.5,
          vRot: 0,
        });
      }
    } else if (isFrost) {
      // Chilling frost mist burst hugging the impact point
      const mistCount = Math.max(2, Math.round(4 * qScale));
      for (let i = 0; i < mistCount; i++) {
        const ang = normalAngle + (Math.random() - 0.5) * 1.9;
        const spd = (45 + Math.random() * 95) * power;
        const life = 0.38 + Math.random() * 0.24;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: (8 + Math.random() * 6.5) * Math.min(1.2, power),
          color: i % 2 === 0 ? '#e0f2fe' : '#bae6fd',
          alpha: 0.72,
          life,
          maxLife: life,
          gravity: -25,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4,
        });
      }
    } else if (isToxic) {
      // Bubbling neon-green acid puddle splash + rising toxic fumes
      if (!isFighterHit) {
        this.particles.push({
          x,
          y: y + 4,
          vx: 0,
          vy: 0,
          size: 26 * Math.min(1.25, power),
          color: '#84cc16',
          alpha: 0.9,
          life: 0.78,
          maxLife: 0.78,
          gravity: 0,
          shape: 'puddle',
          rotation: surfaceSlope,
          vRot: 0,
        });
      }
      const fumeCount = Math.max(2, Math.round(4 * qScale));
      for (let i = 0; i < fumeCount; i++) {
        const life = 0.44 + Math.random() * 0.28;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y - 4,
          vx: (Math.random() - 0.5) * 48,
          vy: -(34 + Math.random() * 48),
          size: 7 + Math.random() * 5.5,
          color: i % 2 === 0 ? '#86efac' : '#a3e635',
          alpha: 0.68,
          life,
          maxLife: life,
          gravity: -35,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.5,
        });
      }
    } else if (isBlade) {
      // Razor-sharp crossed anime crescent X-slashes right on impact!
      const slashCount =
        spec.effectStyle === 'mythic_dark' || weaponKind === 'katana' || weaponKind === 'ninja_katana'
          ? 3
          : 2;
      const baseTilt = normalAngle + Math.PI * 0.25;
      for (let s = 0; s < slashCount; s++) {
        const rot = baseTilt + s * (Math.PI / slashCount) + (Math.random() - 0.5) * 0.28;
        const life = 0.22 + s * 0.04;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(rot) * 24,
          vy: Math.sin(rot) * 24,
          size: (20 + 10 * power + s * 4) * (isFighterHit ? 0.96 : 1.08),
          color: s % 2 === 0 ? rimColor : coreColor,
          secondaryColor: '#ffffff',
          alpha: 0.96,
          life,
          maxLife: life,
          gravity: 0,
          shape: 'slash',
          rotation: rot,
          vRot: (s % 2 === 0 ? 1 : -1) * 3.8,
        });
      }
    } else if (isSea) {
      // Foamy sea-spray plume bursting upward along impact normal
      const foamCount = Math.max(2, Math.round(4 * qScale));
      for (let i = 0; i < foamCount; i++) {
        const ang = normalAngle + (Math.random() - 0.5) * 1.4;
        const spd = (55 + Math.random() * 115) * power;
        const life = 0.34 + Math.random() * 0.22;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y - 2,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 24,
          size: 7.5 + Math.random() * 5.5,
          color: i % 2 === 0 ? '#e0f2fe' : '#a5f3fc',
          alpha: 0.78,
          life,
          maxLife: life,
          gravity: 110,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4,
        });
      }
    } else if (weaponKind === 'cement_bag') {
      // Thick billowing grey cement powder cloud!
      const dustCount = Math.max(3, Math.round(6 * qScale));
      for (let i = 0; i < dustCount; i++) {
        const ang = normalAngle + (Math.random() - 0.5) * 1.8;
        const spd = (45 + Math.random() * 105) * power;
        const life = 0.48 + Math.random() * 0.3;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y - 3,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 26,
          size: 10 + Math.random() * 7.5,
          color: i % 2 === 0 ? '#d6d3d1' : '#a8a29e',
          alpha: 0.84,
          life,
          maxLife: life,
          gravity: -22,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.5,
        });
      }
    } else if (isHeavyMetal) {
      // High-energy anvil/iron forge ricochet sparks + seismic dust ring!
      const forgeSparks = Math.max(4, Math.round(8 * qScale));
      for (let i = 0; i < forgeSparks; i++) {
        const ang = normalAngle + (Math.random() - 0.5) * 1.85;
        const spd = (170 + Math.random() * 210) * power;
        const life = 0.26 + Math.random() * 0.2;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y - 2,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30,
          size: 6.5 + Math.random() * 4.5,
          color: i % 2 === 0 ? '#fef08a' : '#fb923c',
          alpha: 0.96,
          life,
          maxLife: life,
          gravity: 340,
          shape: 'spark',
          rotation: ang,
          vRot: 0,
        });
      }
    }

    // 24k Gold Skin prestige impact gleam!
    if (isGoldSkin) {
      const goldCount = Math.max(3, Math.round(6 * qScale));
      for (let i = 0; i < goldCount; i++) {
        const ang = (i / goldCount) * Math.PI * 2 + Math.random() * 0.4;
        const spd = (75 + Math.random() * 145) * power;
        const life = 0.42 + Math.random() * 0.28;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 6 + Math.random() * 4.5,
          color: i % 2 === 0 ? '#fef08a' : '#f59e0b',
          alpha: 0.98,
          life,
          maxLife: life,
          gravity: 110,
          shape: 'glint',
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8,
        });
      }
    }

    // LAYER 3: Real cropped sprite fragments flying out from the weapon itself!
    if (specialKind !== 'freeze') {
      const fragCount = Math.max(2, Math.round((isFighterHit ? 4 : 6) * qScale));
      for (let i = 0; i < fragCount; i++) {
        const spread = isFighterHit
          ? (Math.random() - 0.5) * Math.PI * 1.65
          : (Math.random() - 0.5) * 1.95;
        const ang = normalAngle + spread;
        const spd = (110 + Math.random() * 165) * intensity;
        const life = 0.5 + Math.random() * 0.3;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isFighterHit ? 52 : 42),
          size: (15 + Math.random() * 9) * Math.min(1.24, intensity),
          color: spec.accentColor,
          alpha: 0.98,
          life,
          maxLife: life,
          gravity: 410,
          shape: 'sprite_frag',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 15,
          weaponKind,
          weaponSkin,
          fragIndex: i,
        });
      }
    }

    // LAYER 4: Signature thematic burst particles matched to exact weapon anatomy
    const motifCount = Math.max(5, Math.round((isFighterHit ? 10 : 14) * qScale));
    for (let i = 0; i < motifCount; i++) {
      const spread = isFighterHit
        ? (Math.random() - 0.5) * Math.PI * 1.95
        : (Math.random() - 0.5) * 2.1;
      const ang = normalAngle + spread;
      const spd = (95 + Math.random() * 195) * intensity;
      let shape: Particle['shape'] = 'spark';
      let color = spec.accentColor;
      let size = 4.8 + Math.random() * 4.5;
      let gravity = 360;
      let life = 0.5 + Math.random() * 0.38;

      if (weaponKind === 'tribal_spear' || weaponKind === 'celestial_boomerang') {
        const palette =
          weaponKind === 'celestial_boomerang'
            ? ['#ffffff', '#bae6fd', '#38bdf8', '#fde047']
            : ['#dc2626', '#14b8a6', '#e7d3b0', '#f59e0b'];
        if (i % 4 === 0) {
          shape = weaponKind === 'celestial_boomerang' ? 'glint' : 'shard';
          color = weaponKind === 'celestial_boomerang' ? '#fef08a' : '#94a3b8';
          size = 5.0 + Math.random() * 3.4;
          gravity = weaponKind === 'celestial_boomerang' ? 110 : 470;
        } else {
          shape = 'feather';
          color = palette[i % palette.length]!;
          size = 8.0 + Math.random() * 4.4;
          gravity = 92;
          life = 0.72 + Math.random() * 0.44;
        }
      } else if (
        weaponKind === 'passion_boomerang' ||
        weaponKind === 'passion_arrow' ||
        weaponKind === 'passion_shuriken'
      ) {
        const passionPalette = ['#f43f5e', '#ec4899', '#fb7185', '#f9a8d4', '#fde047'];
        shape = i % 4 === 0 ? 'glint' : 'heart';
        color = passionPalette[i % passionPalette.length]!;
        size = shape === 'heart' ? 6.6 + Math.random() * 4.0 : 5.0 + Math.random() * 3.0;
        gravity = shape === 'heart' ? 82 : 140;
        life = 0.72 + Math.random() * 0.4;
      } else if (weaponKind === 'lotus_flower') {
        const lotusPalette = ['#ec4899', '#f472b6', '#f9a8d4', '#fbcfe8', '#fdf2f8'];
        if (i % 5 === 0) {
          shape = 'glint';
          color = '#fde047';
          size = 4.6 + Math.random() * 3.0;
          gravity = 130;
          life = 0.54 + Math.random() * 0.28;
        } else {
          shape = 'petal';
          color = lotusPalette[i % lotusPalette.length]!;
          size = 6.6 + Math.random() * 4.0;
          gravity = 80;
          life = 0.72 + Math.random() * 0.42;
        }
      } else if (weaponKind === 'flower_bouquet') {
        const bouquetPalette = ['#e11d48', '#f43f5e', '#f9a8d4', '#facc15', '#fb7185'];
        shape = i % 6 === 0 ? 'glint' : 'petal';
        color = bouquetPalette[i % bouquetPalette.length]!;
        size = 6.2 + Math.random() * 3.8;
        gravity = 85;
        life = 0.7 + Math.random() * 0.4;
      } else if (weaponKind === 'war_fan' || weaponKind === 'japanese_doll') {
        const palette = ['#fbcfe8', '#f472b6', '#e11d48', '#fde047'];
        shape = i % 3 === 0 ? 'glint' : 'petal';
        color = palette[i % palette.length]!;
        size = 5.8 + Math.random() * 3.8;
        gravity = shape === 'petal' ? 82 : 180;
        life = 0.66 + Math.random() * 0.38;
      } else if (isFrost) {
        shape = i % 2 === 0 ? 'snowflake' : 'shard';
        color =
          weaponKind === 'fridge'
            ? i % 3 === 0
              ? '#ccfbf1'
              : i % 2 === 0
              ? '#5eead4'
              : '#bae6fd'
            : i % 3 === 0
            ? '#ffffff'
            : i % 2 === 0
            ? '#bae6fd'
            : '#38bdf8';
        size = 5.4 + Math.random() * 4.6;
        gravity = shape === 'snowflake' ? 105 : 370;
      } else if (isExplosive) {
        shape = i % 3 === 0 ? 'ember' : i % 3 === 1 ? 'spark' : 'ember';
        color =
          weaponKind === 'japanese_lantern'
            ? i % 3 === 0
              ? '#f97316'
              : i % 3 === 1
              ? '#ef4444'
              : '#fde047'
            : i % 3 === 0
            ? '#f97316'
            : i % 3 === 1
            ? '#ef4444'
            : '#fde047';
        size = shape === 'ember' ? 4.8 + Math.random() * 4.2 : 6.2 + Math.random() * 3.8;
        gravity = shape === 'ember' ? 210 : 300;
      } else if (isToxic) {
        shape = i % 4 === 0 ? 'glint' : 'droplet';
        color = i % 3 === 0 ? '#bef264' : i % 2 === 0 ? '#22c55e' : '#a3e635';
        size = 5.2 + Math.random() * 4.0;
        gravity = shape === 'glint' ? 80 : 350;
      } else if (isSea || weaponKind === 'pen') {
        shape = i % 4 === 0 ? 'glint' : 'droplet';
        color =
          weaponKind === 'pen'
            ? i % 2 === 0
              ? '#2563eb'
              : '#60a5fa'
            : weaponKind === 'surfboard'
            ? i % 3 === 0
              ? '#fde047'
              : i % 2 === 0
              ? '#06b6d4'
              : '#a5f3fc'
            : weaponKind === 'umbrella'
            ? i % 3 === 0
              ? '#ef4444'
              : '#bae6fd'
            : i % 2 === 0
            ? '#38bdf8'
            : '#a5f3fc';
        size = 5.4 + Math.random() * 4.2;
        gravity = shape === 'glint' ? 120 : 390;
      } else if (
        weaponKind === 'reaper_scythe' ||
        weaponKind === 'ninja_katana' ||
        weaponKind === 'shadow_axe'
      ) {
        shape = i % 4 === 0 ? 'glint' : 'spark';
        color =
          weaponKind === 'shadow_axe'
            ? i % 2 === 0
              ? '#22d3ee'
              : '#6366f1'
            : weaponKind === 'ninja_katana'
            ? i % 2 === 0
              ? '#fbbf24'
              : '#e2e8f0'
            : i % 2 === 0
            ? '#fb7185'
            : '#c084fc';
        size = 6.2 + Math.random() * 4.2;
        gravity = 160;
      } else if (
        weaponKind === 'christmas_tree' ||
        weaponKind === 'candy_cane' ||
        weaponKind === 'gift_box' ||
        weaponKind === 'gift_sack'
      ) {
        const festive =
          weaponKind === 'gift_box' || weaponKind === 'gift_sack'
            ? ['#ef4444', '#facc15', '#fde047', '#dc2626', '#22c55e', '#ffffff']
            : ['#ef4444', '#facc15', '#22c55e', '#ffffff'];
        shape = i % 3 === 0 ? 'blade' : 'glint';
        color = festive[i % festive.length]!;
        size = 5.6 + Math.random() * 4.0;
        gravity = 210;
      } else if (
        weaponKind === 'ankh_cross' ||
        weaponKind === 'magic_lamp' ||
        weaponKind === 'japanese_amulet'
      ) {
        shape = i % 3 === 0 ? 'spark' : 'glint';
        color =
          weaponKind === 'magic_lamp'
            ? i % 3 === 0
              ? '#c084fc'
              : i % 2 === 0
              ? '#38bdf8'
              : '#fde047'
            : weaponKind === 'japanese_amulet'
            ? i % 2 === 0
              ? '#facc15'
              : '#ef4444'
            : i % 3 === 0
            ? '#2dd4bf'
            : '#fde047';
        size = 5.8 + Math.random() * 3.8;
        gravity = 125;
      } else if (weaponKind === 'egg') {
        shape = i % 2 === 0 ? 'droplet' : 'shard';
        color = i % 2 === 0 ? '#facc15' : '#fef3c7';
        size = 5.6 + Math.random() * 3.8;
        gravity = 380;
      } else if (weaponKind === 'bamboo' || weaponKind === 'turtle_shell') {
        shape = i % 2 === 0 ? 'blade' : 'petal';
        color = i % 2 === 0 ? '#22c55e' : '#bef264';
        size = 6.0 + Math.random() * 3.8;
        gravity = shape === 'petal' ? 115 : 360;
      } else if (weaponKind === 'fruit_basket') {
        const fruits = ['#ef4444', '#facc15', '#a855f7', '#fb923c', '#84cc16'];
        shape = 'droplet';
        color = fruits[i % fruits.length]!;
        size = 5.6 + Math.random() * 3.8;
        gravity = 350;
      } else if (weaponKind === 'corn_cob') {
        shape = i % 3 === 0 ? 'petal' : 'droplet';
        color = i % 3 === 0 ? '#65a30d' : i % 2 === 0 ? '#facc15' : '#fde047';
        size = 5.2 + Math.random() * 3.6;
        gravity = shape === 'petal' ? 120 : 340;
      } else if (weaponKind === 'champagne_bottle') {
        const fizzPalette = ['#fef9c3', '#fde047', '#ffffff', '#15803d', '#eab308'];
        shape = i % 3 === 0 ? 'glint' : 'droplet';
        color = fizzPalette[i % fizzPalette.length]!;
        size = 5.4 + Math.random() * 3.8;
        gravity = shape === 'glint' ? 95 : 260;
      } else if (weaponKind === 'lipstick') {
        const glam = ['#ef4444', '#f43f5e', '#fde047', '#fb7185', '#f59e0b'];
        shape = i % 2 === 0 ? 'glint' : 'petal';
        color = glam[i % glam.length]!;
        size = 5.4 + Math.random() * 3.6;
        gravity = 135;
      } else if (weaponKind === 'cutlery') {
        shape = i % 3 === 0 ? 'glint' : 'spark';
        color = i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#f8fafc' : '#cbd5e1';
        size = 5.8 + Math.random() * 3.6;
        gravity = 210;
      } else if (weaponKind === 'coconut') {
        shape = i % 3 === 0 ? 'petal' : i % 3 === 1 ? 'droplet' : 'shard';
        color = i % 3 === 0 ? '#22c55e' : i % 3 === 1 ? '#f8fafc' : '#92400e';
        size = 5.4 + Math.random() * 3.8;
        gravity = shape === 'petal' ? 120 : 350;
      } else if (weaponKind === 'royal_crown') {
        const jewels = ['#facc15', '#fef08a', '#ef4444', '#10b981', '#3b82f6'];
        shape = 'glint';
        color = jewels[i % jewels.length]!;
        size = 6.0 + Math.random() * 3.8;
        gravity = 115;
      } else if (weaponKind === 'money_briefcase') {
        shape = i % 3 === 0 ? 'glint' : 'petal';
        color = i % 3 === 0 ? '#facc15' : i % 2 === 0 ? '#22c55e' : '#86efac';
        size = 6.2 + Math.random() * 4.0;
        gravity = shape === 'petal' ? 88 : 190;
      } else if (weaponKind === 'speaker_box') {
        const bass = ['#fde047', '#f59e0b', '#fb923c', '#ffffff'];
        shape = i % 2 === 0 ? 'glint' : 'spark';
        color = bass[i % bass.length]!;
        size = 6.0 + Math.random() * 4.0;
        gravity = 130;
      } else if (weaponKind === 'tire') {
        shape = i % 3 === 0 ? 'spark' : 'shard';
        color = i % 3 === 0 ? '#cbd5e1' : i % 2 === 0 ? '#1e293b' : '#475569';
        size = 5.8 + Math.random() * 4.0;
        gravity = 380;
      } else if (weaponKind === 'medical_bag') {
        shape = 'glint';
        color = i % 2 === 0 ? '#ef4444' : '#ffffff';
        size = 5.6 + Math.random() * 3.4;
        gravity = 145;
      } else if (isBlade) {
        shape = 'spark';
        color = i % 2 === 0 ? '#f8fafc' : spec.edgeHighlight;
        size = 6.0 + Math.random() * 3.8;
        gravity = 230;
      } else if (
        weaponKind === 'wood_plank' ||
        weaponKind === 'wood_log' ||
        weaponKind === 'broom' ||
        weaponKind === 'wooden_geta' ||
        weaponKind === 'ship_wheel'
      ) {
        shape = weaponKind === 'wooden_geta' && i % 3 === 0 ? 'petal' : 'blade';
        color =
          weaponKind === 'wooden_geta' && shape === 'petal'
            ? '#f43f5e'
            : i % 2 === 0
            ? '#d97706'
            : '#fde68a';
        size = 6.4 + Math.random() * 4.2;
        gravity = shape === 'petal' ? 105 : 420;
      } else if (weaponKind === 'cement_bag') {
        shape = 'clod';
        color = i % 2 === 0 ? '#a8a29e' : '#78716c';
        size = 4.6 + Math.random() * 3.6;
        gravity = 490;
      } else if (weaponKind === 'brick') {
        shape = 'clod';
        color = i % 2 === 0 ? '#dc2626' : '#ea580c';
        size = 4.6 + Math.random() * 4.0;
        gravity = 530;
      } else {
        shape = i % 2 === 0 ? 'spark' : 'clod';
        color = i % 2 === 0 ? spec.edgeHighlight : spec.innerRim;
        size = 4.6 + Math.random() * 3.6;
        gravity = 400;
      }

      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isFighterHit ? 38 : 30),
        size,
        color,
        alpha: 0.96,
        life,
        maxLife: life,
        gravity,
        shape,
        rotation: shape === 'spark' ? ang : Math.random() * Math.PI * 2,
        vRot: shape === 'spark' ? 0 : (Math.random() - 0.5) * 13,
      });
    }
  }

  public setViewport(width: number, height: number): void {
    this.viewWidth = Math.max(320, width);
    this.viewHeight = Math.max(320, height);
  }

  private getActiveFighter(): FighterState {
    return (
      this.fighters.find((f) => f.slotId === this.activeSlotId) ??
      this.fighters.find((f) => f.side === this.activeTurn && !f.isDead) ??
      this.fighters[0]
    );
  }

  private getLivingOpponents(side: 'left' | 'right'): FighterState[] {
    return this.fighters.filter((f) => f.side !== side && !f.isDead);
  }

  private getLivingAllies(side: 'left' | 'right'): FighterState[] {
    return this.fighters.filter((f) => f.side === side && !f.isDead);
  }

  private pickNextTurnSlot(current: FighterState): { side: 'left' | 'right'; slotId: string } {
    this.lastSlotIndexBySide[current.side] = current.slotIndex;
    const nextSide: 'left' | 'right' = current.side === 'left' ? 'right' : 'left';
    const alive = this.getLivingAllies(nextSide).sort((a, b) => a.slotIndex - b.slotIndex);
    if (alive.length === 0) {
      return { side: current.side, slotId: current.slotId };
    }
    const lastIdx = this.lastSlotIndexBySide[nextSide];
    const nextFighter = alive.find((f) => f.slotIndex > lastIdx) ?? alive[0]!;
    return { side: nextSide, slotId: nextFighter.slotId };
  }

  private getLaunchOrigin(f: FighterState, angleDeg = 35): { x: number; y: number } {
    const throwDir = angleDeg > 90 ? -f.facing : f.facing;
    return {
      x: f.x + throwDir * 14,
      y: f.y - 64,
    };
  }

  private computeLaunchVelocity(
    f: FighterState,
    angleDeg: number,
    powerPct: number
  ): { vx: number; vy: number } {
    const weapon = WEAPON_MAP[f.weaponKind];
    const stats = computeEffectiveCombatStats(
      f.characterAttributes,
      f.weaponSkin,
      getPetAttributes(f.petId),
      f.outfitId
    );
    const ratio = Math.max(0.12, Math.min(1, powerPct / 100));
    const speed =
      (MIN_LAUNCH_SPEED + (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED) * ratio) *
      weapon.speed *
      stats.throwSpeedMultiplier;
    const rad = (angleDeg * Math.PI) / 180;
    return {
      vx: Math.cos(rad) * speed * f.facing,
      vy: -Math.sin(rad) * speed,
    };
  }

  private computePreviewPoints(
    f: FighterState,
    angleDeg: number,
    powerPct: number,
    count: number
  ): Array<{ x: number; y: number }> {
    const origin = this.getLaunchOrigin(f, angleDeg);
    const { vx, vy } = this.computeLaunchVelocity(f, angleDeg, powerPct);
    const weapon = WEAPON_MAP[f.weaponKind];
    const stats = computeEffectiveCombatStats(
      f.characterAttributes,
      f.weaponSkin,
      getPetAttributes(f.petId),
      f.outfitId
    );
    const g = GRAVITY * weapon.weight;
    const windAccel = this.wind * 22 * (1 - stats.windResistanceFraction);
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= count; i++) {
      const t = i * 0.055;
      pts.push({
        x: origin.x + vx * t + 0.5 * windAccel * t * t,
        y: origin.y + vy * t + 0.5 * g * t * t,
      });
    }
    return pts;
  }

  private computeCancelZoneCenter(startX: number, startY: number): { x: number; y: number } {
    const cx = this.viewWidth * 0.5;
    const bottomY = Math.max(120, this.viewHeight - 74);
    // If user begins dragging directly on top of bottom-center, smoothly place the (X) button upper-center instead
    if (Math.hypot(startX - cx, startY - bottomY) < 96) {
      return { x: cx, y: Math.min(132, Math.max(96, this.viewHeight * 0.24)) };
    }
    return { x: cx, y: bottomY };
  }

  public handlePointerDown(screenX: number, screenY: number): void {
    if (this.phase !== 'AIMING' && this.phase !== 'FINISH_HIM') return;
    if (!this.isLocalPlayersTurn()) return;

    const active = this.getActiveFighter();
    if (this.localWalkDir !== 0 || active.walkDir !== 0) {
      this.localWalkDir = 0;
      active.walkDir = 0;
      this.restoreFighterFacingTowardTarget(active);
    }

    const cancelPos = this.computeCancelZoneCenter(screenX, screenY);
    this.dragCancelX = cancelPos.x;
    this.dragCancelY = cancelPos.y;
    this.dragCancelHovered = false;

    this.dragActive = true;
    this.dragStartX = screenX;
    this.dragStartY = screenY;
    this.dragCurX = screenX;
    this.dragCurY = screenY;
    this.currentAim = null;
    this.pushHud(true);
  }

  public handlePointerMove(screenX: number, screenY: number): void {
    if (!this.dragActive) return;
    this.dragCurX = screenX;
    this.dragCurY = screenY;

    const fighter = this.getActiveFighter();

    // Check if dragged onto the circular (X) Cancel Shot drop-zone!
    const distToCancel = Math.hypot(screenX - this.dragCancelX, screenY - this.dragCancelY);
    const overCancel = distToCancel <= 52;
    if (overCancel !== this.dragCancelHovered) {
      this.dragCancelHovered = overCancel;
      if (overCancel) {
        sound.playClick();
      }
    }
    if (this.dragCancelHovered) {
      this.currentAim = null;
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(false);
      return;
    }

    const dx = this.dragStartX - this.dragCurX;
    const dy = this.dragStartY - this.dragCurY;
    const dist = Math.hypot(dx, dy);

    if (dist < 14) {
      this.currentAim = null;
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      return;
    }

    const maxDrag = Math.min(210, Math.max(130, this.viewWidth * 0.34));
    const powerPct = Math.round(Math.min(1, dist / maxDrag) * 100);

    const forwardDx = dx * fighter.facing;
    const angleRad = Math.atan2(-dy, forwardDx);
    let angleDeg = Math.round((angleRad * 180) / Math.PI);
    // Allow full forward AND backward/left aiming (-15° forward-down up to 195° backward-down)
    if (angleDeg < -90) {
      angleDeg += 360;
    }
    angleDeg = Math.max(-15, Math.min(195, angleDeg));

    this.currentAim = { angleDeg, powerPct };
    sound.playPullTick(powerPct / 100);

    if (this.config.mode === 'duel_online') {
      this.config.onLocalAimUpdate?.(true, angleDeg, powerPct, fighter.slotId, {
        powers: { ...this.selectedPowers },
      });
    }

    this.pushHud(false);
  }

  public handlePointerUp(): void {
    if (!this.dragActive) return;
    const wasCancelHovered = this.dragCancelHovered;
    this.dragActive = false;
    this.dragCancelHovered = false;

    const fighter = this.getActiveFighter();
    if (wasCancelHovered) {
      sound.playPowerToggle(false);
      this.currentAim = null;
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
          powers: { ...this.selectedPowers },
        });
      }
      this.pushHud(true);
      return;
    }

    if (this.currentAim && this.currentAim.powerPct >= 10) {
      const { angleDeg, powerPct } = this.currentAim;
      const powersToUse: ActiveBattlePowers = { ...this.selectedPowers };
      this.selectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
      if (this.config.mode === 'duel_online') {
        this.config.onLocalAimUpdate?.(false, angleDeg, 0, fighter.slotId, {
          posX: Math.round(fighter.x),
          energy: Math.round(fighter.energy),
          powers: { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false },
        });
        this.phase = 'REMOTE_WAITING';
        this.config.onLocalShotFire?.(angleDeg, powerPct, fighter.slotId, powersToUse);
      } else {
        this.fireShotInternal(angleDeg, powerPct, powersToUse);
      }
    } else if (this.config.mode === 'duel_online') {
      this.config.onLocalAimUpdate?.(false, 35, 0, fighter.slotId, {
        powers: { ...this.selectedPowers },
      });
    }
    this.currentAim = null;
    this.pushHud(true);
  }

  private fireShotInternal(
    angleDeg: number,
    powerPct: number,
    requestedPowers?: ActiveBattlePowers
  ): void {
    const fighter = this.getActiveFighter();
    this.localWalkDir = 0;
    fighter.walkDir = 0;
    this.restoreFighterFacingTowardTarget(fighter);
    this.remoteSelectedPowers = { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false };
    this.hitOccurredThisTurn = false;
    this.physicsAccumulator = 0;
    this.pendingDoubleShot = null;
    this.projectiles = [];

    // Resolve and deduct DDTank energy & per-match limits
    let usePaperPlane = false;
    let useFreeze = false;
    let useDouble = false;
    let useTriple = false;

    if (this.config.mode !== 'training' && requestedPowers) {
      if (
        requestedPowers.paperPlane &&
        fighter.paperPlaneUsesLeft > 0 &&
        fighter.energy >= BATTLE_POWER_COSTS.paper_plane
      ) {
        usePaperPlane = true;
        fighter.paperPlaneUsesLeft = Math.max(0, fighter.paperPlaneUsesLeft - 1);
        fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.paper_plane);
      } else {
        if (
          requestedPowers.freeze &&
          fighter.freezeUsesLeft > 0 &&
          fighter.energy >= BATTLE_POWER_COSTS.freeze
        ) {
          useFreeze = true;
          fighter.freezeUsesLeft = Math.max(0, fighter.freezeUsesLeft - 1);
          fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.freeze);
        }
        if (requestedPowers.doubleShot && fighter.energy >= BATTLE_POWER_COSTS.double_shot) {
          useDouble = true;
          fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.double_shot);
        }
        if (requestedPowers.tripleShot && fighter.energy >= BATTLE_POWER_COSTS.triple_shot) {
          useTriple = true;
          fighter.energy = Math.max(0, fighter.energy - BATTLE_POWER_COSTS.triple_shot);
        }
      }
    }

    this.lastShotPowersUsed = {
      freeze: useFreeze,
      doubleShot: useDouble,
      tripleShot: useTriple,
      paperPlane: usePaperPlane,
    };

    const launchAlertKind = this.getPowerAlertKind(this.lastShotPowersUsed);
    if (launchAlertKind) {
      this.spawnPowerFloatAlert(fighter, launchAlertKind, 'launch');
    }

    if (fighter.slotId === this.localSlotId) {
      this.localShots += 1;
    }

    const specialKind: 'normal' | 'freeze' | 'paper_plane' = usePaperPlane
      ? 'paper_plane'
      : useFreeze
      ? 'freeze'
      : 'normal';

    if (useDouble && useTriple) {
      sound.playTripleShot();
      this.pendingDoubleShot = {
        angleDeg,
        powerPct,
        specialKind: useFreeze ? 'freeze' : 'normal',
        tripleShot: true,
        delay: 0.26,
      };
    } else if (useDouble) {
      sound.playDoubleShot();
      this.pendingDoubleShot = {
        angleDeg,
        powerPct,
        specialKind: useFreeze ? 'freeze' : 'normal',
        tripleShot: false,
        delay: 0.25,
      };
    } else if (useTriple) {
      sound.playTripleShot();
    }

    this.spawnShotVolley(fighter, angleDeg, powerPct, specialKind, useTriple);
    this.phase = 'FLYING';
    this.pushHud(true);
  }

  private spawnShotVolley(
    fighter: FighterState,
    angleDeg: number,
    powerPct: number,
    specialKind: 'normal' | 'freeze' | 'paper_plane',
    isTriple: boolean
  ): void {
    if (!isTriple || specialKind === 'paper_plane') {
      this.spawnShotProjectile(fighter, angleDeg, powerPct, specialKind, 1.0, false);
      return;
    }
    // 3 simultaneous spread projectiles (DDTank 3x volley!)
    const offsets: Array<{ dAngle: number; powerScale: number }> = [
      { dAngle: -4.4, powerScale: 0.965 },
      { dAngle: 0, powerScale: 1.0 },
      { dAngle: 4.4, powerScale: 1.035 },
    ];
    offsets.forEach((o, idx) => {
      const clampedAngle = Math.max(-12, Math.min(192, angleDeg + o.dAngle));
      const clampedPower = Math.max(12, Math.min(100, powerPct * o.powerScale));
      this.spawnShotProjectile(fighter, clampedAngle, clampedPower, specialKind, 0.72, idx > 0);
    });
  }

  private spawnShotProjectile(
    fighter: FighterState,
    angleDeg: number,
    powerPct: number,
    specialKind: 'normal' | 'freeze' | 'paper_plane',
    damageMult = 1.0,
    silentExtra = false
  ): void {
    const weapon = WEAPON_MAP[fighter.weaponKind];
    const origin = this.getLaunchOrigin(fighter, angleDeg);
    const { vx, vy } = this.computeLaunchVelocity(fighter, angleDeg, powerPct);
    const powerNorm = Math.max(0.15, Math.min(1, powerPct / 100));
    const throwDir = angleDeg > 90 ? -fighter.facing : fighter.facing;

    fighter.lastAim = { angleDeg, powerPct };
    fighter.throwAnimTimer = 0.62;
    fighter.squashX = 1.18 + powerNorm * 0.11;
    fighter.squashY = 0.84 - powerNorm * 0.08;
    fighter.squashVelX = -2.1;
    fighter.squashVelY = 2.3;
    fighter.bodyVelX = throwDir * (105 + powerNorm * 125);
    fighter.bodyVelY = -(58 + powerNorm * 68);
    fighter.torsoTiltVel = 5.2 + powerNorm * 4.4;
    fighter.headTiltVel = -3.0;
    fighter.hairSwingVel = -22 - powerNorm * 18;
    fighter.throwArmVel = 20.5 + powerNorm * 12.5;
    fighter.frontArmVel = 11.5 + powerNorm * 6.0;
    fighter.smoothAimPower = 0;

    if (!silentExtra) {
      if (specialKind === 'paper_plane') {
        sound.playPaperPlane();
      } else if (specialKind === 'freeze') {
        sound.playFreezeCast();
      } else {
        sound.playThrow(powerNorm, fighter.weaponKind);
      }
    }

    const launchAngle = Math.atan2(vy, vx);
    fighter.lastLaunchAngle = launchAngle;

    const combatStats = computeEffectiveCombatStats(
      fighter.characterAttributes,
      fighter.weaponSkin,
      getPetAttributes(fighter.petId),
      fighter.outfitId
    );
    const computedBaseDamage = Math.max(
      8,
      Math.round((weapon.damage * combatStats.damageMultiplier + combatStats.flatDamageBonus) * damageMult)
    );

    this.projectiles.push({
      id: this.nextId++,
      owner: fighter.side,
      ownerSlotId: fighter.slotId,
      kind: weapon.id,
      skin: fighter.weaponSkin,
      specialKind,
      x: origin.x,
      y: origin.y,
      prevX: origin.x,
      prevY: origin.y,
      vx,
      vy,
      angle: launchAngle,
      prevAngle: launchAngle,
      spinSpeed:
        specialKind === 'paper_plane'
          ? 0
          : specialKind === 'freeze'
          ? fighter.facing * 9.5
          : weapon.alignToVelocity
          ? 0
          : fighter.facing * (12 + (powerPct / 100) * 9.5),
      alignToVelocity:
        specialKind === 'paper_plane'
          ? true
          : specialKind === 'freeze'
          ? false
          : weapon.alignToVelocity,
      gravityScale: weapon.weight,
      windResistance: combatStats.windResistanceFraction,
      headshotMultBonus: combatStats.headshotMultBonus,
      damage:
        specialKind === 'paper_plane'
          ? 0
          : specialKind === 'freeze'
          ? Math.max(8, Math.round(computedBaseDamage * 0.3))
          : computedBaseDamage,
      radius: specialKind === 'freeze' ? 17 : 15,
      active: true,
      trail: [{ x: origin.x, y: origin.y }],
      age: 0,
    });
  }

  private recomputeAiBallistics(ai: FighterState, target: FighterState): void {
    const shotNum = this.aiShotCountBySlot[ai.slotId] ?? 1;
    const weapon = WEAPON_MAP[ai.weaponKind];
    const origin = this.getLaunchOrigin(ai);
    let targetX = target.x;
    let targetY = target.y - 54;

    if (this.aiPlannedPowers.paperPlane) {
      // Pick higher ground outside any deep crater!
      const shift = ai.facing * (240 + Math.random() * 210);
      let candidateX = Math.max(180, Math.min(this.worldWidth - 180, ai.x + shift));
      if (this.getCraterDepthAt(candidateX) > 40) {
        candidateX = Math.max(180, Math.min(this.worldWidth - 180, ai.x - shift * 0.85));
      }
      targetX = candidateX;
      targetY = this.getTerrainY(targetX);
    }

    const aiCraterDepth = this.getCraterDepthAt(ai.x);
    const angleDeg =
      aiCraterDepth > 42
        ? Math.round(56 + Math.random() * 14)
        : Math.round(37 + Math.random() * 16);
    const rad = (angleDeg * Math.PI) / 180;
    const dx = Math.abs(origin.x - targetX);
    const dy = origin.y - targetY;
    const g = GRAVITY * weapon.weight;

    const windComp =
      this.config.difficulty === 'hard'
        ? 0.86
        : this.config.difficulty === 'medium'
        ? 0.52
        : 0.18;
    const windSign = ai.facing === 1 ? -1 : 1;
    const effectiveDx = Math.max(220, dx + windSign * this.wind * 22 * 0.9 * windComp);

    const cosA = Math.cos(rad);
    const denom = 2 * cosA * cosA * (effectiveDx * Math.tan(rad) - dy);
    let idealSpeed = 900;
    if (denom > 10) {
      idealSpeed = Math.sqrt((g * effectiveDx * effectiveDx) / denom);
    }

    const baseSpread =
      this.config.difficulty === 'easy'
        ? 145
        : this.config.difficulty === 'medium'
        ? 88
        : 44;
    const learningDecay = Math.max(0.3, 1 - (shotNum - 1) * 0.23);
    // Invisible targets cannot be seen by bots — heavy blind-fire scatter!
    const stealthPenalty = target.invisibleTurns > 0 ? 225 : 0;
    const randomErr = (Math.random() * 2 - 1) * (baseSpread * learningDecay + stealthPenalty);
    const lastErr = target.invisibleTurns > 0 ? 0 : (this.aiLastErrorBySlot[ai.slotId] ?? 0);
    const finalSpeed = idealSpeed + randomErr - lastErr * 0.14;

    const rawRatio =
      (finalSpeed / weapon.speed - MIN_LAUNCH_SPEED) /
      (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED);

    this.aiPlannedAngle = angleDeg;
    this.aiPlannedPower = Math.round(Math.max(18, Math.min(100, rawRatio * 100)));
  }

  private planHumanLikeAiShot(): void {
    const ai = this.getActiveFighter();
    const allEnemies = this.getLivingOpponents(ai.side);
    if (allEnemies.length === 0) return;
    // Invisible opponents cannot be spotted; prioritize visible enemies whenever any exist
    const visibleEnemies = allEnemies.filter((e) => e.invisibleTurns <= 0);
    const enemies = visibleEnemies.length > 0 ? visibleEnemies : allEnemies;
    const allies = this.fighters.filter(
      (f) => f.side === ai.side && f.slotId !== ai.slotId && this.isFighterAlive(f)
    );

    // Prioritize dizzy enemy, low-HP killable enemy, or lowest-delay active threat
    const dizzyTarget = enemies.find((e) => e.dizzy);
    const killableTarget = enemies.find((e) => e.hp <= 48 && !e.dizzy);
    const sortedByDelay = [...enemies].sort((a, b) => a.delay - b.delay);
    const target =
      dizzyTarget ??
      (this.config.difficulty !== 'easy' && killableTarget ? killableTarget : null) ??
      (this.config.difficulty === 'hard' && Math.random() < 0.72
        ? sortedByDelay[0]
        : enemies[Math.floor(Math.random() * enemies.length)]) ??
      enemies[0]!;

    this.aiTargetSlotId = target.slotId;
    const shotNum = (this.aiShotCountBySlot[ai.slotId] ?? 0) + 1;
    this.aiShotCountBySlot[ai.slotId] = shotNum;

    // DDTank Delay Awareness: check if a simple low-delay shot lets the bot STEAL the next turn!
    const othersAlive = this.fighters.filter(
      (f) => f.slotId !== ai.slotId && this.isFighterAlive(f)
    );
    const lowestOtherDelay =
      othersAlive.length > 0 ? Math.min(...othersAlive.map((f) => f.delay)) : 999;
    const simpleShotDelay = this.computeActionDelay(
      ai,
      { freeze: false, doubleShot: false, tripleShot: false, paperPlane: false },
      0,
      false
    );
    const canStealWithSimple = simpleShotDelay < lowestOtherDelay;
    const delayIQ =
      this.config.difficulty === 'hard'
        ? 0.9
        : this.config.difficulty === 'medium'
        ? 0.65
        : 0.25;

    // Smart AI Battle Power selection (aware of DDTank delay, turn-stealing, shields, stealth, and 2x+3x combos!)
    this.aiPlannedPowers = {
      freeze: false,
      doubleShot: false,
      tripleShot: false,
      paperPlane: false,
    };
    let plannedPowerEnergy = 0;

    if (!this.isFinishHim && !target.dizzy) {
      // Tactical defensive instant powers (Shield or Invisibility) before choosing shot powers
      const hpRatio = ai.hp / Math.max(1, ai.maxHp);
      if (
        ai.shieldUsesLeft > 0 &&
        ai.shieldCooldownTurns <= 0 &&
        ai.shieldTurns <= 0 &&
        ai.energy >= BATTLE_POWER_COSTS.shield &&
        ((hpRatio < 0.65 && Math.random() < (this.config.difficulty === 'hard' ? 0.42 : 0.24)) ||
          (shotNum >= 2 && Math.random() < 0.14))
      ) {
        this.activateInstantPower(ai, 'shield', true);
      } else if (
        ai.invisibleUsesLeft > 0 &&
        ai.invisibleTurns <= 0 &&
        ai.energy >= BATTLE_POWER_COSTS.invisible &&
        ((hpRatio < 0.55 && Math.random() < (this.config.difficulty === 'hard' ? 0.36 : 0.2)) ||
          (shotNum >= 2 && Math.random() < 0.1))
      ) {
        this.activateInstantPower(ai, 'invisible', true);
      }

      const canFinishWithDouble =
        ai.energy >= BATTLE_POWER_COSTS.double_shot && target.hp <= 64 && target.hp > 32;
      const canComboDoubleTriple =
        ai.energy >= BATTLE_POWER_COSTS.double_shot + BATTLE_POWER_COSTS.triple_shot &&
        target.hp > 42 &&
        visibleEnemies.length > 0;

      // If bot can steal the next turn with a clean simple shot (and doesn't need double to kill right now), hold powers!
      const holdForTurnSteal =
        canStealWithSimple && !canFinishWithDouble && Math.random() < delayIQ;

      if (!holdForTurnSteal) {
        const roll = Math.random();
        const allyNearTarget = allies.some((al) => Math.abs(al.x - target.x) < 135);
        const enemyCloseToAct = target.frozenTurns === 0 && target.delay <= 25;

        const comboChance =
          canComboDoubleTriple
            ? this.config.difficulty === 'hard'
              ? 0.22
              : this.config.difficulty === 'medium'
              ? 0.12
              : 0.05
            : 0;
        const tripleChance =
          this.config.difficulty === 'hard'
            ? 0.24
            : this.config.difficulty === 'medium'
            ? 0.18
            : 0.12;
        const dblChance =
          canFinishWithDouble
            ? 0.78
            : this.config.difficulty === 'hard'
            ? 0.28
            : this.config.difficulty === 'medium'
            ? 0.2
            : 0.1;
        const frzChance =
          allyNearTarget
            ? 0
            : enemyCloseToAct && this.config.difficulty === 'hard'
            ? 0.28
            : this.config.difficulty === 'hard'
            ? 0.18
            : this.config.difficulty === 'medium'
            ? 0.13
            : 0.07;

        const trappedInCrater = this.isFighterTrappedInCrater(ai);
        if (
          trappedInCrater &&
          ai.paperPlaneUsesLeft > 0 &&
          ai.energy >= BATTLE_POWER_COSTS.paper_plane &&
          roll < 0.85
        ) {
          this.aiPlannedPowers.paperPlane = true;
          plannedPowerEnergy = BATTLE_POWER_COSTS.paper_plane;
          this.spawnPowerFloatAlert(ai, 'paper_plane', 'equip');
        } else if (canComboDoubleTriple && roll < comboChance) {
          this.aiPlannedPowers.doubleShot = true;
          this.aiPlannedPowers.tripleShot = true;
          plannedPowerEnergy =
            BATTLE_POWER_COSTS.double_shot + BATTLE_POWER_COSTS.triple_shot;
          this.spawnPowerFloatAlert(ai, 'double_triple', 'equip');
        } else if (ai.energy >= BATTLE_POWER_COSTS.double_shot && roll < comboChance + dblChance) {
          this.aiPlannedPowers.doubleShot = true;
          plannedPowerEnergy = BATTLE_POWER_COSTS.double_shot;
          this.spawnPowerFloatAlert(ai, 'double_shot', 'equip');
        } else if (
          ai.energy >= BATTLE_POWER_COSTS.triple_shot &&
          roll < comboChance + dblChance + tripleChance
        ) {
          this.aiPlannedPowers.tripleShot = true;
          plannedPowerEnergy = BATTLE_POWER_COSTS.triple_shot;
          this.spawnPowerFloatAlert(ai, 'triple_shot', 'equip');
        } else if (
          ai.freezeUsesLeft > 0 &&
          ai.energy >= BATTLE_POWER_COSTS.freeze &&
          target.frozenTurns === 0 &&
          !allyNearTarget &&
          roll < comboChance + dblChance + tripleChance + frzChance
        ) {
          this.aiPlannedPowers.freeze = true;
          plannedPowerEnergy = BATTLE_POWER_COSTS.freeze;
          this.spawnPowerFloatAlert(ai, 'freeze', 'equip');
        } else if (
          ai.paperPlaneUsesLeft > 0 &&
          ai.energy >= BATTLE_POWER_COSTS.paper_plane &&
          (Math.abs(ai.x - target.x) < 250 || roll > 0.92)
        ) {
          this.aiPlannedPowers.paperPlane = true;
          plannedPowerEnergy = BATTLE_POWER_COSTS.paper_plane;
          this.spawnPowerFloatAlert(ai, 'paper_plane', 'equip');
        }
      }
    }

    // Tactical walking plan (spends spare energy to reposition, without breaking turn-steal margin!)
    this.aiWalkTargetX = null;
    this.aiWalkEnergyReserve = plannedPowerEnergy + 4;
    this.aiWalkDone = true;

    const spareEnergy = ai.energy - this.aiWalkEnergyReserve;
    const walkBudgetDelay = canStealWithSimple
      ? Math.max(0, lowestOtherDelay - simpleShotDelay - 6)
      : 40;
    const maxWalkPxByDelay = Math.floor(walkBudgetDelay / WALK_DELAY_PER_PX);
    const maxWalkPxByEnergy = Math.floor(
      (spareEnergy / WALK_ENERGY_PER_SEC) * WALK_SPEED_PX_PER_SEC
    );
    const maxSafeWalkPx = Math.min(135, maxWalkPxByDelay, maxWalkPxByEnergy);

    const walkChance =
      this.config.difficulty === 'hard'
        ? 0.58
        : this.config.difficulty === 'medium'
        ? 0.42
        : 0.25;

    if (
      !this.isFinishHim &&
      !this.aiPlannedPowers.paperPlane &&
      maxSafeWalkPx >= 36 &&
      Math.random() < walkChance
    ) {
      const distToEnemy = Math.abs(target.x - ai.x);
      let desiredDir: -1 | 1;
      if (distToEnemy < 310) {
        // Back up slightly for a cleaner arc
        desiredDir = target.x >= ai.x ? -1 : 1;
      } else if (distToEnemy > 1150) {
        // Close distance slightly
        desiredDir = target.x >= ai.x ? 1 : -1;
      } else {
        desiredDir = Math.random() < 0.5 ? -1 : 1;
      }
      const walkDist = 34 + Math.random() * (maxSafeWalkPx - 34);
      const proposedX = Math.max(125, Math.min(this.worldWidth - 125, ai.x + desiredDir * walkDist));
      if (Math.abs(proposedX - ai.x) >= 24) {
        this.aiWalkTargetX = proposedX;
        this.aiWalkDone = false;
      }
    }

    this.recomputeAiBallistics(ai, target);
    this.aiThinkDuration = 0.95 + Math.random() * 0.4;
    this.aiThinkTimer = this.aiThinkDuration;
  }

  public update(dtRaw: number): void {
    const dtClamped = Math.min(0.04, Math.max(0.001, dtRaw));
    this.shakeTime += dtClamped;

    if (this.phase === 'KILLCAM') {
      this.updateKillCam(dtClamped);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dtClamped;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dtClamped * 24);
      return;
    }

    const slowMoBlend = this.slowMoTimer > 0 ? Math.min(1, this.slowMoTimer / 0.24) : 0;
    const timeScale = slowMoBlend > 0 ? 1 - slowMoBlend * 0.64 : 1;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - dtClamped);
    }
    const dt = dtClamped * timeScale;
    this.time += dt;

    if (this.deathCinemaTimer > 0) {
      this.deathCinemaTimer = Math.max(0, this.deathCinemaTimer - dtClamped);
      const deadFocus =
        (this.focusDeadSlotId
          ? this.fighters.find((f) => f.slotId === this.focusDeadSlotId)
          : null) ?? this.fighters.find((f) => f.isDead);
      if (deadFocus && !deadFocus.deathHidden) {
        const trackLerp = 1 - Math.exp(-10 * dtClamped);
        const tx = deadFocus.x + deadFocus.deathOffsetX * 0.65;
        const ty = deadFocus.y + deadFocus.deathOffsetY * 0.65 - 48;
        this.deathCinemaWorldX += (tx - this.deathCinemaWorldX) * trackLerp;
        this.deathCinemaWorldY += (ty - this.deathCinemaWorldY) * trackLerp;
      }
    }

    if (this.trainingDeathCamTimer > 0) {
      this.trainingDeathCamTimer = Math.max(0, this.trainingDeathCamTimer - dtClamped);
    }

    if (
      this.config.mode === 'training' &&
      this.trainingDummyMode === 'bot' &&
      this.trainingBotRespawnTimer > 0
    ) {
      this.trainingBotRespawnTimer = Math.max(0, this.trainingBotRespawnTimer - dtClamped);
      if (this.trainingBotRespawnTimer <= 0 && this.trainingTarget) {
        this.focusDeadSlotId = null;
        this.stuckWeapons = [];
        this.spawnTrainingBot(this.trainingTarget.x);
        this.phase = 'AIMING';
        this.pushHud(true);
      }
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dtClamped * 32);
    this.screenFlashAlpha = Math.max(0, this.screenFlashAlpha - dtClamped * 1.45);
    if (this.turnBannerTimer > 0) {
      this.turnBannerTimer -= dtClamped;
      if (this.turnBannerTimer <= 0) {
        this.turnBanner = null;
        this.pushHud(true);
      }
    }

    const activeProj = this.projectiles.find((p) => p.active) ?? null;

    // Fluid 2nd-order spring character animations + footwork + eye-tracking
    const aimLerp = 1 - Math.exp(-15 * dtClamped);
    const readyLerp = 1 - Math.exp(-7.5 * dtClamped);
    const lookLerp = 1 - Math.exp(-11 * dtClamped);

    this.fighters.forEach((f) => {
      if (f.hurtTimer > 0) f.hurtTimer = Math.max(0, f.hurtTimer - dtClamped);
      if (f.throwAnimTimer > 0) f.throwAnimTimer = Math.max(0, f.throwAnimTimer - dtClamped);
      if (f.victoryJumpTimer > 0) {
        f.victoryJumpTimer = Math.max(0, f.victoryJumpTimer - dtClamped);
      }
      if (f.petReactTimer > 0) {
        f.petReactTimer = Math.max(0, f.petReactTimer - dtClamped);
        if (f.petReactTimer <= 0) f.petReactType = '';
      }
      if (f.emoteTimer > 0) {
        f.emoteTimer = Math.max(0, f.emoteTimer - dtClamped);
        if (f.emoteTimer <= 0) {
          f.emoteText = null;
          f.emoteEmojiId = null;
        }
      }

      const isMyActiveTurn =
        !f.isDead &&
        f.slotId === this.activeSlotId &&
        (this.phase === 'AIMING' || this.phase === 'FINISH_HIM' || this.phase === 'AI_THINKING' || this.phase === 'REMOTE_WAITING');

      f.readyBlend += ((isMyActiveTurn ? 1 : 0) - f.readyBlend) * readyLerp;

      // Smooth arm wind-up (human, bot, OR live remote online opponent/teammate!)
      let targetPower = 0;
      let targetAngle = 35;
      if (
        (this.phase === 'AIMING' || this.phase === 'FINISH_HIM') &&
        f.slotId === this.activeSlotId &&
        this.dragActive &&
        this.currentAim
      ) {
        targetPower = this.currentAim.powerPct / 100;
        targetAngle = this.currentAim.angleDeg;
      } else if (this.phase === 'AI_THINKING' && f.slotId === this.activeSlotId && this.aiWalkDone) {
        const elapsed = this.aiThinkDuration - this.aiThinkTimer;
        const progress = Math.min(
          1,
          Math.max(0, (elapsed - 0.18) / Math.max(0.2, this.aiThinkDuration - 0.3))
        );
        const microWobble = Math.sin(elapsed * 5) * 0.05 * (1 - progress * 0.7);
        targetPower = Math.max(0, (this.aiPlannedPower / 100) * progress + microWobble);
        targetAngle = this.aiPlannedAngle + Math.sin(elapsed * 4) * 4 * (1 - progress);
      } else if (
        this.config.mode === 'duel_online' &&
        this.phase === 'REMOTE_WAITING' &&
        this.remoteAim &&
        this.remoteAim.slotId === f.slotId
      ) {
        targetPower = this.remoteAim.powerPct / 100;
        targetAngle = this.remoteAim.angleDeg;
      }

      f.smoothAimPower += (targetPower - f.smoothAimPower) * aimLerp;
      f.smoothAimAngle += (targetAngle - f.smoothAimAngle) * aimLerp;

      // 2nd-order harmonic spring for squash & stretch (silky cartoon bounce & settle)
      const [nsx, nsvx] = stepSpring(f.squashX, f.squashVelX, 1, 225, 16.5, dtClamped);
      const [nsy, nsvy] = stepSpring(f.squashY, f.squashVelY, 1, 225, 16.5, dtClamped);
      f.squashX = Math.max(0.66, Math.min(1.42, nsx));
      f.squashY = Math.max(0.66, Math.min(1.42, nsy));
      f.squashVelX = nsvx;
      f.squashVelY = nsvy;

      // Footwork & lunge/recoil horizontal spring (steps back opposite to actual aim direction, even when aiming backwards!)
      const aimFacing = f.smoothAimPower > 0.04 && f.smoothAimAngle > 90 ? -f.facing : f.facing;
      const aimStepBack = -aimFacing * f.smoothAimPower * 8.5;
      const [nbx, nbvx] = stepSpring(f.bodyOffsetX, f.bodyVelX, aimStepBack, 115, 14.5, dtClamped);
      f.bodyOffsetX = Math.max(-28, Math.min(28, nbx));
      f.bodyVelX = nbvx;

      // Destructible crater gravity fall + abyss breach death when crater hits map depth limit!
      if (!f.isDead) {
        if (!f.fallingIntoAbyss && this.isAbyssAt(f.x)) {
          this.triggerAbyssFall(f);
        }
        if (f.fallingIntoAbyss) {
          f.fallVy = Math.min(1180, f.fallVy + 1580 * dtClamped);
          f.y += f.fallVy * dtClamped;
          f.hurtTimer = Math.max(f.hurtTimer, 0.25);
          f.torsoTilt += f.facing * dtClamped * 5.2;
          f.headTilt = Math.sin(this.time * 24) * 0.45;
          if (f.y >= this.getBaseTerrainY(f.x) + TERRAIN_ABYSS_LIMIT + 150) {
            this.eliminateFighterByAbyss(f);
          }
        } else {
          const groundY = this.getTerrainY(f.x);
          if (f.y < groundY - 0.5) {
            f.fallVy = Math.min(920, f.fallVy + 1240 * dtClamped);
            f.y += f.fallVy * dtClamped;
            if (f.y >= groundY) {
              const impactSpeed = f.fallVy;
              f.y = groundY;
              f.fallVy = 0;
              f.terrainSlope = this.getTerrainSlope(f.x);
              if (impactSpeed > 130) {
                const landScale = Math.min(1, impactSpeed / 420);
                f.squashX = 1 + landScale * 0.24;
                f.squashY = 1 - landScale * 0.22;
                f.squashVelX -= landScale * 1.4;
                f.squashVelY += landScale * 1.6;
                this.spawnBurst(f.x, f.y - 4, ARENA_MAP[this.config.arenaId].dirtColor, 7, 'puff', 0.65);
              }
            }
          } else if (f.y > groundY + 0.5) {
            f.y = groundY;
            f.fallVy = 0;
            f.terrainSlope = this.getTerrainSlope(f.x);
          }
        }
      }

      // Vertical hop / crouch spring (with ground landing squash)
      const aimCrouch = f.smoothAimPower * 3.8;
      if (f.bodyOffsetY < 0 || f.bodyVelY < 0) {
        f.bodyVelY += 760 * dtClamped;
        f.bodyOffsetY += f.bodyVelY * dtClamped;
        if (f.bodyOffsetY >= 0) {
          const landImpact = Math.min(1, Math.abs(f.bodyVelY) / 240);
          f.bodyOffsetY = 0;
          f.bodyVelY = 0;
          if (landImpact > 0.25) {
            f.squashVelX += landImpact * 1.4;
            f.squashVelY -= landImpact * 1.5;
          }
        }
      } else {
        const [nby, nbvy] = stepSpring(f.bodyOffsetY, f.bodyVelY, aimCrouch, 140, 16, dtClamped);
        f.bodyOffsetY = Math.max(0, Math.min(7, nby));
        f.bodyVelY = nbvy;
      }

      // Smooth 0..1 walkBlend ramp for silky stride start/stop (zero snapping!)
      const walkTarget = f.walkDir !== 0 && !f.isDead ? 1 : 0;
      const walkLerp = 1 - Math.exp(-(walkTarget > f.walkBlend ? 17 : 11.5) * dtClamped);
      f.walkBlend += (walkTarget - f.walkBlend) * walkLerp;
      if (f.walkBlend < 0.008 && walkTarget === 0) f.walkBlend = 0;

      // Stride phase reacts smoothly to footwork recoil velocity
      f.stridePhase += Math.abs(f.bodyVelX) * dtClamped * 0.065;

      // Torso & head secondary motion springs (overlapping cascade + lively rhythmic walk, aim, victory & reaction poses!)
      const phaseOffset = f.facing > 0 ? 0 : 1.7;
      const throwPhase =
        f.throwAnimTimer > 0 ? Math.min(1, f.throwAnimTimer / 0.62) : 0;
      const throwFollow = throwPhase > 0 ? Math.sin(throwPhase * Math.PI) : 0;
      const walkCycleSin = Math.sin(f.stridePhase);
      const walkCycleBob = Math.abs(Math.cos(f.stridePhase));
      const walkLean = f.walkBlend * (0.16 + walkCycleBob * 0.05);
      const isAlarmedDeath = f.isDead && !f.deathHidden;
      const effAimAngle = f.smoothAimAngle > 90 ? 180 - f.smoothAimAngle : f.smoothAimAngle;

      const targetTorso =
        -f.smoothAimPower * 0.3 +
        throwFollow * 0.31 +
        f.readyBlend * 0.05 +
        walkLean +
        (isAlarmedDeath ? -0.14 : 0) +
        (f.hurtTimer > 0 ? -Math.min(1, f.hurtTimer / 0.4) * 0.25 : 0);
      const [ntt, nttv] = stepSpring(f.torsoTilt, f.torsoTiltVel, targetTorso, 185, 16.5, dtClamped);
      f.torsoTilt = Math.max(-0.56, Math.min(0.56, ntt));
      f.torsoTiltVel = nttv;

      // Head tracks aim elevation naturally, nods rhythmically on steps & snaps on hit
      const aimHeadPitch = f.smoothAimPower > 0.04 ? -(effAimAngle - 35) * 0.0026 * f.smoothAimPower : 0;
      const targetHead =
        f.smoothAimPower * 0.16 +
        aimHeadPitch -
        f.torsoTilt * 0.34 +
        f.walkBlend * (-0.065 - walkCycleBob * 0.055) +
        (throwFollow > 0 ? -0.1 * throwFollow : 0) +
        (isAlarmedDeath ? -0.22 + Math.sin(this.time * 28) * 0.05 : 0) +
        (f.hurtTimer > 0 ? -Math.min(1, f.hurtTimer / 0.35) * 0.24 : 0);
      const [nht, nhtv] = stepSpring(f.headTilt, f.headTiltVel, targetHead, 145, 13.6, dtClamped);
      f.headTilt = Math.max(-0.46, Math.min(0.46, nht));
      f.headTiltVel = nhtv;

      // Continuous 2nd-order articulated arm springs (idle -> lively counter-swinging walk -> wind-up -> whip)
      const walkArmSwing = walkCycleSin * 0.48 * f.walkBlend;
      let targetThrowArm =
        1.06 +
        Math.sin(this.time * 3.0 + phaseOffset - 0.55) * 0.06 * (1 - f.walkBlend) -
        f.readyBlend * 0.12 -
        walkArmSwing * 0.74 -
        f.walkBlend * 0.14;
      let targetFrontArm =
        0.24 +
        Math.sin(this.time * 3.0 + phaseOffset + 0.55) * 0.07 * (1 - f.walkBlend) -
        f.readyBlend * 0.14 +
        walkArmSwing * 1.12 +
        f.walkBlend * 0.22;

      if (isAlarmedDeath) {
        // Cartoon startled arms thrown up in alarm right before tombstone/gift transformation
        targetThrowArm = -2.35 + Math.sin(this.time * 26) * 0.18;
        targetFrontArm = -2.2 - Math.sin(this.time * 26) * 0.18;
      } else if (f.smoothAimPower > 0.02) {
        const pullEase = 1 - Math.pow(1 - f.smoothAimPower, 1.45);
        const aimBias = (effAimAngle - 35) * 0.009;
        const tension =
          f.smoothAimPower > 0.82
            ? Math.sin(this.time * 32) * 0.024 * ((f.smoothAimPower - 0.82) / 0.18)
            : 0;
        targetThrowArm = -0.36 - pullEase * 2.3 - aimBias + tension;
        targetFrontArm = -0.22 - f.smoothAimPower * 1.0 - (effAimAngle - 35) * 0.0065;
      } else if (throwPhase > 0) {
        const wasBackward = Boolean(f.lastAim && f.lastAim.angleDeg > 90);
        const effFacing = wasBackward ? -f.facing : f.facing;
        const localLaunch = Math.max(
          -1.05,
          Math.min(0.65, effFacing === 1 ? f.lastLaunchAngle : Math.PI - f.lastLaunchAngle)
        );
        const followCurve = Math.sin(throwPhase * Math.PI * 0.88);
        targetThrowArm = 0.86 + (-0.34 + localLaunch * 0.38) * followCurve;
        targetFrontArm = 0.2 + 0.58 * followCurve;
      } else if (f.hurtTimer > 0.12) {
        const hurtK = Math.min(1, f.hurtTimer / 0.48);
        targetThrowArm = 0.22 * hurtK + 1.04 * (1 - hurtK);
        targetFrontArm = -0.92 * hurtK + 0.24 * (1 - hurtK);
      }

      const [nta, ntav] = stepSpring(
        f.throwArmAngle,
        f.throwArmVel,
        targetThrowArm,
        f.smoothAimPower > 0.02 ? 215 : 150,
        f.smoothAimPower > 0.02 ? 20 : 14,
        dtClamped
      );
      f.throwArmAngle = Math.max(-3.15, Math.min(1.55, nta));
      f.throwArmVel = ntav;

      const [nfa, nfav] = stepSpring(
        f.frontArmAngle,
        f.frontArmVel,
        targetFrontArm,
        155,
        14.5,
        dtClamped
      );
      f.frontArmAngle = Math.max(-2.85, Math.min(1.3, nfa));
      f.frontArmVel = nfav;

      // Smooth HP & DDTank Energy bar interpolation + delayed fighting-game damage trail
      const hpFast = 1 - Math.exp(-16 * dtClamped);
      const hpTrail = 1 - Math.exp(-3.4 * dtClamped);
      f.displayHp += (f.hp - f.displayHp) * hpFast;
      if (Math.abs(f.hp - f.displayHp) < 0.05) f.displayHp = f.hp;
      f.displayEnergy += (f.energy - f.displayEnergy) * hpFast;
      if (Math.abs(f.energy - f.displayEnergy) < 0.05) f.displayEnergy = f.energy;
      if (f.damageTrailHp > f.hp) {
        f.damageTrailHp += (f.hp - f.damageTrailHp) * hpTrail;
        if (f.damageTrailHp - f.hp < 0.08) f.damageTrailHp = f.hp;
      } else {
        f.damageTrailHp = f.hp;
      }

      // Secondary pendulum spring for hair, ponytail & cape/scarf
      const windPush = this.wind * 1.45 * f.facing;
      const targetHair =
        windPush +
        f.smoothAimPower * 7.8 -
        f.bodyVelX * f.facing * 0.072 -
        f.torsoTiltVel * 2.15;
      const [nhs, nhsv] = stepSpring(f.hairSwing, f.hairSwingVel, targetHair, 98, 8.4, dtClamped);
      f.hairSwing = Math.max(-22, Math.min(24, nhs));
      f.hairSwingVel = nhsv;

      // Expressive live eye-tracking (follows flying weapon, aim arc, falling tombstone, or opponent)
      let desiredLookX = 1.0;
      let desiredLookY = 0;
      if (isAlarmedDeath) {
        desiredLookX = 0.25;
        desiredLookY = -0.95;
      } else if (activeProj) {
        const dx = (activeProj.x - f.x) * f.facing;
        const dy = activeProj.y - (f.y - 78);
        const len = Math.max(1, Math.hypot(dx, dy));
        desiredLookX = Math.max(-0.55, Math.min(1, dx / len));
        desiredLookY = Math.max(-0.95, Math.min(0.8, dy / len));
      } else if (f.smoothAimPower > 0.08) {
        const rad = (effAimAngle * Math.PI) / 180;
        desiredLookX = Math.cos(rad);
        desiredLookY = -Math.sin(rad) * 0.85;
      } else if (f.emoteText === '!') {
        desiredLookX = 0.6;
        desiredLookY = 0.7;
      } else {
        desiredLookX = 0.76 + Math.sin(this.time * 1.15 + f.slotIndex) * 0.16;
        desiredLookY = Math.sin(this.time * 0.85 + f.slotIndex * 2) * 0.12;
      }
      f.lookTargetX += (desiredLookX - f.lookTargetX) * lookLerp;
      f.lookTargetY += (desiredLookY - f.lookTargetY) * lookLerp;
      f.lookAngle = Math.atan2(f.lookTargetY, f.lookTargetX);

      if (f.isDead && f.deathTimer < 2.95) {
        this.stepFighterDeathPhysics(f, dtClamped);
      }

      // Natural blinking
      f.blinkTimer -= dtClamped;
      if (f.blinkTimer <= 0) {
        if (f.isBlinking) {
          f.isBlinking = false;
          f.blinkTimer = 2.2 + Math.random() * 2.8;
        } else {
          f.isBlinking = true;
          f.blinkTimer = 0.12;
        }
      }
    });

    if (this.trainingTarget) {
      const dummy = this.trainingTarget;
      if (dummy.flinchTimer > 0) {
        dummy.flinchTimer = Math.max(0, dummy.flinchTimer - dtClamped);
      }
      const [ra, rv] = stepSpring(dummy.recoilAngle, dummy.recoilVel, 0, 170, 10.5, dtClamped);
      dummy.recoilAngle = ra;
      dummy.recoilVel = rv;
      const [dsx, dsvx] = stepSpring(dummy.squashX, dummy.squashVelX, 1, 200, 15, dtClamped);
      const [dsy, dsvy] = stepSpring(dummy.squashY, dummy.squashVelY, 1, 200, 15, dtClamped);
      dummy.squashX = dsx;
      dummy.squashY = dsy;
      dummy.squashVelX = dsvx;
      dummy.squashVelY = dsvy;
    }

    // Update particles with smooth aerodynamic drag & subtle wind drift (O(n) in-place compaction, zero splice shifting!)
    const windDrift = this.wind * 9;
    let pWrite = 0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) continue;
      const shape = p.shape;
      const drag =
        shape === 'puff'
          ? 2.6
          : shape === 'feather' || shape === 'snowflake'
          ? 2.8
          : shape === 'cash_bill' || shape === 'petal'
          ? 2.35
          : shape === 'ribbon' || shape === 'streamer'
          ? 2.1
          : shape === 'spark' || shape === 'ember'
          ? 2.8
          : shape === 'star'
          ? 1.35
          : shape === 'meteor' ||
            shape === 'iceblock' ||
            shape === 'vortex' ||
            shape === 'shockwave' ||
            shape === 'tombstone' ||
            shape === 'giftbox' ||
            shape === 'money_pile' ||
            shape === 'snowman_prop' ||
            shape === 'trash_can_prop' ||
            shape === 'shark_jaw' ||
            shape === 'fish' ||
            shape === 'puddle' ||
            shape === 'ko_emblem' ||
            shape === 'cartoon_cloud' ||
            shape === 'smoke_ring' ||
            shape === 'speed_burst'
          ? 0
          : 0.9;
      const damp = drag > 0 ? Math.exp(-drag * dt) : 1;
      p.vx =
        p.vx * damp +
        (shape === 'puff' ||
        shape === 'ribbon' ||
        shape === 'streamer' ||
        shape === 'feather' ||
        shape === 'snowflake' ||
        shape === 'cash_bill' ||
        shape === 'petal'
          ? windDrift * dt
          : 0);
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (shape === 'feather') {
        p.x += Math.sin(this.time * 7 + p.rotation * 2) * 28 * dt;
      } else if (shape === 'petal') {
        p.x += Math.sin(this.time * 6.2 + p.rotation * 1.9) * 38 * dt;
        p.y += Math.cos(this.time * 4.4 + p.rotation * 1.5) * 14 * dt;
      } else if (shape === 'cash_bill') {
        p.x += Math.sin(this.time * 5.2 + p.rotation * 1.7) * 46 * dt;
        p.y += Math.cos(this.time * 4.0 + p.rotation * 1.3) * 12 * dt;
      } else if (shape === 'snowflake') {
        p.x += Math.sin(this.time * 4.2 + p.rotation * 2.1) * 20 * dt;
      } else if (shape === 'gold_coin' && p.vy > 45) {
        const groundY = this.getTerrainY(p.x) - 3;
        if (p.y >= groundY) {
          p.y = groundY;
          p.vy = -p.vy * 0.44;
          p.vx *= 0.74;
          p.vRot *= 0.82;
        }
      }
      if (shape === 'fish') {
        p.rotation = Math.atan2(p.vy, p.vx);
      } else {
        p.rotation += p.vRot * dt;
      }
      if (
        shape === 'ribbon' ||
        shape === 'streamer' ||
        shape === 'feather' ||
        shape === 'petal' ||
        shape === 'cash_bill'
      ) {
        p.vRot *= Math.exp(-1.25 * dt);
      }
      this.particles[pWrite++] = p;
    }
    this.particles.length = pWrite;

    // Update callouts (O(n) in-place compaction)
    let cWrite = 0;
    for (let i = 0; i < this.callouts.length; i++) {
      const c = this.callouts[i];
      c.life -= dtClamped;
      if (c.life > 0) this.callouts[cWrite++] = c;
    }
    this.callouts.length = cWrite;

    // Update fluid floating power announcements
    let paWrite = 0;
    for (let i = 0; i < this.powerAlerts.length; i++) {
      const pa = this.powerAlerts[i];
      pa.age += dtClamped;
      if (pa.age < pa.maxAge) this.powerAlerts[paWrite++] = pa;
    }
    this.powerAlerts.length = paWrite;

    // Decay stuck weapons & impact vibration wobble
    let swWrite = 0;
    for (let i = 0; i < this.stuckWeapons.length; i++) {
      const sw = this.stuckWeapons[i];
      sw.ttl -= dtClamped * 0.14;
      if (sw.wobbleTimer > 0) {
        sw.wobbleTimer = Math.max(0, sw.wobbleTimer - dtClamped);
      }
      if (sw.ttl > 0) this.stuckWeapons[swWrite++] = sw;
    }
    this.stuckWeapons.length = swWrite;

    // Decay terrain impact marks & ground shock rings
    let tmWrite = 0;
    for (let i = 0; i < this.terrainMarks.length; i++) {
      const m = this.terrainMarks[i];
      m.life -= dtClamped;
      if (m.ringLife > 0) {
        m.ringLife = Math.max(0, m.ringLife - dtClamped);
      }
      if (m.life > 0) this.terrainMarks[tmWrite++] = m;
    }
    this.terrainMarks.length = tmWrite;

    // 15-Second Turn Countdown Timer (active during turn selection phases, disabled in training)
    if (
      this.config.mode !== 'training' &&
      !this.awaitingTurnSync &&
      (this.phase === 'AIMING' ||
        this.phase === 'FINISH_HIM' ||
        this.phase === 'AI_THINKING' ||
        this.phase === 'REMOTE_WAITING')
    ) {
      this.turnTimeLeft = Math.max(0, this.turnTimeLeft - dtClamped);
      const secCeil = Math.ceil(this.turnTimeLeft);
      if (secCeil < this.lastTurnTickSec && secCeil >= 1 && secCeil <= 5) {
        this.lastTurnTickSec = secCeil;
        if (this.isLocalPlayersTurn() || this.config.mode === 'duel_local') {
          sound.playTurnTick(secCeil <= 3);
        }
        this.pushHud(true);
      }
      if (
        this.turnTimeLeft <= 0 &&
        (this.phase === 'AIMING' || this.phase === 'FINISH_HIM') &&
        (this.isLocalPlayersTurn() || this.config.mode === 'duel_local')
      ) {
        this.handleTurnTimeout();
      }
    }

    // Local human walking left/right during AIMING or FINISH_HIM (consumes DDTank energy!)
    if (
      (this.phase === 'AIMING' || this.phase === 'FINISH_HIM') &&
      !this.dragActive &&
      this.localWalkDir !== 0 &&
      (this.isLocalPlayersTurn() || this.config.mode === 'duel_local' || this.config.mode === 'training')
    ) {
      const active = this.getActiveFighter();
      const moved = this.stepFighterWalk(active, this.localWalkDir, dtClamped);
      if (!moved) {
        active.walkDir = 0;
        this.restoreFighterFacingTowardTarget(active);
      }
    }

    // Phase-specific logic — unified fixed-timestep physics for silky 30-144Hz fluidity in ALL modes!
    if (this.phase === 'AI_THINKING') {
      const active = this.getActiveFighter();
      if (!this.aiWalkDone && this.aiWalkTargetX !== null) {
        const diff = this.aiWalkTargetX - active.x;
        const canSpendWalk = active.energy > this.aiWalkEnergyReserve + 1.5;
        if (Math.abs(diff) > 6 && canSpendWalk) {
          const dir: -1 | 1 = diff > 0 ? 1 : -1;
          const moved = this.stepFighterWalk(active, dir, dtClamped);
          if (!moved) {
            this.aiWalkDone = true;
            this.aiWalkTargetX = null;
            active.walkDir = 0;
            this.restoreFighterFacingTowardTarget(active);
            const t =
              this.fighters.find((f) => f.slotId === this.aiTargetSlotId) ??
              this.getLivingOpponents(active.side)[0];
            if (t) this.recomputeAiBallistics(active, t);
          }
        } else {
          this.aiWalkDone = true;
          this.aiWalkTargetX = null;
          active.walkDir = 0;
          this.restoreFighterFacingTowardTarget(active);
          const t =
            this.fighters.find((f) => f.slotId === this.aiTargetSlotId) ??
            this.getLivingOpponents(active.side)[0];
          if (t) this.recomputeAiBallistics(active, t);
        }
      } else {
        this.aiThinkTimer -= dtClamped;
        if (this.aiThinkTimer <= 0) {
          const botPowers: ActiveBattlePowers = { ...this.aiPlannedPowers };
          if (this.config.mode === 'duel_online') {
            this.phase = 'REMOTE_WAITING';
            this.config.onLocalShotFire?.(
              this.aiPlannedAngle,
              this.aiPlannedPower,
              active.slotId,
              botPowers
            );
          } else {
            this.fireShotInternal(this.aiPlannedAngle, this.aiPlannedPower, botPowers);
          }
        }
      }
    } else if (this.phase === 'FLYING') {
      if (this.pendingDoubleShot) {
        this.pendingDoubleShot.delay -= dt;
        if (this.pendingDoubleShot.delay <= 0) {
          const second = this.pendingDoubleShot;
          this.pendingDoubleShot = null;
          const active = this.getActiveFighter();
          this.spawnShotVolley(
            active,
            second.angleDeg,
            second.powerPct,
            second.specialKind,
            second.tripleShot
          );
        }
      }
      this.physicsAccumulator += dt;
      let steps = 0;
      while (this.physicsAccumulator >= FIXED_PHYSICS_DT && steps < 8) {
        this.physicsAccumulator -= FIXED_PHYSICS_DT;
        this.updateProjectiles(FIXED_PHYSICS_DT);
        steps += 1;
        if (this.phase !== 'FLYING') break;
      }
    } else if (this.phase === 'IMPACT_PAUSE') {
      if (this.config.mode === 'training' && this.trainingBotRespawnTimer > 0) {
        // Let the stationary training BOT complete its full cinematic death animation before returning to AIMING
      } else {
        this.impactPauseTimer -= dtClamped;
        if (this.impactPauseTimer <= 0) {
          this.advanceAfterImpact();
        }
      }
    } else if (this.phase === 'DEATH_ANIM') {
      this.deathAnimTimer -= dtClamped;
      if (this.deathAnimTimer <= 0) {
        this.captureKillCamFrame();
        this.beginFinalKillCamOrFinish();
        return;
      }
    }

    this.updateCamera(dtClamped);

    // Record rolling adaptive keyframes for Final KillCam (duel / ranked / online matches)
    // High cadence (24fps) during flight/impact/death, low cadence (8fps) during idle aiming to slash GC churn
    if (this.config.mode !== 'training' && this.phase !== 'MATCH_END') {
      const isActionPhase =
        this.phase === 'FLYING' ||
        this.phase === 'IMPACT_PAUSE' ||
        this.phase === 'DEATH_ANIM' ||
        this.projectiles.length > 0;
      const captureInterval = isActionPhase ? 1 / 24 : 1 / 8;
      this.killCamRecordAccum += dtClamped;
      if (this.killCamRecordAccum >= captureInterval) {
        this.killCamRecordAccum = 0;
        this.captureKillCamFrame();
      }
    }

    if (performance.now() - this.lastHudPush > 180) {
      this.pushHud(false);
    }
  }

  private captureKillCamFrame(): void {
    const shakeEnabled = this.settings.screenShake;
    const shakeMag = shakeEnabled && this.shakeIntensity > 0.18 ? this.shakeIntensity * 0.52 : 0;
    const shakeX =
      shakeMag > 0
        ? (Math.sin(this.shakeTime * 57) * 0.65 + Math.cos(this.shakeTime * 39) * 0.35) * shakeMag
        : 0;
    const shakeY =
      shakeMag > 0
        ? (Math.cos(this.shakeTime * 51) * 0.6 + Math.sin(this.shakeTime * 33) * 0.4) * shakeMag
        : 0;

    const maxKcParticles =
      this.settings.graphicsQuality === 'low'
        ? 25
        : this.settings.graphicsQuality === 'medium'
        ? 45
        : 75;
    const pLen = this.particles.length;
    const particleStart = pLen > maxKcParticles ? pLen - maxKcParticles : 0;
    let particlesClone: Particle[];
    if (pLen === 0) {
      particlesClone = ArremessoEngine.EMPTY_ARR;
    } else {
      const count = pLen - particleStart;
      particlesClone = new Array(count);
      for (let i = 0; i < count; i++) {
        particlesClone[i] = { ...this.particles[particleStart + i]! };
      }
    }

    const frame: KillCamFrame = {
      time: this.time,
      camX: this.camX,
      camY: this.camY,
      camZoom: this.camZoom,
      shakeX,
      shakeY,
      screenFlashAlpha: this.screenFlashAlpha,
      screenFlashColor: this.screenFlashColor,
      wind: this.wind,
      activeTurn: this.activeTurn,
      activeSlotId: this.activeSlotId,
      fighters: this.fighters.map((f) => ({ ...f })),
      projectiles:
        this.projectiles.length > 0
          ? this.projectiles.map((p) => ({
              ...p,
              trail: p.trail.slice(),
            }))
          : ArremessoEngine.EMPTY_ARR,
      stuckWeapons:
        this.stuckWeapons.length > 0
          ? this.stuckWeapons.map((w) => ({ ...w }))
          : ArremessoEngine.EMPTY_ARR,
      terrainMarks: ArremessoEngine.EMPTY_ARR,
      particles: particlesClone,
      callouts:
        this.callouts.length > 0
          ? this.callouts.map((c) => ({ ...c }))
          : ArremessoEngine.EMPTY_ARR,
    };

    if (this.killCamBuffer.length < ArremessoEngine.KILLCAM_CAPACITY) {
      this.killCamBuffer.push(frame);
    } else {
      this.killCamBuffer[this.killCamWriteIdx] = frame;
      this.killCamWriteIdx = (this.killCamWriteIdx + 1) % ArremessoEngine.KILLCAM_CAPACITY;
    }
  }

  private beginFinalKillCamOrFinish(): void {
    if (
      this.config.mode === 'training' ||
      this.killCamBuffer.length < 12 ||
      !this.killCamMeta
    ) {
      this.finishDuelMatch(this.deathWinnerSide);
      return;
    }

    const ordered =
      this.killCamBuffer.length < ArremessoEngine.KILLCAM_CAPACITY || this.killCamWriteIdx === 0
        ? this.killCamBuffer
        : [
            ...this.killCamBuffer.slice(this.killCamWriteIdx),
            ...this.killCamBuffer.slice(0, this.killCamWriteIdx),
          ];

    // Trim clip to the decisive ~2.0s leading into the final hit + entire death sequence
    const desiredStart = Math.max(0, this.killCamImpactTime - 2.05);
    const trimmed = ordered.filter((fr) => fr.time >= desiredStart);
    this.killCamClip = trimmed.length >= 12 ? trimmed : ordered.slice(-84);

    this.phase = 'KILLCAM';
    this.killCamIsReplay = false;
    this.killCamCursorTime = this.killCamClip[0]!.time;
    this.killCamSpeedMult = 0.8;
    this.killCamImpactSoundPlayed = false;
    this.turnBanner = null;
    sound.playKillCamWhoosh();
    this.pushHud(true);
  }

  private updateKillCam(dtClamped: number): void {
    if (this.killCamClip.length < 2) {
      this.completeKillCam();
      return;
    }
    const endT = this.killCamClip[this.killCamClip.length - 1]!.time;
    const distFromImpact = this.killCamCursorTime - this.killCamImpactTime;

    // Dynamic cinematic bullet-time speed curve around the lethal hit
    let speed = 0.82;
    if (distFromImpact >= -0.18 && distFromImpact <= 0.56) {
      speed = 0.3;
    } else if (distFromImpact > 0.56) {
      speed = 0.64;
    }
    this.killCamSpeedMult = speed;
    this.killCamCursorTime += dtClamped * speed;

    if (!this.killCamImpactSoundPlayed && this.killCamCursorTime >= this.killCamImpactTime - 0.05) {
      this.killCamImpactSoundPlayed = true;
      sound.playKillCamImpact();
    }

    if (this.killCamCursorTime >= endT) {
      this.completeKillCam();
      return;
    }

    if (performance.now() - this.lastHudPush > 45) {
      this.pushHud(false);
    }
  }

  private completeKillCam(): void {
    if (this.killCamIsReplay) {
      this.phase = 'MATCH_END';
      this.killCamIsReplay = false;
      this.pushHud(true);
      this.config.onKillCamReplayEnd?.();
      return;
    }
    this.finishDuelMatch(this.deathWinnerSide);
  }

  private getKillCamHudState(): KillCamHudState | null {
    if (this.phase !== 'KILLCAM' || !this.killCamMeta || this.killCamClip.length < 2) {
      return null;
    }
    const startT = this.killCamClip[0]!.time;
    const endT = this.killCamClip[this.killCamClip.length - 1]!.time;
    const span = Math.max(0.001, endT - startT);
    const progress = Math.max(0, Math.min(1, (this.killCamCursorTime - startT) / span));
    const impactProgress = Math.max(0.08, Math.min(0.92, (this.killCamImpactTime - startT) / span));
    const isSlowMo = this.killCamSpeedMult < 0.45;

    return {
      active: true,
      progress,
      impactProgress,
      isSlowMo,
      speedMultiplier: this.killCamSpeedMult,
      ...this.killCamMeta,
    };
  }

  private launchFinisherIntro(loser: FighterState, effect: DeathEffectId): void {
    if (effect === 'tombstone') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 12);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.12);
      this.screenFlashColor = '#e2e8f0';
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 86,
        color: '#94a3b8',
        alpha: 0.88,
        life: 0.36,
        maxLife: 0.36,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 52,
        color: '#bae6fd',
        alpha: 0.76,
        life: 0.3,
        maxLife: 0.3,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      for (let i = 0; i < 12; i++) {
        const offsetX = (Math.random() - 0.5) * 60;
        this.particles.push({
          x: loser.x + offsetX,
          y: loser.y - 10 - Math.random() * 44,
          vx: (Math.random() - 0.5) * 34,
          vy: -44 - Math.random() * 58,
          size: 6.5 + Math.random() * 6,
          color: i % 3 === 0 ? '#a5f3fc' : i % 2 === 0 ? '#e2e8f0' : '#cbd5e1',
          alpha: 0.72,
          life: 0.46 + Math.random() * 0.22,
          maxLife: 0.68,
          gravity: -26,
          shape: i % 3 === 0 ? 'glint' : 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4,
        });
      }
      this.addCallout(
        loser.x,
        loser.y - 122,
        'LÁPIDE!',
        'R.I.P.',
        '#e2e8f0',
        1.02,
        false,
        1.15
      );
    } else if (effect === 'christmas_gift') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 13);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.16);
      this.screenFlashColor = '#fef3c7';
      sound.playChristmasGift();
      this.particles.push({
        x: loser.x,
        y: loser.y - 50,
        vx: 0,
        vy: 0,
        size: 132,
        color: '#facc15',
        alpha: 0.92,
        life: 0.46,
        maxLife: 0.46,
        gravity: 0,
        shape: 'shockwave',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 54, '#facc15', 14, 'star', 0.94);
      this.spawnBurst(loser.x, loser.y - 54, '#ef4444', 10, 'ribbon', 0.9);
      this.spawnBurst(loser.x, loser.y - 54, '#ffffff', 14, 'snowflake', 0.92);
      this.addCallout(
        loser.x,
        loser.y - 124,
        'PRESENTE!',
        'Virou Presente!',
        '#fde047',
        1.02,
        false,
        1.15
      );
    } else if (effect === 'money_burst') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 14);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.16);
      this.screenFlashColor = '#fef9c3';
      sound.playCoin();
      this.particles.push({
        x: loser.x,
        y: loser.y - 50,
        vx: 0,
        vy: 0,
        size: 138,
        color: '#facc15',
        alpha: 0.92,
        life: 0.44,
        maxLife: 0.44,
        gravity: 0,
        shape: 'shockwave',
        rotation: 0,
        vRot: 0,
      });
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 108,
        color: '#22c55e',
        alpha: 0.88,
        life: 0.4,
        maxLife: 0.4,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 54, '#facc15', 14, 'gold_coin', 0.96);
      this.spawnBurst(loser.x, loser.y - 54, '#22c55e', 12, 'cash_bill', 0.88);
      this.spawnBurst(loser.x, loser.y - 54, '#fef08a', 10, 'glint', 0.9);
      this.addCallout(
        loser.x,
        loser.y - 126,
        '$$$ RICO!',
        'Virou Dinheiro!',
        '#4ade80',
        1.04,
        false,
        1.15
      );
    } else if (effect === 'snowman_turn') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 13);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.18);
      this.screenFlashColor = '#e0f2fe';
      sound.playFreezeCast();
      this.particles.push({
        x: loser.x,
        y: loser.y - 46,
        vx: 0,
        vy: 0,
        size: 106,
        color: '#bae6fd',
        alpha: 0.86,
        life: 0.46,
        maxLife: 0.46,
        gravity: 0,
        shape: 'vortex',
        rotation: 0,
        vRot: 6.5,
      });
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 118,
        color: '#7dd3fc',
        alpha: 0.92,
        life: 0.46,
        maxLife: 0.46,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 52, '#ffffff', 18, 'snowflake', 0.95);
      this.spawnBurst(loser.x, loser.y - 52, '#bae6fd', 10, 'glint', 0.9);
      this.addCallout(
        loser.x,
        loser.y - 126,
        'CONGELOU!',
        'Boneco de Neve!',
        '#7dd3fc',
        1.02,
        false,
        1.15
      );
    } else if (effect === 'cherry_blossom') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 10);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.16);
      this.screenFlashColor = '#fce7f3';
      sound.playSpecial();
      this.particles.push({
        x: loser.x,
        y: loser.y - 50,
        vx: 0,
        vy: 0,
        size: 122,
        color: '#f9a8d4',
        alpha: 0.86,
        life: 0.5,
        maxLife: 0.5,
        gravity: 0,
        shape: 'vortex',
        rotation: 0,
        vRot: -5.4,
      });
      this.particles.push({
        x: loser.x,
        y: loser.y - 50,
        vx: 0,
        vy: 0,
        size: 138,
        color: '#f472b6',
        alpha: 0.9,
        life: 0.48,
        maxLife: 0.48,
        gravity: 0,
        shape: 'shockwave',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 56, '#fbcfe8', 20, 'petal', 0.92);
      this.spawnBurst(loser.x, loser.y - 56, '#fde68a', 10, 'glint', 0.9);
      this.addCallout(
        loser.x,
        loser.y - 126,
        'SAKURA!',
        'Folhas de Cerejeira!',
        '#f472b6',
        1.02,
        false,
        1.15
      );
    } else if (effect === 'trash_can') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 14);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.14);
      this.screenFlashColor = '#ecfccb';
      sound.playTombstone();
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 114,
        color: '#84cc16',
        alpha: 0.9,
        life: 0.42,
        maxLife: 0.42,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 44, '#a3e635', 10, 'puff', 0.8);
      this.addCallout(
        loser.x,
        loser.y - 126,
        'NO LIXO!',
        'Virou Lata de Lixo!',
        '#a3e635',
        1.04,
        false,
        1.15
      );
    } else if (effect === 'shark_bite') {
      this.shakeIntensity = Math.max(this.shakeIntensity, 16);
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.16);
      this.screenFlashColor = '#bae6fd';
      sound.playSpecial();
      this.particles.push({
        x: loser.x,
        y: loser.y - 4,
        vx: 0,
        vy: 0,
        size: 124,
        color: '#0284c7',
        alpha: 0.9,
        life: 0.56,
        maxLife: 0.56,
        gravity: 0,
        shape: 'vortex',
        rotation: 0,
        vRot: 7.2,
      });
      this.particles.push({
        x: loser.x,
        y: loser.y - 2,
        vx: 0,
        vy: 0,
        size: 140,
        color: '#0ea5e9',
        alpha: 0.95,
        life: 0.5,
        maxLife: 0.5,
        gravity: 0,
        shape: 'groundring',
        rotation: 0,
        vRot: 0,
      });
      this.spawnBurst(loser.x, loser.y - 18, '#38bdf8', 18, 'droplet', 1.05);
      this.addCallout(
        loser.x,
        loser.y - 126,
        'TUBARÃO!',
        'Engolido Vivo!',
        '#38bdf8',
        1.06,
        false,
        1.18
      );
    }
  }

  private triggerFighterElimination(loser: FighterState, winner: FighterState): void {
    if (loser.isDead) return;
    const effect = winner.deathEffectId;

    loser.isDead = true;
    loser.dizzy = false;
    loser.deathEffectUsed = effect;
    loser.deathTimer = 0;
    loser.deathOffsetX = 0;
    loser.deathOffsetY = 0;
    loser.deathRot = 0;
    loser.deathScale = 1;
    loser.deathHidden = false;
    loser.skyGlintSpawned = false;
    loser.skyTrailAccum = 0;
    if (winner.side !== loser.side) {
      winner.killCount += 1;
    }

    const awayDir = loser.x >= winner.x ? 1 : -1;
    loser.deathVx = awayDir;

    this.hitstopTimer = Math.max(this.hitstopTimer, 0.068);
    this.slowMoTimer = Math.max(this.slowMoTimer, 0.34);
    this.deathCinemaTimer = 2.05;
    this.deathCinemaMax = 2.05;
    this.deathCinemaColor =
      effect === 'christmas_gift'
        ? '#facc15'
        : effect === 'money_burst'
        ? '#22c55e'
        : effect === 'snowman_turn'
        ? '#38bdf8'
        : effect === 'cherry_blossom'
        ? '#f472b6'
        : effect === 'trash_can'
        ? '#84cc16'
        : effect === 'shark_bite'
        ? '#0ea5e9'
        : '#94a3b8';
    this.deathCinemaWorldX = loser.x;
    this.deathCinemaWorldY = loser.y - 52;

    this.launchFinisherIntro(loser, effect);
  }

  private stepFighterDeathPhysics(loser: FighterState, dt: number): void {
    const prevFt = loser.deathTimer;
    loser.deathTimer += dt;
    const ft = loser.deathTimer;
    const effect = loser.deathEffectUsed ?? 'tombstone';

    if (effect === 'tombstone') {
      if (ft < 0.26) {
        // Finisher Beat 1: Expressive cartoon alarm jump -> trembling upward glance -> bracing crouch as granite monument plummets!
        const p = ft / 0.26;
        const alarmJump = p < 0.48 ? Math.sin((p / 0.48) * Math.PI) * 16 : 0;
        const brace = p > 0.62 ? Math.pow((p - 0.62) / 0.38, 2) : 0;
        loser.deathOffsetX = Math.sin(ft * 88) * (2.2 + p * 5.0);
        loser.deathOffsetY = -alarmJump + brace * 7.5;
        loser.deathRot = Math.sin(ft * 68) * (0.075 + p * 0.065);
        loser.deathScale =
          p < 0.44 ? 1 + Math.sin((p / 0.44) * Math.PI) * 0.09 : 1 - brace * 0.2;
        if (prevFt === 0) {
          this.particles.push({
            x: loser.x,
            y: loser.y - 405,
            vx: 0,
            vy: 1180,
            size: 66,
            color: '#94a3b8',
            alpha: 1,
            life: 0.26,
            maxLife: 0.26,
            gravity: 3000,
            shape: 'tombstone',
            rotation: (loser.deathVx || 1) * 0.085,
            vRot: -(loser.deathVx || 1) * 0.33,
          });
        }
        // Continuous vertical wind-rush air streaks trailing the falling granite slab
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.024) {
          loser.skyTrailAccum = 0;
          const slabY = loser.y - 405 + 1180 * ft + 0.5 * 3000 * ft * ft;
          for (let i = 0; i < 2; i++) {
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 82,
              y: slabY - 12 - Math.random() * 48,
              vx: (Math.random() - 0.5) * 18,
              vy: 440 + Math.random() * 290,
              size: 4.0 + Math.random() * 3.4,
              color: Math.random() > 0.42 ? '#f1f5f9' : '#bae6fd',
              alpha: 0.82,
              life: 0.17,
              maxLife: 0.17,
              gravity: 0,
              shape: 'spark',
              rotation: Math.PI / 2,
              vRot: 0,
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        // Finisher Beat 2: Seismic Granite SLAM! Triple shockwaves, horizontal rolling dust plumes, chiseled shards & luminous spirit!
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playTombstone();
        this.shakeIntensity = 28;
        this.screenFlashAlpha = 0.24;
        this.screenFlashColor = '#e2e8f0';
        const groundY = this.getTerrainY(loser.x);
        this.spawnComicBurst(loser.x, groundY - 40, '#cbd5e1', 94);
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 66,
          color: '#94a3b8',
          alpha: 1,
          life: 1.82,
          maxLife: 1.82,
          gravity: 0,
          shape: 'tombstone',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 146,
          color: '#cbd5e1',
          alpha: 0.96,
          life: 0.6,
          maxLife: 0.6,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 98,
          color: '#7dd3fc',
          alpha: 0.9,
          life: 0.48,
          maxLife: 0.48,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 34,
          vx: 0,
          vy: 0,
          size: 118,
          color: '#f8fafc',
          alpha: 0.84,
          life: 0.36,
          maxLife: 0.36,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        for (let side = -1; side <= 1; side += 2) {
          for (let i = 0; i < 7; i++) {
            const life = 0.58 + Math.random() * 0.36;
            this.particles.push({
              x: loser.x + side * (16 + i * 8),
              y: groundY - 6 - Math.random() * 10,
              vx: side * (118 + i * 32 + Math.random() * 44),
              vy: -(24 + Math.random() * 56),
              size: 12.5 + Math.random() * 11,
              color: i % 2 === 0 ? '#f1f5f9' : '#cbd5e1',
              alpha: 0.88,
              life,
              maxLife: life,
              gravity: -18,
              shape: 'puff',
              rotation: Math.random() * Math.PI * 2,
              vRot: side * (2.5 + Math.random() * 3.5),
            });
          }
        }
        for (let i = 0; i < 15; i++) {
          const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.65;
          const spd = 140 + Math.random() * 245;
          const life = 0.7 + Math.random() * 0.38;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 38,
            y: groundY - 10,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 48,
            size: 5.5 + Math.random() * 5.2,
            color: i % 3 === 0 ? '#cbd5e1' : '#64748b',
            alpha: 0.96,
            life,
            maxLife: life,
            gravity: 540,
            shape: i % 2 === 0 ? 'shard' : 'clod',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 16,
          });
        }
        this.particles.push({
          x: loser.x,
          y: groundY - 52,
          vx: (loser.deathVx || 1) * 14,
          vy: -88,
          size: 28,
          color: '#a5f3fc',
          alpha: 0.96,
          life: 1.54,
          maxLife: 1.54,
          gravity: -20,
          shape: 'ghost',
          rotation: 0,
          vRot: 0,
        });
        this.spawnBurst(loser.x, groundY - 56, '#e0f2fe', 16, 'glint', 1.06);
      } else {
        const groundY = this.getTerrainY(loser.x);
        if (prevFt < 0.44 && ft >= 0.44) {
          this.particles.push({
            x: loser.x - 20,
            y: groundY - 44,
            vx: -24,
            vy: -76,
            size: 19,
            color: '#c4b5fd',
            alpha: 0.9,
            life: 1.36,
            maxLife: 1.36,
            gravity: -16,
            shape: 'ghost',
            rotation: -0.06,
            vRot: 0.1,
          });
        }
        if (prevFt < 0.64 && ft >= 0.64) {
          this.particles.push({
            x: loser.x + 22,
            y: groundY - 40,
            vx: 26,
            vy: -70,
            size: 16,
            color: '#bae6fd',
            alpha: 0.86,
            life: 1.22,
            maxLife: 1.22,
            gravity: -14,
            shape: 'ghost',
            rotation: 0.06,
            vRot: -0.1,
          });
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.8 && loser.skyTrailAccum > 0.075) {
          loser.skyTrailAccum = 0;
          const isGlint = Math.random() > 0.35;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 80,
            y: groundY - 12 - Math.random() * 64,
            vx: (Math.random() - 0.5) * 24,
            vy: -32 - Math.random() * 44,
            size: isGlint ? 4.8 + Math.random() * 4.5 : 8.5 + Math.random() * 6,
            color: Math.random() > 0.42 ? '#bae6fd' : '#e2e8f0',
            alpha: isGlint ? 0.86 : 0.52,
            life: 0.64,
            maxLife: 0.64,
            gravity: -16,
            shape: isGlint ? 'glint' : 'puff',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 5,
          });
        }
      }
    } else if (effect === 'christmas_gift') {
      if (ft < 0.32) {
        const p = ft / 0.32;
        const ease = p * p * (3 - 2 * p);
        loser.deathScale = Math.max(0.06, 1 - Math.pow(ease, 1.15) * 0.92);
        loser.deathRot = ease * Math.PI * 4.5 * (loser.deathVx || 1);
        loser.deathOffsetY = -Math.sin(p * Math.PI) * 32;
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.024) {
          loser.skyTrailAccum = 0;
          const baseAngle = p * Math.PI * 8.0;
          const radius = 48 * (1 - p * 0.78);
          for (let h = 0; h < 2; h++) {
            const angle = baseAngle + h * Math.PI;
            this.particles.push({
              x: loser.x + Math.cos(angle) * radius,
              y: loser.y - 48 + Math.sin(angle) * (radius * 0.52) - p * 14,
              vx: -Math.sin(angle) * 82,
              vy: -34 + Math.cos(angle) * 26,
              size: 6.4 + Math.random() * 4.4,
              color: h === 0 ? '#facc15' : '#ef4444',
              alpha: 0.96,
              life: 0.38,
              maxLife: 0.38,
              gravity: 38,
              shape: h === 0 ? 'glint' : 'ribbon',
              rotation: angle,
              vRot: 8.5 * (h === 0 ? 1 : -1),
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        this.shakeIntensity = Math.max(this.shakeIntensity, 18);
        this.screenFlashAlpha = 0.21;
        this.screenFlashColor = '#fef9c3';
        const groundY = this.getTerrainY(loser.x);
        this.spawnComicBurst(loser.x, groundY - 42, '#facc15', 88);
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 62,
          color: '#dc2626',
          alpha: 1,
          life: 1.8,
          maxLife: 1.8,
          gravity: 0,
          shape: 'giftbox',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 118,
          color: '#facc15',
          alpha: 0.95,
          life: 0.52,
          maxLife: 0.52,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 78,
          color: '#ef4444',
          alpha: 0.88,
          life: 0.4,
          maxLife: 0.4,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        const festive = ['#dc2626', '#16a34a', '#facc15', '#ffffff'];
        for (let i = 0; i < 48; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 105 + Math.random() * 295;
          const life = 1.05 + Math.random() * 0.65;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 26,
            y: groundY - 44,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 170,
            size: 6 + Math.random() * 6,
            color: festive[i % festive.length],
            alpha: 0.98,
            life,
            maxLife: life,
            gravity: i % 3 === 0 ? 60 : 225,
            shape: i % 3 === 0 ? 'snowflake' : i % 2 === 0 ? 'ribbon' : 'glint',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
          });
        }
      } else {
        const groundY = this.getTerrainY(loser.x);
        if (prevFt < 0.7 && ft >= 0.7) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 9);
          this.particles.push({
            x: loser.x,
            y: groundY - 60,
            vx: 0,
            vy: 0,
            size: 98,
            color: '#fef08a',
            alpha: 0.94,
            life: 0.4,
            maxLife: 0.4,
            gravity: 0,
            shape: 'shockwave',
            rotation: 0,
            vRot: 0,
          });
          const popColors = ['#fde047', '#ffffff', '#ef4444', '#22c55e'];
          for (let i = 0; i < 28; i++) {
            const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.3;
            const spd = 130 + Math.random() * 205;
            const life = 0.78 + Math.random() * 0.48;
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 30,
              y: groundY - 62,
              vx: Math.cos(spread) * spd,
              vy: Math.sin(spread) * spd - 56,
              size: 5.8 + Math.random() * 5.2,
              color: popColors[i % popColors.length],
              alpha: 0.98,
              life,
              maxLife: life,
              gravity: i % 3 === 0 ? 58 : 200,
              shape: i % 4 === 0 ? 'ribbon' : i % 3 === 0 ? 'snowflake' : i % 2 === 0 ? 'star' : 'glint',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 12,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.85 && loser.skyTrailAccum > 0.075) {
          loser.skyTrailAccum = 0;
          const isSnow = Math.random() > 0.5;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 86,
            y: groundY - 22 - Math.random() * 72,
            vx: (Math.random() - 0.5) * 28,
            vy: isSnow ? 14 + Math.random() * 18 : -(26 + Math.random() * 38),
            size: isSnow ? 5.2 + Math.random() * 3.8 : 4.6 + Math.random() * 4.2,
            color: isSnow ? '#ffffff' : Math.random() > 0.4 ? '#fde047' : '#fca5a5',
            alpha: 0.88,
            life: 0.68,
            maxLife: 0.68,
            gravity: isSnow ? 12 : -14,
            shape: isSnow ? 'snowflake' : 'glint',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 6,
          });
        }
      }
    } else if (effect === 'money_burst') {
      // 1. VIROU DINHEIRO E MOEDAS! Dual golden helix -> Jackpot money-bag explosion -> Secondary coin geyser!
      if (ft < 0.3) {
        const p = ft / 0.3;
        const ease = p * p * (3 - 2 * p);
        loser.deathScale = Math.max(0.06, 1 - Math.pow(ease, 1.15) * 0.94);
        loser.deathRot = ease * Math.PI * 4.2 * (loser.deathVx || 1);
        loser.deathOffsetY = -Math.sin(p * Math.PI) * 32;
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.024) {
          loser.skyTrailAccum = 0;
          const baseAng = p * Math.PI * 8.5;
          const rad = 52 * (1 - p * 0.78);
          for (let h = 0; h < 2; h++) {
            const a = baseAng + h * Math.PI;
            this.particles.push({
              x: loser.x + Math.cos(a) * rad,
              y: loser.y - 46 + Math.sin(a) * rad * 0.5 - p * 14,
              vx: -Math.sin(a) * 86,
              vy: -36 + Math.cos(a) * 24,
              size: h === 0 ? 10 : 12,
              color: h === 0 ? '#facc15' : '#22c55e',
              alpha: 0.98,
              life: 0.44,
              maxLife: 0.44,
              gravity: h === 0 ? 220 : 60,
              shape: h === 0 ? 'gold_coin' : 'cash_bill',
              rotation: a,
              vRot: (h === 0 ? 1 : -1) * 9,
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playCoin();
        this.shakeIntensity = Math.max(this.shakeIntensity, 22);
        this.screenFlashAlpha = 0.24;
        this.screenFlashColor = '#fef9c3';
        const groundY = this.getTerrainY(loser.x);
        this.spawnComicBurst(loser.x, groundY - 46, '#facc15', 96);
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 66,
          color: '#22c55e',
          alpha: 1,
          life: 1.9,
          maxLife: 1.9,
          gravity: 0,
          shape: 'money_pile',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 138,
          color: '#facc15',
          alpha: 0.96,
          life: 0.54,
          maxLife: 0.54,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 88,
          color: '#22c55e',
          alpha: 0.9,
          life: 0.42,
          maxLife: 0.42,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 46,
          vx: 0,
          vy: 0,
          size: 124,
          color: '#fef08a',
          alpha: 0.9,
          life: 0.4,
          maxLife: 0.4,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        // Lush fountain of bouncing gold coins, gliding S-curved dollar bills & golden glints
        for (let i = 0; i < 48; i++) {
          const mode = i % 5;
          const isGlint = mode === 4;
          const isCoin = mode === 0 || mode === 2;
          const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.0;
          const spd = isGlint ? 90 + Math.random() * 190 : 125 + Math.random() * 290;
          const life = isGlint ? 0.7 + Math.random() * 0.4 : 1.2 + Math.random() * 0.7;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 32,
            y: groundY - 44,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - (isCoin ? 155 : 115),
            size: isGlint ? 6 + Math.random() * 5 : isCoin ? 11 + Math.random() * 4.5 : 13.5 + Math.random() * 5.5,
            color: isGlint ? '#fef9c3' : isCoin ? '#facc15' : '#22c55e',
            alpha: 1,
            life,
            maxLife: life,
            gravity: isGlint ? -18 : isCoin ? 500 : 105,
            shape: isGlint ? 'glint' : isCoin ? 'gold_coin' : 'cash_bill',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
          });
        }
      } else {
        const groundY = this.getTerrainY(loser.x);
        // Beat 3: Secondary JACKPOT POP from the top money-bag!
        if (prevFt < 0.68 && ft >= 0.68) {
          sound.playCoin();
          this.shakeIntensity = Math.max(this.shakeIntensity, 9);
          this.particles.push({
            x: loser.x,
            y: groundY - 62,
            vx: 0,
            vy: 0,
            size: 104,
            color: '#fef08a',
            alpha: 0.94,
            life: 0.4,
            maxLife: 0.4,
            gravity: 0,
            shape: 'shockwave',
            rotation: 0,
            vRot: 0,
          });
          for (let i = 0; i < 24; i++) {
            const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;
            const spd = 125 + Math.random() * 210;
            const isCoin = i % 3 !== 0;
            const isGlint = i % 6 === 5;
            const life = 0.85 + Math.random() * 0.5;
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 26,
              y: groundY - 64,
              vx: Math.cos(spread) * spd,
              vy: Math.sin(spread) * spd - 65,
              size: isGlint ? 6.5 + Math.random() * 4 : isCoin ? 10.5 + Math.random() * 4 : 13 + Math.random() * 4,
              color: isGlint ? '#ffffff' : isCoin ? '#facc15' : '#22c55e',
              alpha: 0.98,
              life,
              maxLife: life,
              gravity: isGlint ? -14 : isCoin ? 480 : 95,
              shape: isGlint ? 'glint' : isCoin ? 'gold_coin' : 'cash_bill',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 11,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.85 && loser.skyTrailAccum > 0.085) {
          loser.skyTrailAccum = 0;
          const roll = Math.random();
          const isGlint = roll < 0.34;
          const isCoin = roll >= 0.34 && roll < 0.66;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 96,
            y: groundY - 56 - Math.random() * 54,
            vx: (Math.random() - 0.5) * 42,
            vy: isGlint ? -(26 + Math.random() * 34) : isCoin ? -(82 + Math.random() * 55) : 14 + Math.random() * 22,
            size: isGlint ? 5.2 + Math.random() * 4 : isCoin ? 10 : 13,
            color: isGlint ? '#fef08a' : isCoin ? '#facc15' : '#22c55e',
            alpha: 0.95,
            life: 0.85,
            maxLife: 0.85,
            gravity: isGlint ? -16 : isCoin ? 380 : 52,
            shape: isGlint ? 'glint' : isCoin ? 'gold_coin' : 'cash_bill',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 8,
          });
        }
      }
    } else if (effect === 'snowman_turn') {
      // 2. VIROU BONECO DE NEVE! Tightening blizzard spiral -> 3-tier snowman pop -> Hat-tip frost shimmer!
      if (ft < 0.32) {
        const p = ft / 0.32;
        const ease = p * p * (3 - 2 * p);
        loser.deathOffsetX = Math.sin(ft * 92) * (2.6 + p * 4.5);
        loser.deathOffsetY = -Math.sin(p * Math.PI) * 18;
        loser.deathScale = Math.max(0.08, 1 - Math.pow(ease, 1.15) * 0.9);
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.024) {
          loser.skyTrailAccum = 0;
          const baseA = p * Math.PI * 8.5;
          const r = 52 * (1 - p * 0.76);
          for (let h = 0; h < 2; h++) {
            const a = baseA + h * Math.PI;
            this.particles.push({
              x: loser.x + Math.cos(a) * r,
              y: loser.y - 44 + Math.sin(a) * r * 0.55 - p * 12,
              vx: -Math.sin(a) * 76,
              vy: -34 + Math.cos(a) * 18,
              size: h === 0 ? 7 + Math.random() * 4.5 : 10 + Math.random() * 5,
              color: h === 0 ? '#ffffff' : '#bae6fd',
              alpha: 0.92,
              life: 0.44,
              maxLife: 0.44,
              gravity: h === 0 ? 22 : -12,
              shape: h === 0 ? 'snowflake' : 'puff',
              rotation: a,
              vRot: (h === 0 ? 1 : -1) * 6,
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playFreezeHit();
        this.shakeIntensity = Math.max(this.shakeIntensity, 18);
        this.screenFlashAlpha = 0.23;
        this.screenFlashColor = '#e0f2fe';
        const groundY = this.getTerrainY(loser.x);
        this.spawnComicBurst(loser.x, groundY - 48, '#bae6fd', 92);
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 60,
          color: '#ffffff',
          alpha: 1,
          life: 1.9,
          maxLife: 1.9,
          gravity: 0,
          shape: 'snowman_prop',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 134,
          color: '#7dd3fc',
          alpha: 0.94,
          life: 0.54,
          maxLife: 0.54,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 50,
          vx: 0,
          vy: 0,
          size: 118,
          color: '#e0f2fe',
          alpha: 0.88,
          life: 0.42,
          maxLife: 0.42,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        // Rolling snowdrift clouds on both sides of the base
        for (let side = -1; side <= 1; side += 2) {
          for (let i = 0; i < 5; i++) {
            const life = 0.55 + Math.random() * 0.34;
            this.particles.push({
              x: loser.x + side * (14 + i * 8),
              y: groundY - 8 - Math.random() * 8,
              vx: side * (90 + i * 28 + Math.random() * 32),
              vy: -(18 + Math.random() * 44),
              size: 11 + Math.random() * 9,
              color: i % 2 === 0 ? '#ffffff' : '#e0f2fe',
              alpha: 0.88,
              life,
              maxLife: life,
              gravity: -10,
              shape: 'puff',
              rotation: Math.random() * Math.PI * 2,
              vRot: side * 3,
            });
          }
        }
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 85 + Math.random() * 235;
          const life = 1.05 + Math.random() * 0.65;
          const shape = i % 5 === 0 ? 'glint' : i % 3 === 0 ? 'puff' : 'snowflake';
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 32,
            y: groundY - 48,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 118,
            size: shape === 'glint' ? 5.5 + Math.random() * 4.5 : 6.5 + Math.random() * 5.5,
            color: i % 3 === 0 ? '#bae6fd' : '#ffffff',
            alpha: 0.96,
            life,
            maxLife: life,
            gravity: shape === 'glint' ? -16 : shape === 'snowflake' ? 42 : 120,
            shape,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 8,
          });
        }
      } else {
        const groundY = this.getTerrainY(loser.x);
        // Beat 3: Sparkling frost shimmer as snowman tips its top hat!
        if (prevFt < 0.72 && ft >= 0.72) {
          this.particles.push({
            x: loser.x,
            y: groundY - 76,
            vx: 0,
            vy: 0,
            size: 92,
            color: '#bae6fd',
            alpha: 0.9,
            life: 0.42,
            maxLife: 0.42,
            gravity: 0,
            shape: 'shockwave',
            rotation: 0,
            vRot: 0,
          });
          for (let i = 0; i < 18; i++) {
            const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.65;
            const spd = 95 + Math.random() * 155;
            const isGlint = i % 2 === 0;
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 28,
              y: groundY - 78,
              vx: Math.cos(spread) * spd,
              vy: Math.sin(spread) * spd - 36,
              size: isGlint ? 5.5 + Math.random() * 4 : 6.5 + Math.random() * 4,
              color: isGlint ? '#e0f2fe' : '#ffffff',
              alpha: 0.95,
              life: 0.8 + Math.random() * 0.4,
              maxLife: 1.0,
              gravity: isGlint ? -18 : 26,
              shape: isGlint ? 'glint' : 'snowflake',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 7,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.88 && loser.skyTrailAccum > 0.065) {
          loser.skyTrailAccum = 0;
          const isGlint = Math.random() < 0.25;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 112,
            y: groundY - 96 - Math.random() * 48,
            vx: (Math.random() - 0.5) * 28,
            vy: isGlint ? -(18 + Math.random() * 24) : 22 + Math.random() * 26,
            size: isGlint ? 4.8 + Math.random() * 3.5 : 6 + Math.random() * 4.5,
            color: Math.random() > 0.35 ? '#ffffff' : '#bae6fd',
            alpha: 0.92,
            life: 0.92,
            maxLife: 0.92,
            gravity: isGlint ? -12 : 12,
            shape: isGlint ? 'glint' : 'snowflake',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 5,
          });
        }
      }
    } else if (effect === 'cherry_blossom') {
      // 3. VIROU FOLHAS DE CEREJEIRA! Ethereal levitation -> Luminous sakura whirlwind -> Second spring breeze gust!
      const breezeDir = loser.deathVx || 1;
      if (ft < 0.36) {
        const p = ft / 0.36;
        const ease = p * p * (3 - 2 * p);
        loser.deathOffsetY = -ease * 34;
        loser.deathScale = Math.max(0.04, 1 - Math.pow(ease, 1.1) * 0.96);
        loser.deathRot = ease * 1.55 * breezeDir;
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.02) {
          loser.skyTrailAccum = 0;
          const baseA = p * Math.PI * 9.5;
          const r = 44 * (1 - p * 0.42);
          for (let h = 0; h < 2; h++) {
            const a = baseA + h * Math.PI;
            this.particles.push({
              x: loser.x + Math.cos(a) * r,
              y: loser.y - 46 + Math.sin(a) * r * 0.62 - p * 22,
              vx: -Math.sin(a) * 95 + breezeDir * 42,
              vy: -46 - Math.random() * 36,
              size: h === 0 ? 8 + Math.random() * 5 : 5.5 + Math.random() * 3.5,
              color: h === 0 ? (Math.random() > 0.45 ? '#f9a8d4' : '#fbcfe8') : '#fde68a',
              alpha: 0.96,
              life: h === 0 ? 1.05 : 0.65,
              maxLife: h === 0 ? 1.05 : 0.65,
              gravity: h === 0 ? 18 : -16,
              shape: h === 0 ? 'petal' : 'glint',
              rotation: a,
              vRot: (Math.random() - 0.5) * 9,
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playSpecial();
        this.shakeIntensity = Math.max(this.shakeIntensity, 12);
        this.screenFlashAlpha = 0.22;
        this.screenFlashColor = '#fce7f3';
        const groundY = this.getTerrainY(loser.x);
        this.particles.push({
          x: loser.x,
          y: groundY - 52,
          vx: 0,
          vy: 0,
          size: 136,
          color: '#f9a8d4',
          alpha: 0.88,
          life: 0.62,
          maxLife: 0.62,
          gravity: 0,
          shape: 'vortex',
          rotation: 0,
          vRot: -6.2 * breezeDir,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 52,
          vx: 0,
          vy: 0,
          size: 156,
          color: '#f472b6',
          alpha: 0.92,
          life: 0.58,
          maxLife: 0.58,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 52,
          vx: 0,
          vy: 0,
          size: 102,
          color: '#fde68a',
          alpha: 0.88,
          life: 0.44,
          maxLife: 0.44,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 132,
          color: '#f9a8d4',
          alpha: 0.9,
          life: 0.58,
          maxLife: 0.58,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        const sakuraPalette = ['#fff1f2', '#fce7f3', '#fbcfe8', '#f9a8d4', '#f472b6', '#fda4af'];
        for (let i = 0; i < 72; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 65 + Math.random() * 255;
          const life = 1.3 + Math.random() * 0.72;
          const isGlint = i % 6 === 0;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 34,
            y: groundY - 54 + (Math.random() - 0.5) * 34,
            vx: Math.cos(a) * spd + breezeDir * 64,
            vy: Math.sin(a) * spd - 102,
            size: isGlint ? 5.5 + Math.random() * 4.5 : 7 + Math.random() * 6.5,
            color: isGlint ? '#fde68a' : sakuraPalette[i % sakuraPalette.length],
            alpha: 0.96,
            life,
            maxLife: life,
            gravity: isGlint ? -18 : 28,
            shape: isGlint ? 'glint' : 'petal',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
          });
        }
      } else {
        const groundY = this.getTerrainY(loser.x);
        // Beat 3: Second graceful spring breeze carrying a fresh ribbon of luminous sakura petals!
        if (prevFt < 0.7 && ft >= 0.7) {
          this.particles.push({
            x: loser.x + breezeDir * 16,
            y: groundY - 56,
            vx: 0,
            vy: 0,
            size: 112,
            color: '#fbcfe8',
            alpha: 0.85,
            life: 0.48,
            maxLife: 0.48,
            gravity: 0,
            shape: 'shockwave',
            rotation: 0,
            vRot: 0,
          });
          const sakuraPalette = ['#fff1f2', '#fbcfe8', '#f9a8d4', '#f472b6'];
          for (let i = 0; i < 28; i++) {
            const isGlint = i % 5 === 0;
            const life = 1.05 + Math.random() * 0.55;
            this.particles.push({
              x: loser.x - breezeDir * 52 + (Math.random() - 0.5) * 66,
              y: groundY - 30 - Math.random() * 72,
              vx: breezeDir * (125 + Math.random() * 140),
              vy: -54 - Math.random() * 74,
              size: isGlint ? 5.5 + Math.random() * 4 : 7 + Math.random() * 5.5,
              color: isGlint ? '#fef08a' : sakuraPalette[i % sakuraPalette.length],
              alpha: 0.96,
              life,
              maxLife: life,
              gravity: isGlint ? -14 : 22,
              shape: isGlint ? 'glint' : 'petal',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 9,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.88 && loser.skyTrailAccum > 0.042) {
          loser.skyTrailAccum = 0;
          const isGlint = Math.random() < 0.2;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 126,
            y: groundY - 22 - Math.random() * 92,
            vx: breezeDir * (48 + Math.random() * 78),
            vy: -26 - Math.random() * 34,
            size: isGlint ? 4.8 + Math.random() * 3.5 : 6.5 + Math.random() * 5.5,
            color: isGlint ? '#fef08a' : Math.random() > 0.4 ? '#f9a8d4' : '#fbcfe8',
            alpha: 0.94,
            life: 1.0,
            maxLife: 1.0,
            gravity: isGlint ? -12 : 20,
            shape: isGlint ? 'glint' : 'petal',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 8,
          });
        }
      }
    } else if (effect === 'trash_can') {
      // 4. VIROU LATA DE LIXO! Comic panic-spin plunge -> Metallic CLANG slam -> Rattling lid stink & dizzy-star pop!
      if (ft < 0.27) {
        const p = ft / 0.27;
        const hop = Math.sin(p * Math.PI) * 38;
        const plunge = p > 0.55 ? Math.pow((p - 0.55) / 0.45, 2) * 14 : 0;
        loser.deathOffsetY = -hop + plunge;
        loser.deathScale = Math.max(0.08, 1 - Math.pow(p, 1.35) * 0.92);
        loser.deathRot = p * Math.PI * 3.0 * (loser.deathVx || 1);
      } else if (!loser.skyGlintSpawned) {
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playTombstone();
        this.shakeIntensity = Math.max(this.shakeIntensity, 24);
        this.screenFlashAlpha = 0.18;
        this.screenFlashColor = '#d9f99d';
        const groundY = this.getTerrainY(loser.x);
        this.spawnComicBurst(loser.x, groundY - 42, '#a3e635', 92);
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 64,
          color: '#94a3b8',
          alpha: 1,
          life: 1.9,
          maxLife: 1.9,
          gravity: 0,
          shape: 'trash_can_prop',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 134,
          color: '#84cc16',
          alpha: 0.92,
          life: 0.48,
          maxLife: 0.48,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 36,
          vx: 0,
          vy: 0,
          size: 112,
          color: '#cbd5e1',
          alpha: 0.84,
          life: 0.36,
          maxLife: 0.36,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        // Rolling alley-dust plumes left & right on impact
        for (let side = -1; side <= 1; side += 2) {
          for (let i = 0; i < 5; i++) {
            const life = 0.56 + Math.random() * 0.32;
            this.particles.push({
              x: loser.x + side * (16 + i * 8),
              y: groundY - 6 - Math.random() * 8,
              vx: side * (102 + i * 26 + Math.random() * 34),
              vy: -(20 + Math.random() * 42),
              size: 11 + Math.random() * 9,
              color: i % 2 === 0 ? '#cbd5e1' : '#bef264',
              alpha: 0.84,
              life,
              maxLife: life,
              gravity: -16,
              shape: 'puff',
              rotation: Math.random() * Math.PI * 2,
              vRot: side * 3.5,
            });
          }
        }
        for (let i = 0; i < 24; i++) {
          const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.8;
          const spd = 115 + Math.random() * 215;
          const life = 0.74 + Math.random() * 0.42;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 30,
            y: groundY - 30,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 52,
            size: 7 + Math.random() * 6.5,
            color: i % 3 === 0 ? '#a3e635' : i % 2 === 0 ? '#cbd5e1' : '#94a3b8',
            alpha: 0.9,
            life,
            maxLife: life,
            gravity: i % 2 === 0 ? -24 : 420,
            shape: i % 2 === 0 ? 'puff' : 'clod',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 12,
          });
        }
      } else {
        const groundY = this.getTerrainY(loser.x);
        // Beat 3: Comic lid pops UP dramatically with stink puff & dizzy golden stars!
        if (prevFt < 0.68 && ft >= 0.68) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 9);
          this.particles.push({
            x: loser.x,
            y: groundY - 64,
            vx: 0,
            vy: 0,
            size: 94,
            color: '#a3e635',
            alpha: 0.88,
            life: 0.38,
            maxLife: 0.38,
            gravity: 0,
            shape: 'shockwave',
            rotation: 0,
            vRot: 0,
          });
          for (let i = 0; i < 16; i++) {
            const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.35;
            const spd = 110 + Math.random() * 170;
            const isStar = i % 3 === 0;
            const isPuff = i % 3 === 1;
            const life = 0.72 + Math.random() * 0.42;
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 28,
              y: groundY - 66,
              vx: Math.cos(spread) * spd,
              vy: Math.sin(spread) * spd - 48,
              size: isStar ? 7 + Math.random() * 4 : isPuff ? 11 + Math.random() * 6 : 6.5 + Math.random() * 4,
              color: isStar ? '#facc15' : isPuff ? '#a3e635' : '#94a3b8',
              alpha: isPuff ? 0.72 : 0.96,
              life,
              maxLife: life,
              gravity: isPuff ? -22 : isStar ? 140 : 380,
              shape: isStar ? 'star' : isPuff ? 'puff' : 'clod',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 12,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.84 && loser.skyTrailAccum > 0.1) {
          loser.skyTrailAccum = 0;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 46,
            y: groundY - 68,
            vx: (Math.random() - 0.5) * 24,
            vy: -42 - Math.random() * 36,
            size: 9 + Math.random() * 7,
            color: Math.random() > 0.4 ? '#a3e635' : '#65a30d',
            alpha: 0.55,
            life: 0.76,
            maxLife: 0.76,
            gravity: -18,
            shape: 'puff',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4,
          });
        }
      }
    } else if (effect === 'shark_bite') {
      // 5. ENGOLIDO POR TUBARÃO! Circling fin ambush -> Explosive Great White breach -> Snappy CHOMP -> Submerge bubbles!
      const groundY = this.getTerrainY(loser.x);
      if (prevFt === 0) {
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 78,
          color: '#0284c7',
          alpha: 1,
          life: 1.82,
          maxLife: 1.82,
          gravity: 0,
          shape: 'shark_jaw',
          rotation: 0,
          vRot: 0,
        });
      }
      if (ft < 0.62) {
        // Beat 1: Circling fin panic (0..0.28) -> Shark breaches and vaults fighter into wide-open jaws (0.28..0.62)!
        if (ft < 0.28) {
          const p = ft / 0.28;
          const alarmHop = Math.sin(p * Math.PI) * 18;
          loser.deathOffsetX = Math.sin(ft * 78) * (3 + p * 4);
          loser.deathOffsetY = -alarmHop;
          loser.deathRot = Math.sin(ft * 44) * 0.14;
          loser.deathScale = 1;
        } else {
          const p = (ft - 0.28) / 0.34;
          const easeOut = 1 - Math.pow(1 - p, 2.2);
          loser.deathOffsetX = Math.sin(ft * 64) * 5;
          loser.deathOffsetY = -easeOut * 78;
          loser.deathRot = Math.sin(ft * 30) * 0.32;
          loser.deathScale = 1 - Math.max(0, (p - 0.68) / 0.32) * 0.72;
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (loser.skyTrailAccum > 0.028) {
          loser.skyTrailAccum = 0;
          const breaching = ft >= 0.26;
          for (let s = 0; s < 2; s++) {
            const side = s === 0 ? -1 : 1;
            this.particles.push({
              x: loser.x + side * (22 + Math.random() * 32),
              y: groundY - 6,
              vx: side * (breaching ? 125 + Math.random() * 175 : 55 + Math.random() * 80),
              vy: -(breaching ? 210 + Math.random() * 210 : 85 + Math.random() * 110),
              size: breaching ? 6 + Math.random() * 5.5 : 4.5 + Math.random() * 4,
              color: Math.random() > 0.38 ? '#38bdf8' : '#e0f2fe',
              alpha: 0.94,
              life: 0.64,
              maxLife: 0.64,
              gravity: 540,
              shape: 'droplet',
              rotation: 0,
              vRot: 0,
            });
          }
        }
      } else if (!loser.skyGlintSpawned) {
        // Beat 2: MONSTROUS CHOMP & OCEAN CURTAIN ERUPTION!
        loser.skyGlintSpawned = true;
        loser.deathHidden = true;
        sound.playTombstone();
        this.shakeIntensity = 30;
        this.screenFlashAlpha = 0.25;
        this.screenFlashColor = '#e0f2fe';
        this.spawnComicBurst(loser.x, groundY - 76, '#38bdf8', 104);
        this.particles.push({
          x: loser.x,
          y: groundY - 76,
          vx: 0,
          vy: 0,
          size: 138,
          color: '#e0f2fe',
          alpha: 0.95,
          life: 0.38,
          maxLife: 0.38,
          gravity: 0,
          shape: 'shockwave',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 168,
          color: '#0ea5e9',
          alpha: 0.96,
          life: 0.58,
          maxLife: 0.58,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        this.particles.push({
          x: loser.x,
          y: groundY - 2,
          vx: 0,
          vy: 0,
          size: 114,
          color: '#e0f2fe',
          alpha: 0.94,
          life: 0.44,
          maxLife: 0.44,
          gravity: 0,
          shape: 'groundring',
          rotation: 0,
          vRot: 0,
        });
        for (let i = 0; i < 48; i++) {
          const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.0;
          const spd = 140 + Math.random() * 320;
          const life = 0.74 + Math.random() * 0.46;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 48,
            y: groundY - 34,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 95,
            size: 6 + Math.random() * 7.5,
            color: i % 4 === 0 ? '#ffffff' : i % 2 === 0 ? '#38bdf8' : '#0284c7',
            alpha: 0.96,
            life,
            maxLife: life,
            gravity: i % 4 === 0 ? 120 : 560,
            shape: i % 4 === 0 ? 'puff' : 'droplet',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 8,
          });
        }
      } else {
        // Beat 3: Heavy submerge splash & lingering rising sea-foam bubbles!
        if (prevFt < 1.1 && ft >= 1.1) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 10);
          this.particles.push({
            x: loser.x,
            y: groundY - 2,
            vx: 0,
            vy: 0,
            size: 144,
            color: '#38bdf8',
            alpha: 0.9,
            life: 0.54,
            maxLife: 0.54,
            gravity: 0,
            shape: 'groundring',
            rotation: 0,
            vRot: 0,
          });
          for (let i = 0; i < 18; i++) {
            const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.85;
            const spd = 85 + Math.random() * 195;
            this.particles.push({
              x: loser.x + (Math.random() - 0.5) * 56,
              y: groundY - 8,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd - 45,
              size: 5.5 + Math.random() * 5.5,
              color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
              alpha: 0.92,
              life: 0.65,
              maxLife: 0.65,
              gravity: 480,
              shape: 'droplet',
              rotation: 0,
              vRot: 0,
            });
          }
        }
        loser.skyTrailAccum = (loser.skyTrailAccum ?? 0) + dt;
        if (ft < 1.78 && loser.skyTrailAccum > 0.08) {
          loser.skyTrailAccum = 0;
          this.particles.push({
            x: loser.x + (Math.random() - 0.5) * 82,
            y: groundY - 6 - Math.random() * 20,
            vx: (Math.random() - 0.5) * 26,
            vy: -(40 + Math.random() * 55),
            size: 5 + Math.random() * 5,
            color: Math.random() > 0.45 ? '#e0f2fe' : '#7dd3fc',
            alpha: 0.72,
            life: 0.68,
            maxLife: 0.68,
            gravity: -24,
            shape: 'puff',
            rotation: 0,
            vRot: 0,
          });
        }
      }
    }
  }

  private startMatchEndDeathAnimation(
    loser: FighterState | undefined,
    winner: FighterState,
    fromAbyss = false
  ): void {
    if (!loser) {
      this.finishDuelMatch(winner.side);
      return;
    }
    this.phase = 'DEATH_ANIM';
    this.deathWinnerSide = winner.side;
    this.deathAnimTimer = fromAbyss ? 1.35 : 2.1;
    this.focusDeadSlotId = loser.slotId;

    // Anchor Final KillCam metadata & lethal impact timestamp
    this.killCamImpactTime = this.time;
    const matchedLethal =
      this.lastLethalShot && this.lastLethalShot.victimSlotId === loser.slotId
        ? this.lastLethalShot
        : null;
    const killerFighter =
      (matchedLethal
        ? this.fighters.find((f) => f.slotId === matchedLethal.killerSlotId)
        : null) ?? winner;
    const effectDef = DEATH_EFFECT_MAP[killerFighter.deathEffectId];
    this.killCamMeta = {
      killerLabel: killerFighter.label,
      killerCharacterId: killerFighter.characterId,
      killerWeaponKind: matchedLethal?.weaponKind ?? killerFighter.weaponKind,
      killerSide: killerFighter.side,
      victimLabel: loser.label,
      victimCharacterId: loser.characterId,
      victimSide: loser.side,
      wasHeadshot: Boolean(matchedLethal?.wasHeadshot),
      lethalDamage: matchedLethal?.lethalDamage ?? 40,
      distanceMeters:
        matchedLethal?.distanceMeters ??
        Math.max(5, Math.round(Math.abs(loser.x - killerFighter.x) / PIXELS_PER_METER)),
      deathEffectLabel: fromAbyss ? 'Queda no Abismo' : effectDef?.name ?? 'Nocaute Final',
    };

    // Keep winner in composed stance on match end (no arms-up victory jump celebration)
    this.fighters.forEach((f) => {
      if (f.side === winner.side && !f.isDead) {
        f.victoryJumpTimer = 0;
      }
    });

    if (!fromAbyss) {
      this.triggerFighterElimination(loser, winner);
    } else {
      loser.isDead = true;
      loser.deathHidden = true;
    }
    this.captureKillCamFrame();
    this.pushHud(true);
  }

  private updateProjectiles(dt: number): void {
    const windAccel = this.wind * 22;
    let anyActive = false;

    for (const p of this.projectiles) {
      if (!p.active) continue;
      anyActive = true;
      p.age += dt;
      p.prevX = p.x;
      p.prevY = p.y;
      p.prevAngle = p.angle;

      p.vx += windAccel * (1 - (p.windResistance ?? 0)) * dt;
      p.vy += GRAVITY * p.gravityScale * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.specialKind === 'freeze' && Math.random() < 0.42) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 14,
          y: p.y + (Math.random() - 0.5) * 14,
          vx: -p.vx * 0.05 + (Math.random() - 0.5) * 28,
          vy: -p.vy * 0.05 + (Math.random() - 0.5) * 28,
          size: 4 + Math.random() * 3.2,
          color: Math.random() < 0.5 ? '#e0f2fe' : '#38bdf8',
          alpha: 0.92,
          life: 0.36 + Math.random() * 0.16,
          maxLife: 0.52,
          gravity: 35,
          shape: 'snowflake',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
        });
      } else if (p.specialKind === 'paper_plane' && Math.random() < 0.36) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 8,
          y: p.y + (Math.random() - 0.5) * 8,
          vx: -p.vx * 0.06,
          vy: -p.vy * 0.06,
          size: 4 + Math.random() * 2.5,
          color: '#e0f2fe',
          alpha: 0.72,
          life: 0.28,
          maxLife: 0.28,
          gravity: -8,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4,
        });
      } else if (p.skin === 'diamond' && Math.random() < 0.9) {
        const dRoll = Math.random();
        const isShard = dRoll < 0.16;
        const isStar = !isShard && dRoll < 0.68;
        const life = isShard ? 0.34 + Math.random() * 0.18 : 0.42 + Math.random() * 0.26;
        const dCol =
          dRoll < 0.34
            ? '#ffffff'
            : dRoll < 0.68
            ? '#e0f2fe'
            : dRoll < 0.88
            ? '#7dd3fc'
            : '#38bdf8';
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 14,
          y: p.y + (Math.random() - 0.5) * 14,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 42,
          vy: -p.vy * 0.1 - 12 + (Math.random() - 0.5) * 34,
          size: isShard
            ? 3.2 + Math.random() * 2.4
            : isStar
            ? 4.0 + Math.random() * 3.8
            : 2.8 + Math.random() * 2.4,
          color: dCol,
          secondaryColor: isShard ? '#ffffff' : undefined,
          alpha: 0.98,
          life,
          maxLife: life,
          gravity: isShard ? 140 : isStar ? 14 : 36,
          shape: isShard ? 'shard' : isStar ? 'star' : 'glint',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
        });
      } else if (p.skin === 'gold' && Math.random() < 0.85) {
        const gRoll = Math.random();
        const isGlint = gRoll < 0.22;
        const isSpark = !isGlint && gRoll < 0.7;
        const life = 0.4 + Math.random() * 0.24;
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 13,
          y: p.y + (Math.random() - 0.5) * 13,
          vx: -p.vx * 0.1 + (Math.random() - 0.5) * 38,
          vy: -p.vy * 0.1 - 12 + (Math.random() - 0.5) * 30,
          size: isGlint
            ? 3.6 + Math.random() * 3.2
            : isSpark
            ? 3.6 + Math.random() * 3.4
            : 2.5 + Math.random() * 2.0,
          color: gRoll < 0.32 ? '#ffffff' : gRoll < 0.68 ? '#fef08a' : gRoll < 0.9 ? '#facc15' : '#f59e0b',
          alpha: 0.97,
          life,
          maxLife: life,
          gravity: isGlint ? 18 : isSpark ? 22 : 62,
          shape: isGlint ? 'glint' : isSpark ? 'star' : 'spark',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 12,
        });
      } else if (p.specialKind === 'normal' || !p.specialKind) {
        // Lightweight weapon-authentic flight accents (feathers for tribal spear, hearts/petals for flowers, fuse embers for dynamite)
        const qFlightChance =
          this.settings.graphicsQuality === 'low' ? 0.12 : this.settings.graphicsQuality === 'medium' ? 0.2 : 0.28;
        if (Math.random() < qFlightChance) {
          if (p.kind === 'tribal_spear' || p.kind === 'celestial_boomerang') {
            const fColors =
              p.kind === 'celestial_boomerang'
                ? ['#ffffff', '#bae6fd', '#fde047']
                : ['#dc2626', '#14b8a6', '#e7d3b0'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 8,
              y: p.y + (Math.random() - 0.5) * 8,
              vx: -p.vx * 0.08 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.08 + (Math.random() - 0.5) * 24,
              size: 6 + Math.random() * 3,
              color: fColors[Math.floor(Math.random() * fColors.length)]!,
              alpha: 0.92,
              life: 0.42,
              maxLife: 0.42,
              gravity: 55,
              shape: 'feather',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 7,
            });
          } else if (
            p.kind === 'passion_boomerang' ||
            p.kind === 'passion_arrow' ||
            p.kind === 'passion_shuriken'
          ) {
            const hColors = ['#f43f5e', '#ec4899', '#f9a8d4', '#fde047'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 24,
              size: 5.2 + Math.random() * 2.6,
              color: hColors[Math.floor(Math.random() * hColors.length)]!,
              alpha: 0.92,
              life: 0.42,
              maxLife: 0.42,
              gravity: 40,
              shape: 'heart',
              rotation: (Math.random() - 0.5) * 0.6,
              vRot: (Math.random() - 0.5) * 4,
            });
          } else if (
            p.kind === 'flower_bouquet' ||
            p.kind === 'lotus_flower' ||
            p.kind === 'war_fan' ||
            p.kind === 'japanese_doll'
          ) {
            const flColors =
              p.kind === 'lotus_flower'
                ? ['#ec4899', '#f472b6', '#fbcfe8', '#fdf2f8']
                : p.kind === 'flower_bouquet'
                  ? ['#e11d48', '#f43f5e', '#f9a8d4', '#facc15']
                  : ['#fbcfe8', '#f472b6', '#e11d48'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 26,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 26,
              size: (p.kind === 'lotus_flower' ? 5.6 : 5.0) + Math.random() * 2.6,
              color: flColors[Math.floor(Math.random() * flColors.length)]!,
              alpha: 0.92,
              life: 0.44,
              maxLife: 0.44,
              gravity: 48,
              shape: 'petal',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 8,
            });
          } else if (p.kind === 'gift_box' || p.kind === 'gift_sack') {
            const gColors = ['#fde047', '#facc15', '#ef4444', '#22c55e', '#fef08a'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 24,
              size: 5.4 + Math.random() * 2.6,
              color: gColors[Math.floor(Math.random() * gColors.length)]!,
              alpha: 0.94,
              life: 0.44,
              maxLife: 0.44,
              gravity: 36,
              shape: 'glint',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 7,
            });
          } else if (p.kind === 'corn_cob') {
            const cColors = ['#facc15', '#fde047', '#eab308', '#84cc16'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 8,
              y: p.y + (Math.random() - 0.5) * 8,
              vx: -p.vx * 0.06 + (Math.random() - 0.5) * 22,
              vy: -p.vy * 0.06 + (Math.random() - 0.5) * 22,
              size: 4.2 + Math.random() * 2.2,
              color: cColors[Math.floor(Math.random() * cColors.length)]!,
              alpha: 0.9,
              life: 0.36,
              maxLife: 0.36,
              gravity: 90,
              shape: Math.random() < 0.32 ? 'petal' : 'droplet',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 7,
            });
          } else if (p.kind === 'champagne_bottle') {
            const fizzColors = ['#fef9c3', '#fde047', '#ffffff', '#f59e0b'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 9,
              y: p.y + (Math.random() - 0.5) * 9,
              vx: -p.vx * 0.08 + (Math.random() - 0.5) * 28,
              vy: -p.vy * 0.08 + (Math.random() - 0.5) * 28 - 10,
              size: 4.6 + Math.random() * 2.4,
              color: fizzColors[Math.floor(Math.random() * fizzColors.length)]!,
              alpha: 0.92,
              life: 0.42,
              maxLife: 0.42,
              gravity: -18,
              shape: Math.random() < 0.45 ? 'glint' : 'droplet',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 6,
            });
          } else if (p.kind === 'royal_crown') {
            const crownColors = ['#facc15', '#fef08a', '#ef4444', '#10b981', '#38bdf8'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 9,
              y: p.y + (Math.random() - 0.5) * 9,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 24,
              size: 5.0 + Math.random() * 2.5,
              color: crownColors[Math.floor(Math.random() * crownColors.length)]!,
              alpha: 0.94,
              life: 0.42,
              maxLife: 0.42,
              gravity: 24,
              shape: 'glint',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 7,
            });
          } else if (p.kind === 'money_briefcase') {
            const cashColors = ['#22c55e', '#4ade80', '#86efac', '#facc15'];
            const isCoin = Math.random() < 0.35;
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 26,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 22,
              size: isCoin ? 4.8 + Math.random() * 2.0 : 5.8 + Math.random() * 2.6,
              color: isCoin ? '#facc15' : cashColors[Math.floor(Math.random() * 3)]!,
              alpha: 0.94,
              life: 0.48,
              maxLife: 0.48,
              gravity: isCoin ? 95 : 42,
              shape: isCoin ? 'glint' : 'petal',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 9,
            });
          } else if (p.kind === 'speaker_box') {
            const beatColors = ['#fde047', '#f59e0b', '#fb923c'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 9,
              y: p.y + (Math.random() - 0.5) * 9,
              vx: -p.vx * 0.08 + (Math.random() - 0.5) * 26,
              vy: -p.vy * 0.08 - 8 + (Math.random() - 0.5) * 22,
              size: 4.8 + Math.random() * 2.6,
              color: beatColors[Math.floor(Math.random() * beatColors.length)]!,
              alpha: 0.92,
              life: 0.38,
              maxLife: 0.38,
              gravity: -12,
              shape: Math.random() < 0.55 ? 'glint' : 'spark',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 6,
            });
          } else if (p.kind === 'lipstick') {
            const lipColors = ['#ef4444', '#f43f5e', '#fde047'];
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 8,
              y: p.y + (Math.random() - 0.5) * 8,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 22,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 22,
              size: 4.6 + Math.random() * 2.2,
              color: lipColors[Math.floor(Math.random() * lipColors.length)]!,
              alpha: 0.92,
              life: 0.36,
              maxLife: 0.36,
              gravity: 30,
              shape: 'glint',
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 6,
            });
          } else if (
            p.kind === 'dynamite' ||
            p.kind === 'explosive_barrel' ||
            p.kind === 'grenade' ||
            p.kind === 'gas_cylinder' ||
            p.kind === 'japanese_lantern'
          ) {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 8,
              y: p.y + (Math.random() - 0.5) * 8,
              vx: -p.vx * 0.08 + (Math.random() - 0.5) * 32,
              vy: -p.vy * 0.08 - 14 + (Math.random() - 0.5) * 24,
              size: 3 + Math.random() * 2.4,
              color: Math.random() < 0.5 ? '#fde047' : '#f97316',
              alpha: 0.94,
              life: 0.28,
              maxLife: 0.28,
              gravity: 70,
              shape: 'ember',
              rotation: 0,
              vRot: 0,
            });
          } else if (p.kind === 'toxic_potion') {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.07 - 8 + (Math.random() - 0.5) * 20,
              size: 4 + Math.random() * 2.6,
              color: Math.random() < 0.5 ? '#4ade80' : '#a3e635',
              alpha: 0.9,
              life: 0.34,
              maxLife: 0.34,
              gravity: 65,
              shape: 'droplet',
              rotation: 0,
              vRot: 0,
            });
          } else if (p.kind === 'cement_bag') {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.06 + (Math.random() - 0.5) * 20,
              vy: -p.vy * 0.06 - 10 + (Math.random() - 0.5) * 18,
              size: 5.5 + Math.random() * 3,
              color: '#d6d3d1',
              alpha: 0.72,
              life: 0.36,
              maxLife: 0.36,
              gravity: -20,
              shape: 'puff',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 3,
            });
          } else if (p.kind === 'snowball' || p.kind === 'fridge') {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.06 + (Math.random() - 0.5) * 22,
              vy: -p.vy * 0.06 + (Math.random() - 0.5) * 22,
              size: 4 + Math.random() * 2.5,
              color: p.kind === 'fridge' ? '#ccfbf1' : '#e0f2fe',
              alpha: 0.9,
              life: 0.36,
              maxLife: 0.36,
              gravity: 40,
              shape: 'snowflake',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 6,
            });
          } else if (
            p.kind === 'trident' ||
            p.kind === 'surfboard' ||
            p.kind === 'umbrella' ||
            p.kind === 'water_jug'
          ) {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 10,
              vx: -p.vx * 0.08 + (Math.random() - 0.5) * 24,
              vy: -p.vy * 0.08 + (Math.random() - 0.5) * 24,
              size: 4 + Math.random() * 2.2,
              color: p.kind === 'surfboard' ? '#22d3ee' : '#67e8f9',
              alpha: 0.9,
              life: 0.32,
              maxLife: 0.32,
              gravity: 160,
              shape: 'droplet',
              rotation: 0,
              vRot: 0,
            });
          } else if (
            p.kind === 'ninja_katana' ||
            p.kind === 'shadow_axe' ||
            p.kind === 'magic_lamp'
          ) {
            this.particles.push({
              x: p.x + (Math.random() - 0.5) * 8,
              y: p.y + (Math.random() - 0.5) * 8,
              vx: -p.vx * 0.07 + (Math.random() - 0.5) * 20,
              vy: -p.vy * 0.07 + (Math.random() - 0.5) * 20,
              size: 3.6 + Math.random() * 2.4,
              color:
                p.kind === 'shadow_axe'
                  ? Math.random() < 0.5
                    ? '#22d3ee'
                    : '#6366f1'
                  : p.kind === 'magic_lamp'
                  ? Math.random() < 0.5
                    ? '#c084fc'
                    : '#38bdf8'
                  : Math.random() < 0.5
                  ? '#fbbf24'
                  : '#94a3b8',
              alpha: 0.92,
              life: 0.28,
              maxLife: 0.28,
              gravity: p.kind === 'magic_lamp' ? -15 : 45,
              shape: p.kind === 'magic_lamp' ? 'glint' : 'spark',
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 8,
            });
          }
        }
      }

      if (p.alignToVelocity) {
        p.angle = Math.atan2(p.vy, p.vx);
      } else {
        p.angle += p.spinSpeed * dt;
      }

      const lastTrail = p.trail[p.trail.length - 1];
      const trailStep = p.skin === 'diamond' ? 4.0 : p.skin === 'gold' ? 4.4 : 6.5;
      const maxTrailLen = p.skin === 'diamond' ? 40 : p.skin === 'gold' ? 36 : 24;
      if (!lastTrail || Math.hypot(p.x - lastTrail.x, p.y - lastTrail.y) > trailStep) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > maxTrailLen) p.trail.shift();
      }

      if (p.x < -360 || p.x > this.worldWidth + 360 || p.y > this.baseGroundY + 520) {
        p.active = false;
        continue;
      }

      if (this.trainingTarget && this.trainingDummyMode === 'target' && p.specialKind !== 'paper_plane') {
        const hitTarget = this.checkTrainingTargetCollision(p);
        if (hitTarget) continue;
      }

      // Paper airplane flies cleanly over fighters so the player can teleport anywhere on the map!
      const livingEnemies = this.fighters.filter((f) => f.side !== p.owner && !f.isDead);
      if (p.specialKind !== 'paper_plane') {
        // Both freeze orbs and normal weapons can hit ANY living fighter (enemy, ally, or self after 0.16s).
        // Friendly hits deal non-lethal damage (can reach 0 HP without killing) and immediately unfreeze allies!
        const candidates = this.fighters.filter(
          (f) => !f.isDead && (f.slotId !== p.ownerSlotId || p.age > 0.16)
        );
        let hitSomeone = false;
        for (const target of candidates) {
          if (this.checkFighterCollision(p, target)) {
            hitSomeone = true;
            break;
          }
        }
        if (hitSomeone) continue;
      }

      const gy = this.getTerrainY(p.x);
      if (p.y + p.radius * 0.55 >= gy) {
        // Breached abyss pit: normal & freeze projectiles plunge straight into the void instead of detonating on thin air!
        if (p.specialKind !== 'paper_plane' && this.isAbyssAt(p.x)) {
          continue;
        }
        // Interpolate exact ground contact point along the substep
        const prevGy = this.getTerrainY(p.prevX);
        const prevClear = prevGy - (p.prevY + p.radius * 0.55);
        const currPen = p.y + p.radius * 0.55 - gy;
        const frac =
          prevClear >= 0 && prevClear + currPen > 1e-4
            ? Math.max(0, Math.min(1, prevClear / (prevClear + currPen)))
            : 1;
        p.x = p.prevX + (p.x - p.prevX) * frac;
        p.y = this.getTerrainY(p.x);
        p.active = false;
        this.onTerrainImpact(p, livingEnemies);
      }
    }

    const anyFallingIntoAbyss = this.fighters.some((f) => !f.isDead && f.fallingIntoAbyss);
    if (!anyActive && !this.pendingDoubleShot && !anyFallingIntoAbyss && this.phase === 'FLYING') {
      if (this.config.mode !== 'training') {
        const active = this.getActiveFighter();
        const enemies = this.fighters.filter((f) => f.side !== active.side);
        const stillAliveEnemies = enemies.filter((f) => this.isFighterAlive(f));

        if (enemies.length > 0 && stillAliveEnemies.length === 0) {
          const justKilled =
            enemies.find((f) => !f.isDead && f.hp <= 0) ?? enemies[enemies.length - 1];
          if (this.config.mode === 'duel_online' && this.canLocalReportTurn()) {
            this.reportOnlineTurnResolved(active.side, { side: active.side, slotId: active.slotId });
          }
          this.startMatchEndDeathAnimation(justKilled, active);
          return;
        }
      }

      this.phase = 'IMPACT_PAUSE';
      this.impactPauseTimer = this.hitOccurredThisTurn ? 1.0 : 0.72;
      this.pushHud(true);
    }
  }

  private canLocalReportTurn(): boolean {
    const active = this.getActiveFighter();
    if (active.slotId === this.localSlotId && !active.isBot) return true;
    return Boolean(active.isBot && this.shouldLocalRunBotAi());
  }

  private reportOnlineTurnResolved(
    matchWinner: 'left' | 'right' | null,
    nextTurnTarget: { side: 'left' | 'right'; slotId: string },
    turnStolen = false
  ): void {
    const left0 = this.fighters.find((f) => f.side === 'left');
    const right0 = this.fighters.find((f) => f.side === 'right');
    if (!left0 || !right0) return;

    const hpBySlot: Record<string, number> = {};
    const energyBySlot: Record<string, number> = {};
    const frozenBySlot: Record<string, number> = {};
    const shieldHpBySlot: Record<string, number> = {};
    const shieldTurnsBySlot: Record<string, number> = {};
    const shieldCooldownBySlot: Record<string, number> = {};
    const invisibleTurnsBySlot: Record<string, number> = {};
    const posXBySlot: Record<string, number> = {};
    const delayBySlot: Record<string, number> = {};
    const deadSlots: string[] = [];
    let dizzySlotId: string | null = null;
    for (const f of this.fighters) {
      hpBySlot[f.slotId] = f.hp;
      energyBySlot[f.slotId] = Math.round(f.energy);
      frozenBySlot[f.slotId] = f.frozenTurns;
      shieldHpBySlot[f.slotId] = Math.round(f.shieldHp);
      shieldTurnsBySlot[f.slotId] = f.shieldTurns;
      shieldCooldownBySlot[f.slotId] = f.shieldCooldownTurns;
      invisibleTurnsBySlot[f.slotId] = f.invisibleTurns;
      posXBySlot[f.slotId] = Math.round(f.x);
      delayBySlot[f.slotId] = Math.round(f.delay);
      if (f.isDead) deadSlots.push(f.slotId);
      if (f.dizzy) dizzySlotId = f.slotId;
    }

    const nextTurn =
      this.isFinishHim && !matchWinner ? this.activeTurn : nextTurnTarget.side;
    const nextSlotId =
      this.isFinishHim && !matchWinner ? this.activeSlotId : nextTurnTarget.slotId;

    this.config.onLocalTurnResolved?.({
      shotSeq: this.lastExecutedShotSeq,
      leftHp: left0.hp,
      rightHp: right0.hp,
      hpBySlot,
      energyBySlot,
      frozenBySlot,
      shieldHpBySlot,
      shieldTurnsBySlot,
      shieldCooldownBySlot,
      invisibleTurnsBySlot,
      posXBySlot,
      delayBySlot,
      turnStolen: turnStolen && !this.isFinishHim && !matchWinner,
      deadSlots,
      dizzySlotId,
      isFinishHim: this.isFinishHim && !matchWinner,
      nextTurn,
      nextSlotId,
      matchWinner,
      timedOut: this.turnWasSkipped,
    });
  }

  private checkTrainingTargetCollision(p: Projectile): boolean {
    const dummy = this.trainingTarget;
    if (!dummy) return false;

    const headSeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, dummy.x, dummy.y - 90);
    const bullSeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, dummy.x, dummy.y - 49);
    const bodySeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, dummy.x, dummy.y - 44);
    const inBody =
      Math.abs(bodySeg.x - dummy.x) < 22 + p.radius * 0.55 &&
      bodySeg.y > dummy.y - 76 &&
      bodySeg.y < dummy.y - 10;

    if (headSeg.dist <= 21 + p.radius * 0.6) {
      p.active = false;
      p.x = headSeg.x;
      p.y = headSeg.y;
      const dmg = Math.round(p.damage * (1.6 + (p.headshotMultBonus ?? 0)));
      this.registerTrainingHit(dummy, dmg, true, p.x, p.y, 'HEADSHOT!', p.vx, p.kind, p.skin);
      this.stickWeaponOnDummy(p);
      return true;
    }

    if (bullSeg.dist <= 13 + p.radius * 0.45) {
      p.active = false;
      p.x = bullSeg.x;
      p.y = bullSeg.y;
      const dmg = Math.round(p.damage * 1.25);
      this.registerTrainingHit(dummy, dmg, false, p.x, p.y, 'NO CENTRO!', p.vx, p.kind, p.skin);
      this.stickWeaponOnDummy(p);
      return true;
    }

    if (inBody) {
      p.active = false;
      p.x = bodySeg.x;
      p.y = bodySeg.y;
      const dmg = Math.round(p.damage);
      this.registerTrainingHit(dummy, dmg, false, p.x, p.y, 'POW!', p.vx, p.kind, p.skin);
      this.stickWeaponOnDummy(p);
      return true;
    }

    return false;
  }

  private registerTrainingHit(
    dummy: TrainingTargetState,
    dmg: number,
    isHeadshot: boolean,
    hitX: number,
    hitY: number,
    label: string,
    impactVx = 400,
    weaponKind?: WeaponKind,
    weaponSkin: WeaponSkinId = 'default'
  ): void {
    const firstHitThisTurn = !this.hitOccurredThisTurn;
    this.hitOccurredThisTurn = true;
    dummy.flinchTimer = 0.52;
    const hitDir = impactVx >= 0 ? 1 : -1;
    dummy.recoilVel += hitDir * (isHeadshot ? 4.8 : 3.2);
    dummy.squashX = 1.24;
    dummy.squashY = 0.8;
    dummy.squashVelX = -1.6;
    dummy.squashVelY = 1.6;
    dummy.lastDamage = dmg;
    this.longestHitMeters = Math.max(this.longestHitMeters, dummy.distanceMeters);

    if (firstHitThisTurn) {
      dummy.hits += 1;
      dummy.streak += 1;
      dummy.bestStreak = Math.max(dummy.bestStreak, dummy.streak);
    }
    if (weaponKind) {
      this.spawnWeaponImpactParticles(
        hitX,
        hitY,
        weaponKind,
        weaponSkin,
        -Math.PI * 0.5,
        isHeadshot ? 1.15 : 0.95,
        true
      );
    }
    if (isHeadshot) {
      dummy.headshots += 1;
      sound.playHeadshot(weaponKind);
      this.hitstopTimer = 0.065;
      this.shakeIntensity = 9;
      this.screenFlashAlpha = 0.1;
      this.screenFlashColor = '#fef08a';
      this.spawnComicBurst(hitX, hitY, '#facc15', 26, 0.7, 0.18);
      this.spawnSparks(hitX, hitY, '#ffffff', 5, undefined, 0.72);
      this.addCallout(
        dummy.x,
        dummy.y - 108,
        label,
        `-${dmg} · Seq ${dummy.streak}`,
        '#fef08a',
        0.84,
        false,
        1.0
      );
    } else {
      sound.playBodyHit(weaponKind);
      this.hitstopTimer = 0.035;
      this.shakeIntensity = 5;
      this.spawnComicBurst(hitX, hitY, '#fb923c', 20, 0.66, 0.16);
      this.spawnSparks(hitX, hitY, '#facc15', 4, undefined, 0.68);
      this.addCallout(
        dummy.x,
        dummy.y - 100,
        label,
        `-${dmg} · Seq ${dummy.streak}`,
        '#86efac',
        0.78,
        false,
        0.94
      );
    }
  }

  private stickWeaponOnDummy(_p: Projectile): void {
    // Projectiles disappear immediately upon impact (no stuck weapons)
  }

  private checkFighterCollision(p: Projectile, target: FighterState): boolean {
    const headX = target.x;
    const headY = target.y - 76;
    const headSeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, headX, headY);
    const bodySeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, target.x, target.y - 38);
    const legsSeg = closestPointOnSegment(p.prevX, p.prevY, p.x, p.y, target.x, target.y - 10);

    let zone: 'head' | 'body' | 'legs' | null = null;
    let hitX = p.x;
    let hitY = p.y;
    if (headSeg.dist <= 24 + p.radius * 0.65) {
      zone = 'head';
      hitX = headSeg.x;
      hitY = headSeg.y;
    } else if (
      Math.abs(bodySeg.x - target.x) <= 21 + p.radius * 0.55 &&
      bodySeg.y >= target.y - 54 &&
      bodySeg.y <= target.y - 20
    ) {
      zone = 'body';
      hitX = bodySeg.x;
      hitY = bodySeg.y;
    } else if (
      Math.abs(legsSeg.x - target.x) <= 18 + p.radius * 0.45 &&
      legsSeg.y > target.y - 20 &&
      legsSeg.y <= target.y
    ) {
      zone = 'legs';
      hitX = legsSeg.x;
      hitY = legsSeg.y;
    }

    if (!zone) return false;

    p.active = false;
    p.x = hitX;
    p.y = hitY;
    this.hitOccurredThisTurn = true;
    const shooter =
      this.fighters.find((f) => f.slotId === p.ownerSlotId) ??
      this.fighters.find((f) => f.side === p.owner);
    const distMeters = shooter
      ? Math.round(Math.abs(shooter.x - target.x) / PIXELS_PER_METER)
      : 30;
    if (p.ownerSlotId === this.localSlotId && target.slotId !== p.ownerSlotId) {
      this.longestHitMeters = Math.max(this.longestHitMeters, distMeters);
    }

    if (p.specialKind === 'freeze') {
      this.applyFreezeToFighter(target, shooter ?? null, hitX, hitY);
      return true;
    }

    const mult = zone === 'head' ? 1.6 + (p.headshotMultBonus ?? 0) : zone === 'body' ? 1.0 : 0.75;
    const targetDefenseStats = computeEffectiveCombatStats(
      target.characterAttributes,
      target.weaponSkin,
      getPetAttributes(target.petId),
      target.outfitId
    );
    const mitigatedDmg = p.damage * mult * (1 - targetDefenseStats.damageReductionFraction);
    const dmg = Math.max(8, Math.round(mitigatedDmg));

    this.applyDamageToFighter(
      target,
      shooter ?? null,
      dmg,
      zone === 'head',
      hitX,
      hitY,
      p.vx,
      p.kind,
      p.skin
    );

    return true;
  }

  private applyFreezeToFighter(
    target: FighterState,
    shooter: FighterState | null,
    hitX: number,
    hitY: number
  ): void {
    // Any hit (even freeze from enemy, ally, or self) immediately reveals an invisible fighter!
    if (target.invisibleTurns > 0) {
      this.revealInvisibleFighter(target);
    }

    // Active round shield absorbs freeze impact first!
    if (target.shieldTurns > 0 && target.shieldHp > 0) {
      const shieldCost = Math.max(18, Math.round(target.shieldMaxHp * 0.48));
      target.shieldHp = Math.max(0, target.shieldHp - shieldCost);
      target.hurtTimer = 0.35;
      this.spawnRing(target.x, target.y - 46, '#38bdf8', 78, 0.85, 0.3);
      this.spawnSparks(hitX, hitY, '#7dd3fc', 8);
      if (target.shieldHp > 0) {
        const pct = Math.max(1, Math.ceil((target.shieldHp / Math.max(1, target.shieldMaxHp)) * 100));
        sound.playShieldHit();
        this.addCallout(target.x, target.y - 114, `ESCUDO ${pct}%`, 'Gelo bloqueado', '#7dd3fc', 0.88, false, 0.9);
        return;
      }
      target.shieldTurns = 0;
      sound.playShieldBreak();
      this.spawnBurst(target.x, target.y - 46, '#38bdf8', 14, 'shard', 0.9);
      this.addCallout(target.x, target.y - 126, 'ESCUDO QUEBRADO!', undefined, '#7dd3fc', 0.86, false, 0.88);
    }

    const isFriendlyFire = shooter ? target.side === shooter.side : false;
    target.frozenTurns = 5;
    target.hurtTimer = 0.55;
    target.petReactTimer = 1.6;
    target.petReactType = 'owner_freeze';
    target.squashX = 1.2;
    target.squashY = 0.84;
    sound.playFreezeHit();
    this.hitstopTimer = 0.055;
    this.shakeIntensity = Math.max(this.shakeIntensity, 10);
    this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.14);
    this.screenFlashColor = '#bae6fd';

    // Light frost chip damage against enemies (never kills allies or self)
    if (!isFriendlyFire && target.hp > 10) {
      target.hp = Math.max(1, target.hp - 10);
    }

    this.particles.push({
      x: target.x,
      y: target.y - 50,
      vx: 0,
      vy: 0,
      size: 112,
      color: '#38bdf8',
      alpha: 0.94,
      life: 0.46,
      maxLife: 0.46,
      gravity: 0,
      shape: 'shockwave',
      rotation: 0,
      vRot: 0,
    });
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      this.particles.push({
        x: hitX,
        y: hitY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 65,
        size: 5.5 + Math.random() * 5,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#bae6fd' : '#38bdf8',
        alpha: 0.95,
        life: 0.6 + Math.random() * 0.35,
        maxLife: 0.95,
        gravity: 160,
        shape: i % 2 === 0 ? 'snowflake' : 'shard',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
    this.addCallout(
      target.x,
      target.y - 118,
      'CONGELADO!',
      isFriendlyFire ? 'Cuidado! 5 Turnos' : '5 Turnos',
      '#7dd3fc',
      1.05,
      false,
      1.08
    );
  }

  private handlePaperPlaneLanding(p: Projectile): void {
    const shooter =
      this.fighters.find((f) => f.slotId === p.ownerSlotId) ?? this.getActiveFighter();
    if (!shooter || shooter.isDead) return;

    const oldX = shooter.x;
    const oldY = shooter.y;
    const newX = Math.max(115, Math.min(this.worldWidth - 115, p.x));
    const newY = this.getTerrainY(newX);

    // Breezy takeoff puff at previous position
    this.spawnBurst(oldX, oldY - 40, '#e0f2fe', 14, 'puff', 0.95);
    this.particles.push({
      x: oldX,
      y: oldY - 40,
      vx: 0,
      vy: 0,
      size: 92,
      color: '#7dd3fc',
      alpha: 0.85,
      life: 0.38,
      maxLife: 0.38,
      gravity: 0,
      shape: 'shockwave',
      rotation: 0,
      vRot: 0,
    });

    // Move shooter smoothly to where the paper plane landed!
    shooter.x = newX;
    shooter.y = newY;
    shooter.terrainSlope = this.getTerrainSlope(newX);
    shooter.bodyVelY = -125;
    shooter.squashX = 1.24;
    shooter.squashY = 0.78;
    shooter.squashVelX = -1.6;
    shooter.squashVelY = 1.8;
    if (this.isAbyssAt(newX)) {
      this.triggerAbyssFall(shooter);
    }

    const livingEnemies = this.getLivingOpponents(shooter.side);
    const nearestEnemy = livingEnemies.reduce<FighterState | null>((best, curr) => {
      if (!best) return curr;
      return Math.abs(curr.x - shooter.x) < Math.abs(best.x - shooter.x) ? curr : best;
    }, null);
    if (nearestEnemy) {
      shooter.facing = nearestEnemy.x >= shooter.x ? 1 : -1;
    }

    sound.playPaperPlaneLand();
    this.shakeIntensity = Math.max(this.shakeIntensity, 6);
    this.particles.push({
      x: newX,
      y: newY - 2,
      vx: 0,
      vy: 0,
      size: 76,
      color: '#7dd3fc',
      alpha: 0.92,
      life: 0.44,
      maxLife: 0.44,
      gravity: 0,
      shape: 'groundring',
      rotation: shooter.terrainSlope,
      vRot: 0,
    });
    this.spawnBurst(newX, newY - 36, '#ffffff', 16, 'puff', 0.95);
    this.spawnBurst(newX, newY - 48, '#7dd3fc', 10, 'star', 0.88);
    this.addCallout(
      newX,
      newY - 110,
      'VOOU!',
      'Posição Tática',
      '#7dd3fc',
      0.92,
      false,
      1.0
    );
  }

  private applyDamageToFighter(
    target: FighterState,
    shooter: FighterState | null,
    dmg: number,
    isHeadshot: boolean,
    hitX: number,
    hitY: number,
    impactVx = 0,
    weaponKind?: WeaponKind,
    weaponSkin: WeaponSkinId = 'default'
  ): void {
    const wasDizzy = target.dizzy;

    // ANY damage (opponent, ally, or self-hit) immediately reveals an invisible fighter!
    if (target.invisibleTurns > 0) {
      this.revealInvisibleFighter(target);
    }

    // Active round Shield absorbs damage using its durability before HP is touched!
    let effectiveDmg = dmg;
    if (target.shieldTurns > 0 && target.shieldHp > 0 && effectiveDmg > 0) {
      const absorbed = Math.min(target.shieldHp, effectiveDmg);
      target.shieldHp = Math.max(0, target.shieldHp - absorbed);
      effectiveDmg -= absorbed;

      this.spawnRing(target.x, target.y - 46, '#38bdf8', 82, 0.86, 0.3);
      this.spawnSparks(hitX, hitY, '#bae6fd', 8);

      if (target.shieldHp > 0) {
        const pct = Math.max(1, Math.ceil((target.shieldHp / Math.max(1, target.shieldMaxHp)) * 100));
        sound.playShieldHit();
        target.hurtTimer = 0.28;
        target.squashX = 1.12;
        target.squashY = 0.9;
        this.shakeIntensity = Math.max(this.shakeIntensity, 4);
        this.addCallout(
          target.x,
          target.y - 114,
          `ESCUDO ${pct}%`,
          `-${absorbed} absorvido`,
          '#7dd3fc',
          0.9,
          false,
          0.92
        );
        return;
      }

      // Shield shattered! Overflow damage (if any) hits HP below.
      target.shieldTurns = 0;
      sound.playShieldBreak();
      this.spawnBurst(target.x, target.y - 46, '#38bdf8', 16, 'shard', 0.95);
      this.addCallout(
        target.x,
        target.y - 128,
        'ESCUDO QUEBRADO!',
        undefined,
        '#7dd3fc',
        0.9,
        false,
        0.95
      );
      if (effectiveDmg <= 0) {
        target.hurtTimer = 0.42;
        return;
      }
    }

    dmg = effectiveDmg;

    // Taking a normal hit shatters the ice block and thaws the fighter immediately!
    if (target.frozenTurns > 0) {
      target.frozenTurns = 0;
      sound.playIceShatter();
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 95 + Math.random() * 220;
        this.particles.push({
          x: target.x + (Math.random() - 0.5) * 24,
          y: target.y - 50 + (Math.random() - 0.5) * 32,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 80,
          size: 5 + Math.random() * 5,
          color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
          alpha: 0.95,
          life: 0.58,
          maxLife: 0.58,
          gravity: 420,
          shape: 'shard',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
        });
      }
      this.addCallout(
        target.x,
        target.y - 134,
        'DESCONGELADO!',
        undefined,
        '#bae6fd',
        0.9,
        false,
        0.96
      );
    }
    target.hp = Math.max(0, target.hp - dmg);
    target.hurtTimer = 0.62;
    // Direct weapon hits also blast a weapon-themed DDTank crater right beneath the hit fighter!
    if (weaponKind && this.config.mode !== 'training') {
      this.carveTerrainCrater(target.x, weaponKind, 'normal', 0.8, weaponSkin, undefined, true);
    }
    const impactWeapon = weaponKind ?? shooter?.weaponKind;
    const hitDir = impactVx !== 0 ? Math.sign(impactVx) : -target.facing;
    if (impactWeapon) {
      this.spawnWeaponImpactParticles(
        hitX,
        hitY,
        impactWeapon,
        weaponSkin,
        -Math.PI * 0.5 + hitDir * 0.35,
        isHeadshot ? 1.18 : 0.96,
        true
      );
    }
    target.petReactTimer = isHeadshot ? 1.65 : 1.3;
    target.petReactType = isHeadshot ? 'owner_headshot' : 'owner_hit';
    if (shooter && shooter.side !== target.side && (isHeadshot || dmg >= 36)) {
      shooter.petReactTimer = 1.35;
      shooter.petReactType = 'owner_victory';
    }
    target.squashX = isHeadshot ? 1.32 : 1.24;
    target.squashY = isHeadshot ? 0.72 : 0.78;
    target.squashVelX = -2.2;
    target.squashVelY = 2.4;

    // Directional physical recoil spring + head snap-back + foot scuff dust
    target.bodyVelX += hitDir * (isHeadshot ? 210 : 145);
    target.bodyVelY = Math.min(target.bodyVelY, isHeadshot ? -115 : -65);
    target.torsoTiltVel += hitDir * target.facing * (isHeadshot ? 5.2 : 3.4);
    target.headTiltVel += hitDir * target.facing * (isHeadshot ? 8.5 : 4.2);
    target.hairSwingVel += hitDir * target.facing * 22;

    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: target.x + (Math.random() - 0.5) * 14,
        y: target.y - 2,
        vx: hitDir * (38 + Math.random() * 62),
        vy: -(18 + Math.random() * 32),
        size: 5 + Math.random() * 4.5,
        color: '#e2e8f0',
        alpha: 0.62,
        life: 0.36,
        maxLife: 0.36,
        gravity: -10,
        shape: 'puff',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 4,
      });
    }
    // Expressive cartoon sweat droplets bursting from hit recoil
    const dropCount = isHeadshot ? 4 : 2;
    for (let i = 0; i < dropCount; i++) {
      const ang = -Math.PI * 0.72 + (Math.random() - 0.5) * 1.1;
      const spd = 95 + Math.random() * 85;
      this.particles.push({
        x: target.x + (Math.random() - 0.5) * 18,
        y: target.y - (isHeadshot ? 78 : 54),
        vx: Math.cos(ang) * spd + hitDir * 44,
        vy: Math.sin(ang) * spd - 28,
        size: 3.4 + Math.random() * 1.6,
        color: '#bae6fd',
        alpha: 0.9,
        life: 0.42 + Math.random() * 0.16,
        maxLife: 0.58,
        gravity: 440,
        shape: 'droplet',
        rotation: ang,
        vRot: 0,
      });
    }

    const isSelfHit = Boolean(shooter && shooter.slotId === target.slotId);
    const isFriendlyHit = Boolean(shooter && shooter.side === target.side);
    const wasSelfHitSurviving = Boolean(target.selfHitSurviving);

    if (shooter && !isFriendlyHit) {
      shooter.hitCount += 1;
      if (isHeadshot) shooter.headshotCount += 1;
      if (target.hp <= 0 || wasDizzy || wasSelfHitSurviving) {
        this.lastLethalShot = {
          killerSlotId: shooter.slotId,
          victimSlotId: target.slotId,
          wasHeadshot: isHeadshot,
          lethalDamage: dmg,
          distanceMeters: Math.max(
            4,
            Math.round(Math.abs(target.x - shooter.x) / PIXELS_PER_METER)
          ),
          weaponKind: shooter.weaponKind,
        };
      }
    }

    const resolvedWeapon = weaponKind ?? shooter?.weaponKind;

    // Friendly fire (self OR ally) deals real damage (can drain HP down to 0 / sem vida) & thaws frozen allies,
    // but NEVER kills the ally or shooter!
    if (isFriendlyHit) {
      if (target.hp <= 0) {
        target.hp = 0;
        target.dizzy = false;
        target.selfHitSurviving = true;
      }
      if (isHeadshot) sound.playHeadshot(resolvedWeapon);
      else sound.playBodyHit(resolvedWeapon);
      this.hitstopTimer = 0.045;
      this.shakeIntensity = Math.max(this.shakeIntensity, isHeadshot ? 9 : 6);
      this.spawnComicBurst(hitX, hitY, '#fb923c', isHeadshot ? 24 : 18, 0.68, 0.16);
      this.spawnSparks(hitX, hitY, '#fde047', 4, undefined, 0.68);
      this.addCallout(
        target.x,
        target.y - 104,
        target.hp <= 0 ? 'SEM VIDA!' : isSelfHit ? 'AUTO-DANO' : 'FOGO AMIGO',
        `-${dmg}`,
        '#fdba74',
        0.88,
        false,
        0.96
      );
      return;
    }

    target.selfHitSurviving = false;

    // Training Mode stationary BOT: track accuracy stats and immediately showcase full cinematic death effect when HP hits 0!
    if (this.config.mode === 'training' && target.slotId === 'right_0') {
      if (this.trainingTarget) {
        this.trainingTarget.hits += 1;
        this.trainingTarget.streak += 1;
        this.trainingTarget.bestStreak = Math.max(
          this.trainingTarget.bestStreak,
          this.trainingTarget.streak
        );
        this.trainingTarget.lastDamage = dmg;
        if (isHeadshot) {
          this.trainingTarget.headshots += 1;
        }
      }
      if (target.hp <= 0) {
        if (isHeadshot) sound.playHeadshot(resolvedWeapon);
        else sound.playBodyHit(resolvedWeapon);
        this.spawnSparks(hitX, hitY, isHeadshot ? '#fef08a' : '#ffffff', 6, undefined, 0.72);
        this.focusDeadSlotId = target.slotId;
        this.trainingDeathCamTimer = 2.05;
        this.trainingBotRespawnTimer = 2.25;
        this.triggerFighterElimination(target, shooter ?? this.fighters[0]);
        this.pushHud(true);
        return;
      }
    }

    const otherAliveTeammates = this.fighters.filter(
      (f) => f.side === target.side && f.slotId !== target.slotId && this.isFighterAlive(f)
    );
    const isMidMatchElimination = target.hp <= 0 && otherAliveTeammates.length > 0;
    const willDieImmediately =
      isMidMatchElimination ||
      wasDizzy ||
      wasSelfHitSurviving ||
      (target.hp <= 0 && (isHeadshot || dmg >= 48));

    if (willDieImmediately) {
      if (isHeadshot) sound.playHeadshot(resolvedWeapon);
      else sound.playBodyHit(resolvedWeapon);
      this.hitstopTimer = 0.045;
      this.shakeIntensity = 7;
      this.spawnSparks(hitX, hitY, isHeadshot ? '#fef08a' : '#ffffff', 5, undefined, 0.65);

      if (isMidMatchElimination && shooter) {
        this.triggerFighterElimination(target, shooter);
      }
    } else if (isHeadshot) {
      sound.playHeadshot(resolvedWeapon);
      this.hitstopTimer = 0.075;
      this.shakeIntensity = 11;
      this.screenFlashAlpha = 0.11;
      this.screenFlashColor = '#fef08a';
      this.spawnComicBurst(hitX, hitY, '#facc15', 26, 0.7, 0.17);
      this.spawnSparks(hitX, hitY, '#ffffff', 5, undefined, 0.72);
      this.addCallout(
        target.x,
        target.y - 106,
        'HEADSHOT',
        `-${dmg}`,
        '#fef08a',
        0.86,
        false,
        1.02
      );
      if (this.config.onlineBotRoomCode) {
        if (target.isBot && target.hp > 0) {
          target.emoteText = 'Boa!';
          target.emoteTimer = 1.9;
        } else if (shooter && shooter.isBot) {
          shooter.emoteText = 'Na mosca!';
          shooter.emoteTimer = 1.9;
        }
      }
    } else {
      sound.playBodyHit(resolvedWeapon);
      this.hitstopTimer = 0.04;
      this.shakeIntensity = 6;
      this.spawnComicBurst(hitX, hitY, '#fb923c', 20, 0.66, 0.16);
      this.spawnSparks(hitX, hitY, '#facc15', 4, undefined, 0.68);
      const comicWord = dmg >= 42 ? 'CRÍTICO' : '';
      this.addCallout(
        target.x,
        target.y - 100,
        comicWord ? `${comicWord} -${dmg}` : `-${dmg}`,
        undefined,
        '#fde68a',
        0.78,
        false,
        0.92
      );
    }

    if (wasDizzy || wasSelfHitSurviving) {
      target.dizzy = false;
      this.isFinishHim = false;
    } else if (target.hp <= 0 && otherAliveTeammates.length === 0) {
      if (isHeadshot || dmg >= 48) {
        target.dizzy = false;
        this.isFinishHim = false;
      } else {
        target.dizzy = true;
        this.isFinishHim = true;
      }
    }
  }

  private onTerrainImpact(p: Projectile, enemies: FighterState[]): void {
    if (p.specialKind === 'paper_plane') {
      this.handlePaperPlaneLanding(p);
      return;
    }

    if (p.specialKind === 'freeze') {
      // Freeze cube carves a frosty icy crater on impact!
      this.carveTerrainCrater(p.x, p.kind, 'freeze', 1.0, p.skin);
      const groundY = this.getTerrainY(p.x);
      sound.playFreezeHit();
      this.shakeIntensity = Math.max(this.shakeIntensity, 8);
      for (let i = 0; i < 18; i++) {
        const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
        const spd = 80 + Math.random() * 210;
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 18,
          y: groundY - 4,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 5.5 + Math.random() * 5,
          color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
          alpha: 0.95,
          life: 0.65,
          maxLife: 0.65,
          gravity: 220,
          shape: i % 2 === 0 ? 'snowflake' : 'shard',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
        });
      }
      // Freeze splash hits ANY living fighter within 96px — enemies, allies, or even yourself!
      const shooter = this.fighters.find((f) => f.slotId === p.ownerSlotId) ?? null;
      for (const f of this.fighters) {
        if (f.isDead) continue;
        if (f.slotId === p.ownerSlotId && p.age <= 0.16) continue;
        if (Math.hypot(f.x - p.x, f.y - 24 - groundY) <= 98) {
          this.hitOccurredThisTurn = true;
          this.applyFreezeToFighter(f, shooter, p.x, groundY - 20);
        }
      }
      return;
    }

    sound.playGroundHit(p.kind);
    const weapon = WEAPON_MAP[p.kind];
    const theme = ARENA_MAP[this.config.arenaId];
    const speed = Math.hypot(p.vx, p.vy);
    const speedNorm = Math.max(0.55, Math.min(1.35, speed / 720));
    const weightScale = (0.78 + weapon.weight * 0.24) * speedNorm;

    // Excavate real destructible DDTank terrain crater sized & themed by the weapon!
    const preSlope = this.getTerrainSlope(p.x);
    const carved = this.carveTerrainCrater(
      p.x,
      p.kind,
      'normal',
      Math.max(0.86, Math.min(1.2, 0.86 + speedNorm * 0.22)),
      p.skin,
      -Math.PI / 2 + preSlope,
      false
    );
    const slope = this.getTerrainSlope(p.x);
    const spec = getWeaponCraterSpec(p.kind, 'normal');

    this.shakeIntensity = Math.max(
      this.shakeIntensity,
      4.8 + carved.depth * 0.16 + (spec.effectStyle === 'explosive' ? 3.2 : 0)
    );
    if (
      spec.effectStyle === 'explosive' ||
      spec.effectStyle === 'mythic_dark' ||
      spec.effectStyle === 'mythic_sea' ||
      spec.effectStyle === 'golden' ||
      carved.depth >= 34
    ) {
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, spec.effectStyle === 'explosive' ? 0.085 : 0.055);
      this.screenFlashColor =
        p.skin === 'diamond' ? '#bae6fd' : p.skin === 'gold' ? '#fef08a' : spec.edgeHighlight;
    }

    // Surface normal pointing upward out of the slope
    const groundY = this.getTerrainY(p.x);
    const normalAngle = -Math.PI / 2 + slope;
    const tangentX = Math.cos(slope);
    const tangentY = Math.sin(slope);

    // Directional arena-matched turf / sand / snow / concrete clods ejected along surface normal
    const clodCount = Math.round(7 + weightScale * 4);
    const clodColorPrimary =
      this.config.arenaId === 'pico_nevado'
        ? '#f8fafc'
        : this.config.arenaId === 'arena_urbana'
        ? '#64748b'
        : this.config.arenaId === 'deserto_dourado'
        ? '#e8b96a'
        : theme.dirtColor;
    const clodColorSecondary =
      this.config.arenaId === 'pico_nevado'
        ? '#bae6fd'
        : this.config.arenaId === 'arena_urbana'
        ? '#334155'
        : this.config.arenaId === 'deserto_dourado'
        ? '#c69043'
        : theme.dirtDark;

    const incomingBias = Math.sign(p.vx || 1) * 0.24;
    for (let i = 0; i < clodCount; i++) {
      const spread = (Math.random() - 0.5) * 1.42 + incomingBias;
      const a = normalAngle + spread;
      const spd = (105 + Math.random() * 225) * weightScale;
      const life = 0.46 + Math.random() * 0.36;
      this.particles.push({
        x: p.x + (Math.random() - 0.5) * 10,
        y: groundY - 2,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: (3.6 + Math.random() * 4.4) * Math.min(1.2, weightScale),
        color: i % 3 === 0 ? clodColorSecondary : clodColorPrimary,
        alpha: 0.94,
        life,
        maxLife: life,
        gravity: 640,
        shape: 'clod',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
      });
    }

    // Arena-specific secondary material accent (grass blades, snow mist, sand spray, rooftop sparks)
    if (this.config.arenaId === 'vale_verde') {
      for (let i = 0; i < 6; i++) {
        const a = normalAngle + (Math.random() - 0.5) * 1.5;
        const spd = (95 + Math.random() * 170) * weightScale;
        const life = 0.52 + Math.random() * 0.34;
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 12,
          y: groundY - 2,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 6 + Math.random() * 4.5,
          color: i % 2 === 0 ? '#71d63e' : '#3fb926',
          alpha: 0.92,
          life,
          maxLife: life,
          gravity: 460,
          shape: 'blade',
          rotation: a,
          vRot: (Math.random() - 0.5) * 16,
        });
      }
    } else if (this.config.arenaId === 'arena_urbana') {
      this.spawnSparks(p.x, groundY - 2, '#fef08a', 6, normalAngle, 0.72);
    }

    // Two low-skimming lateral dust plumes + soft central settle mist
    const dustColor =
      this.config.arenaId === 'pico_nevado'
        ? '#f0f9ff'
        : this.config.arenaId === 'deserto_dourado'
        ? '#fef3c7'
        : this.config.arenaId === 'arena_urbana'
        ? '#cbd5e1'
        : '#f1f5f9';

    for (let side = -1; side <= 1; side += 2) {
      for (let j = 0; j < 2; j++) {
        const push = (52 + j * 38 + Math.random() * 28) * weightScale;
        const life = 0.42 + Math.random() * 0.24;
        this.particles.push({
          x: p.x + side * (5 + j * 4),
          y: groundY - 3,
          vx: tangentX * side * push,
          vy: tangentY * side * push - (18 + Math.random() * 24),
          size: (7.5 + Math.random() * 5.5) * Math.min(1.25, weightScale),
          color: dustColor,
          alpha: 0.54,
          life,
          maxLife: life,
          gravity: -16,
          shape: 'puff',
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3,
        });
      }
    }

    // Projectiles vanish immediately upon ground impact (no stuck weapons left in terrain)

    let nearestEnemy: FighterState | null = null;
    let nearestDist = Infinity;
    for (const e of enemies) {
      const d = Math.abs(e.x - p.x);
      if (d < nearestDist) {
        nearestDist = d;
        nearestEnemy = e;
      }
    }

    const shooter = this.fighters.find((f) => f.slotId === p.ownerSlotId);
    // Point-blank ground detonation right at a teammate's or shooter's feet applies non-lethal friendly splash (and thaws frozen allies)!
    if (shooter && p.age > 0.12) {
      const splashRadius = Math.max(36, carved.radius * 0.72);
      for (const friendly of this.fighters) {
        if (friendly.side !== shooter.side || friendly.isDead || friendly.fallingIntoAbyss) continue;
        if (Math.hypot(friendly.x - p.x, friendly.y - 22 - groundY) <= splashRadius) {
          const friendlyStats = computeEffectiveCombatStats(
            friendly.characterAttributes,
            friendly.weaponSkin,
            getPetAttributes(friendly.petId),
            friendly.outfitId
          );
          const splashDmg = Math.max(
            8,
            Math.round(p.damage * 0.85 * (1 - friendlyStats.damageReductionFraction))
          );
          this.hitOccurredThisTurn = true;
          this.applyDamageToFighter(
            friendly,
            shooter,
            splashDmg,
            false,
            p.x,
            groundY - 24,
            p.vx,
            p.kind,
            p.skin
          );
        }
      }
    }
    if (shooter?.isBot && nearestEnemy) {
      const signedErr = (nearestEnemy.x - p.x) * (shooter.facing === 1 ? -1 : 1);
      this.aiLastErrorBySlot[shooter.slotId] = signedErr;
    }

    if (!this.hitOccurredThisTurn && nearestEnemy && nearestDist < 115) {
      nearestEnemy.hurtTimer = 0.26;
      nearestEnemy.emoteText = '!';
      nearestEnemy.emoteTimer = 1.05;
      // Subtle startled hop & lean away from the near-miss impact
      const awayDir = nearestEnemy.x >= p.x ? 1 : -1;
      nearestEnemy.bodyVelY = -135;
      nearestEnemy.bodyVelX += awayDir * 68;
      nearestEnemy.squashVelX = -0.9;
      nearestEnemy.squashVelY = 1.1;
      nearestEnemy.hairSwingVel += awayDir * nearestEnemy.facing * 12;
      this.addCallout(p.x, groundY - 30, 'Quase!', undefined, '#e2e8f0', 0.72, false, 0.82);
    } else if (!this.hitOccurredThisTurn && this.trainingTarget) {
      const dist = Math.abs(p.x - this.trainingTarget.x);
      if (dist < 120) {
        this.addCallout(p.x, groundY - 30, 'Por pouco!', undefined, '#e2e8f0', 0.7, false, 0.82);
      }
    }
  }

  private advanceAfterImpact(): void {
    if (this.config.mode === 'training' && this.trainingTarget) {
      this.trainingTarget.shots += 1;
      if (!this.hitOccurredThisTurn) {
        this.trainingTarget.streak = 0;
      }
      this.phase = 'AIMING';
      this.pushHud(true);
      return;
    }

    const active = this.getActiveFighter();
    const enemies = this.fighters.filter((f) => f.side !== active.side);
    const livingEnemies = enemies.filter(
      (f) => !f.isDead && (f.hp > 0 || Boolean(f.selfHitSurviving))
    );
    const dizzyEnemy = enemies.find((f) => !f.isDead && f.dizzy && f.hp <= 0);
    const nextTarget = this.advanceDelayAndPickNext(active);

    if (this.config.mode === 'duel_online') {
      if (enemies.length > 0 && livingEnemies.length === 0 && !dizzyEnemy) {
        const lastLoser = enemies.find((f) => !f.isDead) ?? enemies[enemies.length - 1];
        if (this.canLocalReportTurn()) {
          this.reportOnlineTurnResolved(active.side, { side: active.side, slotId: active.slotId }, false);
        }
        this.startMatchEndDeathAnimation(lastLoser, active);
        return;
      }

      if (!this.awaitingTurnSync) {
        this.awaitingTurnSync = true;
        if (this.canLocalReportTurn()) {
          this.reportOnlineTurnResolved(null, nextTarget, nextTarget.turnStolen);
        }
      }
      return;
    }

    // Offline / solo bot-fill modes
    if (enemies.length > 0 && livingEnemies.length === 0) {
      if (dizzyEnemy && this.isFinishHim) {
        this.enterTurnPhase(false);
        this.pushHud(true);
        return;
      }
      const lastLoser = enemies.find((f) => !f.isDead) ?? enemies[enemies.length - 1];
      this.startMatchEndDeathAnimation(lastLoser, active);
      return;
    }

    this.activeTurn = nextTarget.side;
    this.activeSlotId = nextTarget.slotId;
    this.rollWind();
    this.enterTurnPhase(false, undefined, nextTarget.turnStolen);
    this.pushHud(true);
  }

  private finishDuelMatch(winner: 'left' | 'right'): void {
    this.phase = 'MATCH_END';
    const localFighter =
      this.fighters.find((f) => f.slotId === this.localSlotId) ??
      this.fighters.find((f) => f.side === this.localSide) ??
      this.fighters[0]!;
    const remoteEnemy =
      this.fighters.find((f) => f.side !== this.localSide) ?? this.fighters[this.fighters.length - 1]!;
    const leftLeader = this.fighters.find((f) => f.side === 'left') ?? this.fighters[0]!;
    const rightLeader =
      this.fighters.find((f) => f.side === 'right') ?? this.fighters[this.fighters.length - 1]!;

    const isPlayerWin =
      this.config.mode === 'duel_local' || winner === this.localSide;

    if (isPlayerWin) sound.playVictory();
    else sound.playDefeat();

    const teamBonus = this.teamSize === 2 ? 20 : 0;
    const diffBonus =
      this.config.mode === 'duel_online' || this.config.onlineBotRoomCode
        ? 55 + teamBonus
        : this.config.difficulty === 'hard'
        ? 50
        : this.config.difficulty === 'medium'
        ? 30
        : 15;
    const baseCoins = isPlayerWin ? 60 + diffBonus : 25;
    const headshotCoins = localFighter.headshotCount * 20;
    const coinsEarned = baseCoins + headshotCoins;
    const teamXpBonus = this.teamSize === 2 ? 6 : 0;
    const headshotXp = Math.min(12, localFighter.headshotCount * 4);
    const xpEarned = (isPlayerWin ? 24 + teamXpBonus : 10) + headshotXp;

    const winnerFighter = winner === 'left' ? leftLeader : rightLeader;
    const enemyTeam = this.fighters.filter((f) => f.side !== this.localSide);
    const avgEnemyElo =
      enemyTeam.length > 0
        ? Math.round(enemyTeam.reduce((s, f) => s + f.rankPoints, 0) / enemyTeam.length)
        : remoteEnemy.rankPoints;

    const opponentDisplayNick =
      this.teamSize > 1
        ? `Time ${remoteEnemy.label} (${this.teamSize}x${this.teamSize})`
        : remoteEnemy.label;

    const localKills =
      localFighter.killCount > 0
        ? localFighter.killCount
        : isPlayerWin && this.teamSize === 1
        ? 1
        : 0;
    const localDeaths = localFighter.isDead || (!isPlayerWin && this.config.mode !== 'duel_local') ? 1 : 0;
    // Moeda W não é concedida por partida; apenas ao finalizar a temporada ranqueada de 20 dias
    const wDiamondsEarned = 0;

    const participantsSummary: MatchParticipantSummary[] = this.fighters.map((f) => ({
      slotId: f.slotId,
      side: f.side,
      label: f.label,
      level: f.level,
      rankPoints: f.rankPoints,
      vipLevel: f.vipLevel,
      selectedTitle: f.selectedTitle,
      characterId: f.characterId,
      weaponKind: f.weaponKind,
      weaponSkin: f.weaponSkin,
      outfitId: f.outfitId,
      outfitColor: f.outfitColor,
      wingsId: f.wingsId,
      hairId: f.hairId,
      hairColor: f.hairColor,
      eyesId: f.eyesId,
      mouthId: f.mouthId,
      earringId: f.earringId,
      hatId: f.hatId,
      petId: f.petId,
      petPendant: f.petPendant,
      petPendantLetter: f.petPendantLetter,
      isDead: f.isDead || f.side !== winner,
      isLocal: f.slotId === this.localSlotId,
      kills: f.killCount,
      headshots: f.headshotCount,
      hits: f.hitCount,
    }));

    this.pushHud(true);

    this.config.onMatchEnd({
      mode: this.config.mode,
      teamSize: this.teamSize,
      arenaId: this.config.arenaId,
      isRanked: Boolean(this.config.isRanked),
      winner,
      localSide: this.localSide,
      roomCode: this.config.onlineSeed?.roomCode ?? this.config.onlineBotRoomCode ?? undefined,
      winnerLabel:
        this.teamSize > 1
          ? winner === this.localSide
            ? 'Seu Time'
            : `Time ${remoteEnemy.label}`
          : winnerFighter.label,
      opponentNick: opponentDisplayNick,
      opponentLevel: remoteEnemy.level,
      opponentRankPoints: avgEnemyElo,
      coinsEarned,
      wDiamondsEarned,
      localWeaponUsed: localFighter.weaponKind,
      xpEarned,
      kills: localKills,
      deaths: localDeaths,
      headshots: localFighter.headshotCount,
      hits: localFighter.hitCount,
      totalShots: Math.max(1, this.localShots),
      longestHitMeters: this.longestHitMeters,
      bestStreak: 0,
      leftCharacterId: leftLeader.characterId,
      rightCharacterId: rightLeader.characterId,
      leftWeaponKind: leftLeader.weaponKind,
      rightWeaponKind: rightLeader.weaponKind,
      leftWeaponSkin: leftLeader.weaponSkin,
      rightWeaponSkin: rightLeader.weaponSkin,
      leftOutfitId: leftLeader.outfitId,
      rightOutfitId: rightLeader.outfitId,
      leftOutfitColor: leftLeader.outfitColor,
      rightOutfitColor: rightLeader.outfitColor,
      leftWingsId: leftLeader.wingsId,
      rightWingsId: rightLeader.wingsId,
      leftHairId: leftLeader.hairId,
      rightHairId: rightLeader.hairId,
      leftHairColor: leftLeader.hairColor,
      rightHairColor: rightLeader.hairColor,
      leftEyesId: leftLeader.eyesId,
      rightEyesId: rightLeader.eyesId,
      leftMouthId: leftLeader.mouthId,
      rightMouthId: rightLeader.mouthId,
      leftEarringId: leftLeader.earringId,
      rightEarringId: rightLeader.earringId,
      leftHatId: leftLeader.hatId,
      rightHatId: rightLeader.hatId,
      participants: participantsSummary,
      hasKillCam: this.hasKillCamClip(),
    });
  }

  private finishTrainingSession(): void {
    this.phase = 'MATCH_END';
    const d = this.trainingTarget!;
    const left = this.fighters[0];
    if (d.hits > 0) sound.playVictory();
    else sound.playClick();

    const coinsEarned = Math.min(60, d.hits * 4 + d.headshots * 6);
    const xpEarned = Math.min(20, d.hits * 2 + d.headshots * 2);
    this.pushHud(true);

    this.config.onMatchEnd({
      mode: 'training',
      teamSize: 1,
      arenaId: this.config.arenaId,
      winner: 'training_complete',
      winnerLabel: 'Treino Concluído',
      opponentNick: 'Alvo de Treino',
      opponentLevel: 1,
      coinsEarned,
      wDiamondsEarned: 0,
      localWeaponUsed: left.weaponKind,
      xpEarned,
      kills: 0,
      deaths: 0,
      headshots: d.headshots,
      hits: d.hits,
      totalShots: Math.max(1, d.shots),
      longestHitMeters: this.longestHitMeters,
      bestStreak: d.bestStreak,
      leftCharacterId: left.characterId,
      rightCharacterId: left.characterId,
      leftWeaponKind: left.weaponKind,
      rightWeaponKind: left.weaponKind,
      leftWeaponSkin: left.weaponSkin,
      rightWeaponSkin: left.weaponSkin,
      leftOutfitId: left.outfitId,
      rightOutfitId: left.outfitId,
      leftOutfitColor: left.outfitColor,
      rightOutfitColor: left.outfitColor,
      leftWingsId: left.wingsId,
      rightWingsId: left.wingsId,
      leftHairId: left.hairId,
      rightHairId: left.hairId,
      leftHairColor: left.hairColor,
      rightHairColor: left.hairColor,
      leftEyesId: left.eyesId,
      rightEyesId: left.eyesId,
      leftMouthId: left.mouthId,
      rightMouthId: left.mouthId,
      leftEarringId: left.earringId,
      rightEarringId: left.earringId,
      leftHatId: left.hatId,
      rightHatId: left.hatId,
      participants: [
        {
          slotId: left.slotId,
          side: 'left',
          label: left.label,
          level: left.level,
          rankPoints: left.rankPoints,
          vipLevel: left.vipLevel,
          selectedTitle: left.selectedTitle,
          characterId: left.characterId,
          weaponKind: left.weaponKind,
          weaponSkin: left.weaponSkin,
          outfitId: left.outfitId,
          outfitColor: left.outfitColor,
          wingsId: left.wingsId,
          hairId: left.hairId,
          hairColor: left.hairColor,
          eyesId: left.eyesId,
          mouthId: left.mouthId,
          earringId: left.earringId,
          hatId: left.hatId,
          petId: left.petId,
          petPendant: left.petPendant,
          petPendantLetter: left.petPendantLetter,
          isDead: false,
          isLocal: true,
          kills: 0,
          headshots: d.headshots,
          hits: d.hits,
        },
      ],
      hasKillCam: false,
    });
  }

  private updateCamera(dt: number): void {
    const active = this.getActiveFighter();
    const isMobileLandscape = this.viewWidth > this.viewHeight && this.viewHeight <= 560;
    const isMobilePortrait = this.viewWidth < 640 && this.viewHeight >= this.viewWidth;
    const isCompact = isMobileLandscape || isMobilePortrait;

    // Responsive base zoom tuned for PC Desktop (16:9 / 16:10 / ultrawide) and Mobile Horizontal (16:9 / 19.5:9 / 20:9)
    const baseZoom = isMobileLandscape
      ? Math.max(0.56, Math.min(0.88, Math.min(this.viewWidth / 1060, this.viewHeight / 455)))
      : isMobilePortrait
      ? Math.max(0.58, Math.min(0.82, Math.min((this.viewWidth / 1080) * 1.28, (this.viewHeight / 640) * 1.05)))
      : Math.max(0.76, Math.min(1.16, Math.min(this.viewWidth / 1240, this.viewHeight / 630) * 1.04));

    // Scenic map horizontal limits: never zoom out or pan past the styled left/right arena borders
    const mapLeftEdge = -160;
    const mapRightEdge = this.worldWidth + 160;
    const totalScenicSpan = mapRightEdge - mapLeftEdge;
    const minAllowedZoom = Math.max(0.28, this.viewWidth / (totalScenicSpan + 240));

    let stiffness = 42;
    let damping = 13;

    const fallingFighter = this.fighters.find((f) => !f.isDead && f.fallingIntoAbyss);

    if (fallingFighter) {
      this.targetCamX = fallingFighter.x;
      this.targetCamY = Math.min(
        this.baseGroundY + 95,
        fallingFighter.y - (isMobileLandscape ? 32 : 48)
      );
      this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * 1.04);
      stiffness = 54;
      damping = 14.5;
    } else if (this.phase === 'DEATH_ANIM' || this.trainingDeathCamTimer > 0) {
      const loser =
        (this.focusDeadSlotId
          ? this.fighters.find((f) => f.slotId === this.focusDeadSlotId)
          : null) ?? this.fighters.find((f) => f.isDead);
      if (loser) {
        this.targetCamX = loser.x + loser.deathOffsetX * 0.45;
        this.targetCamY = Math.min(
          this.baseGroundY + (loser.deathHidden ? 40 : -(isMobileLandscape ? 54 : 80)),
          loser.y - (isMobileLandscape ? 44 : 58) + loser.deathOffsetY * 0.3
        );
        this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * 1.13);
      }
      stiffness = 54;
      damping = 14.2;
    } else if (this.phase === 'FLYING') {
      const lead = this.projectiles.find((p) => p.active);
      if (lead) {
        this.targetCamX = lead.x + lead.vx * 0.16;
        this.targetCamY = Math.min(
          this.baseGroundY - (isMobileLandscape ? 46 : 66),
          lead.y + (isMobileLandscape ? 24 : 36)
        );
        const altitude = Math.max(0, this.baseGroundY - lead.y);
        const altitudeFactor = Math.min(isMobileLandscape ? 0.28 : 0.25, altitude / 1450);
        this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * (1 - altitudeFactor));
      }
      stiffness = 62;
      damping = 15.8;
    } else if (this.phase === 'IMPACT_PAUSE') {
      this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * 1.02);
      stiffness = 34;
      damping = 12;
    } else {
      const aimPeek =
        this.dragActive && this.currentAim ? (this.currentAim.powerPct / 100) * 58 : 0;

      if (this.zoomMode === 'overview') {
        // Auto-frame all visible living fighters (never leak hidden invisible opponents!)
        const points: Array<{ x: number; y: number }> = this.fighters
          .filter((f) => !f.isDead && !this.isFighterHiddenFromViewer(f))
          .map((f) => ({ x: f.x, y: f.y }));
        if (this.trainingTarget) {
          points.push({ x: this.trainingTarget.x, y: this.trainingTarget.y });
        }
        const anchorFighter = this.isFighterHiddenFromViewer(active)
          ? this.fighters.find((f) => !f.isDead && f.side === this.getViewerSide()) ?? active
          : active;
        const minX = points.reduce((m, p) => Math.min(m, p.x), anchorFighter.x);
        const maxX = points.reduce((m, p) => Math.max(m, p.x), anchorFighter.x);
        const avgY =
          points.reduce((sum, p) => sum + p.y, 0) / Math.max(1, points.length);
        const spanX = Math.max(760, maxX - minX + (isCompact ? 290 : 400));
        const fitZoomW = (this.viewWidth * 0.9) / spanX;
        const fitZoomH = isMobileLandscape ? (this.viewHeight * 0.9) / 470 : baseZoom * 0.88;
        const fitZoom = Math.max(
          minAllowedZoom,
          Math.min(baseZoom * 0.88, fitZoomW, fitZoomH)
        );
        this.targetCamX = (minX + maxX) * 0.5;
        this.targetCamY = avgY - (isMobileLandscape ? 84 : isMobilePortrait ? 132 : 112);
        this.targetCamZoom = fitZoom;
        stiffness = 38;
        damping = 12.6;
      } else if (this.isFighterHiddenFromViewer(active)) {
        // Never pan camera directly onto an invisible enemy's secret spot!
        const friendlyAnchor =
          this.fighters.find((f) => !f.isDead && f.side === this.getViewerSide()) ?? active;
        const lookAhead = friendlyAnchor.facing * (isMobileLandscape ? 210 : 240);
        this.targetCamX = friendlyAnchor.x + lookAhead;
        this.targetCamY = friendlyAnchor.y - (isMobileLandscape ? 72 : 92);
        this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * 0.86);
        stiffness = 28;
        damping = 11.5;
      } else if (this.zoomMode === 'medium') {
        const lookAhead =
          active.facing * ((isMobileLandscape ? 290 : isMobilePortrait ? 250 : 350) + aimPeek * 1.15);
        this.targetCamX = active.x + lookAhead;
        this.targetCamY =
          active.y - (isMobileLandscape ? 78 : isMobilePortrait ? 114 : 98) - aimPeek * 0.22;
        this.targetCamZoom = Math.max(minAllowedZoom, baseZoom * (isMobileLandscape ? 0.72 : 0.68));
        stiffness = 40;
        damping = 12.8;
      } else {
        const lookAhead =
          active.facing * ((isMobileLandscape ? 195 : isMobilePortrait ? 145 : 215) + aimPeek);
        this.targetCamX = active.x + lookAhead;
        this.targetCamY =
          active.y - (isMobileLandscape ? 68 : isMobilePortrait ? 100 : 86) - aimPeek * 0.18;
        this.targetCamZoom = Math.max(
          minAllowedZoom,
          (this.teamSize > 1 ? baseZoom * 0.94 : baseZoom) * (1 - aimPeek * 0.0007)
        );
      }
    }

    // Clamp targetCamX inside scenic left/right map bounds so edges never cut off on Desktop or Mobile Horizontal!
    const safeTargetZoom = Math.max(minAllowedZoom, Math.min(1.35, this.targetCamZoom));
    this.targetCamZoom = safeTargetZoom;
    const halfVisTarget = this.viewWidth / (2 * safeTargetZoom);
    if (halfVisTarget * 2 >= totalScenicSpan) {
      this.targetCamX = this.worldWidth * 0.5;
    } else {
      const minCamX = mapLeftEdge + halfVisTarget;
      const maxCamX = mapRightEdge - halfVisTarget;
      this.targetCamX = Math.max(minCamX, Math.min(maxCamX, this.targetCamX));
    }

    // Critically damped 2nd-order spring camera for silky acceleration & settle
    const [ncx, ncvx] = stepSpring(this.camX, this.camVx, this.targetCamX, stiffness, damping, dt);
    const [ncy, ncvy] = stepSpring(this.camY, this.camVy, this.targetCamY, stiffness, damping, dt);
    const [ncz, ncvz] = stepSpring(this.camZoom, this.camZoomV, this.targetCamZoom, 28, 10.6, dt);
    this.camZoom = Math.max(minAllowedZoom, Math.min(1.35, ncz));
    this.camZoomV = ncvz;
    const halfVisActual = this.viewWidth / (2 * this.camZoom);
    if (halfVisActual * 2 >= totalScenicSpan) {
      this.camX = this.worldWidth * 0.5;
      this.camVx = 0;
    } else {
      const minCamX = mapLeftEdge + halfVisActual;
      const maxCamX = mapRightEdge - halfVisActual;
      this.camX = Math.max(minCamX, Math.min(maxCamX, ncx));
      this.camVx = ncx !== this.camX ? 0 : ncvx;
    }
    this.camY = ncy;
    this.camVy = ncvy;
  }

  private spawnComicBurst(
    x: number,
    y: number,
    color: string,
    size: number,
    alpha = 0.96,
    duration = 0.3
  ): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      color,
      alpha,
      life: duration,
      maxLife: duration,
      gravity: 0,
      shape: 'comicburst',
      rotation: Math.random() * Math.PI * 2,
      vRot: 1.2,
    });
  }

  private spawnSparks(
    x: number,
    y: number,
    color: string,
    count: number,
    biasAngle?: number,
    sizeScale = 1
  ): void {
    for (let i = 0; i < count; i++) {
      const a =
        biasAngle !== undefined
          ? biasAngle + (Math.random() - 0.5) * 1.4
          : (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = (200 + Math.random() * 290) * (0.75 + sizeScale * 0.25);
      const life = (0.22 + Math.random() * 0.2) * (0.7 + sizeScale * 0.3);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: (8 + Math.random() * 6) * sizeScale,
        color,
        alpha: 0.92,
        life,
        maxLife: life,
        gravity: 220,
        shape: 'spark',
        rotation: a,
        vRot: 0,
      });
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    shape: Particle['shape'],
    sizeScale = 1
  ): void {
    const q = this.settings.graphicsQuality ?? 'high';
    const maxParticles = q === 'low' ? 62 : q === 'medium' ? 150 : 300;
    if (this.particles.length >= maxParticles) return;
    const scale = q === 'low' ? 0.35 : q === 'medium' ? 0.68 : 1;
    const effectiveCount = Math.min(
      Math.max(1, Math.round(count * scale)),
      maxParticles - this.particles.length
    );
    for (let i = 0; i < effectiveCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 260) * (0.7 + sizeScale * 0.3);
      const life = (0.4 + Math.random() * 0.44) * (0.72 + sizeScale * 0.28);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90 * sizeScale,
        size: (shape === 'puff' ? 11 + Math.random() * 10 : 5.5 + Math.random() * 5) * sizeScale,
        color,
        alpha: 0.95,
        life,
        maxLife: life,
        gravity: shape === 'puff' ? -30 : 540,
        shape,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
  }

  private spawnRing(
    x: number,
    y: number,
    color: string,
    size: number,
    alpha = 0.92,
    duration = 0.38
  ): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      color,
      alpha,
      life: duration,
      maxLife: duration,
      gravity: 0,
      shape: 'ring',
      rotation: 0,
      vRot: 0,
    });
  }

  private addCallout(
    x: number,
    y: number,
    text: string,
    subtext: string | undefined,
    color: string,
    scale = 1,
    comicBurst = false,
    duration = 1.15
  ): void {
    this.callouts.push({
      id: this.nextId++,
      x,
      y,
      text,
      subtext,
      color,
      life: duration,
      maxLife: duration,
      scale,
      comicBurst,
    });
  }

  private showBanner(text: string, duration: number): void {
    this.turnBanner = text;
    this.turnBannerTimer = duration;
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    this.setViewport(width, height);

    if (this.phase === 'KILLCAM' && this.killCamClip.length >= 2) {
      this.renderKillCamFrame(ctx, width, height);
      return;
    }

    const active = this.getActiveFighter();
    const isHumanAiming =
      (this.phase === 'AIMING' || this.phase === 'FINISH_HIM') &&
      this.isLocalPlayersTurn();

    const activeStats = computeEffectiveCombatStats(
      active.characterAttributes,
      active.weaponSkin,
      getPetAttributes(active.petId),
      active.outfitId
    );
    const basePreviewCount =
      this.settings.aimLength === 'short'
        ? 6
        : this.settings.aimLength === 'long'
        ? 13
        : 9;
    const previewCount = basePreviewCount + activeStats.extraAimDots;

    const previewPoints =
      isHumanAiming && this.dragActive && this.currentAim
        ? this.computePreviewPoints(
            active,
            this.currentAim.angleDeg,
            this.currentAim.powerPct,
            previewCount
          )
        : [];

    const ghostPoints =
      isHumanAiming && this.settings.showGhostArc && active.lastAim
        ? this.computePreviewPoints(
            active,
            active.lastAim.angleDeg,
            active.lastAim.powerPct,
            previewCount + 1
          )
        : [];

    const drag: DragVisualState = {
      active: this.dragActive,
      startX: this.dragStartX,
      startY: this.dragStartY,
      currentX: this.dragCurX,
      currentY: this.dragCurY,
      cancelX: this.dragCancelX,
      cancelY: this.dragCancelY,
      cancelHovered: this.dragCancelHovered,
      aim: this.currentAim,
      previewPoints,
      ghostPoints,
    };

    const shakeEnabled = this.settings.screenShake;
    const shakeMag = shakeEnabled && this.shakeIntensity > 0.18 ? this.shakeIntensity * 0.52 : 0;
    const shakeX =
      shakeMag > 0
        ? (Math.sin(this.shakeTime * 57) * 0.65 + Math.cos(this.shakeTime * 39) * 0.35) * shakeMag
        : 0;
    const shakeY =
      shakeMag > 0
        ? (Math.cos(this.shakeTime * 51) * 0.6 + Math.sin(this.shakeTime * 33) * 0.4) * shakeMag
        : 0;

    // Smooth sub-step interpolation for projectiles across any refresh rate (30-144Hz+)
    const interpAlpha =
      this.phase === 'FLYING'
        ? Math.max(0, Math.min(1, this.physicsAccumulator / FIXED_PHYSICS_DT))
        : 1;
    const renderProjectiles =
      this.projectiles.length > 0
        ? this.projectiles.map((p) =>
            p.active
              ? {
                  ...p,
                  x: p.prevX + (p.x - p.prevX) * interpAlpha,
                  y: p.prevY + (p.y - p.prevY) * interpAlpha,
                  angle: p.prevAngle + (p.angle - p.prevAngle) * interpAlpha,
                }
              : p
          )
        : this.projectiles;

    const deathCinema =
      this.deathCinemaTimer > 0
        ? (() => {
            const elapsed = this.deathCinemaMax - this.deathCinemaTimer;
            const fadeIn = Math.min(1, elapsed / 0.14);
            const fadeOut = Math.min(1, this.deathCinemaTimer / 0.38);
            const focalX =
              (this.deathCinemaWorldX - this.camX) * this.camZoom + width / 2 + shakeX;
            const focalY =
              (this.deathCinemaWorldY - this.camY) * this.camZoom + height * 0.56 + shakeY;
            return {
              alpha: Math.min(fadeIn, fadeOut),
              color: this.deathCinemaColor,
              focalX,
              focalY,
              burstProgress: Math.max(0, Math.min(1, elapsed / this.deathCinemaMax)),
            };
          })()
        : null;

    renderGameScene({
      ctx,
      width,
      height,
      arenaId: this.config.arenaId,
      worldWidth: this.worldWidth,
      getTerrainY: this.getTerrainY,
      camX: this.camX,
      camY: this.camY,
      camZoom: this.camZoom,
      shakeX,
      shakeY,
      time: this.time,
      wind: this.wind,
      fighters: this.fighters,
      activeTurn: this.activeTurn,
      activeSlotId: this.activeSlotId,
      teamSize: this.teamSize,
      trainingTarget: this.trainingTarget,
      projectiles: renderProjectiles,
      stuckWeapons: this.stuckWeapons,
      terrainMarks: this.terrainMarks,
      terrainCraters: this.terrainCraters,
      getCraterDepthAt: this.getCraterDepthAt,
      particles: this.particles,
      callouts: this.callouts,
      powerAlerts: this.powerAlerts,
      drag,
      props: this.props,
      clouds: this.clouds,
      isAiming: isHumanAiming,
      activeFighterSide: this.activeTurn,
      screenFlashAlpha: this.screenFlashAlpha,
      screenFlashColor: this.screenFlashColor,
      settings: this.settings,
      zoomMode: this.zoomMode,
      localSide: this.localSide,
      viewerSide: this.getViewerSide(),
      activeHeldSpecialKind: this.getActiveHeldSpecialKind(),
      deathCinema,
    });
  }

  private renderKillCamFrame(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const clip = this.killCamClip;
    let idx = 0;
    for (let i = 0; i < clip.length - 1; i++) {
      if (clip[i + 1]!.time >= this.killCamCursorTime) {
        idx = i;
        break;
      }
      idx = i;
    }
    const a = clip[idx]!;
    const b = clip[Math.min(clip.length - 1, idx + 1)]!;
    const dtSpan = Math.max(0.0001, b.time - a.time);
    const t = Math.max(0, Math.min(1, (this.killCamCursorTime - a.time) / dtSpan));
    const lerp = (u: number, v: number) => u + (v - u) * t;

    const isSlowMo = this.killCamSpeedMult < 0.45;
    const slowMoZoomBoost = isSlowMo ? 1.09 : 1.03;

    // Smoothly interpolate fighters between 30fps keyframes for silky 120Hz slow-motion
    const interpFighters: FighterState[] = a.fighters.map((fa) => {
      const fb = b.fighters.find((x) => x.slotId === fa.slotId);
      if (!fb || fa.deathHidden !== fb.deathHidden) return fa;
      return {
        ...fa,
        bodyOffsetX: lerp(fa.bodyOffsetX, fb.bodyOffsetX),
        bodyOffsetY: lerp(fa.bodyOffsetY, fb.bodyOffsetY),
        torsoTilt: lerp(fa.torsoTilt, fb.torsoTilt),
        headTilt: lerp(fa.headTilt, fb.headTilt),
        hairSwing: lerp(fa.hairSwing, fb.hairSwing),
        throwArmAngle: lerp(fa.throwArmAngle, fb.throwArmAngle),
        frontArmAngle: lerp(fa.frontArmAngle, fb.frontArmAngle),
        squashX: lerp(fa.squashX, fb.squashX),
        squashY: lerp(fa.squashY, fb.squashY),
        deathOffsetX: lerp(fa.deathOffsetX, fb.deathOffsetX),
        deathOffsetY: lerp(fa.deathOffsetY, fb.deathOffsetY),
        deathRot: lerp(fa.deathRot, fb.deathRot),
        deathScale: lerp(fa.deathScale, fb.deathScale),
        displayHp: lerp(fa.displayHp, fb.displayHp),
      };
    });

    const interpProjectiles: Projectile[] = a.projectiles.map((pa) => {
      const pb = b.projectiles.find((x) => x.id === pa.id && x.active);
      if (!pb || !pa.active) return pa;
      return {
        ...pa,
        x: lerp(pa.x, pb.x),
        y: lerp(pa.y, pb.y),
        angle: lerp(pa.angle, pb.angle),
      };
    });

    const emptyDrag: DragVisualState = {
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      aim: null,
      previewPoints: [],
      ghostPoints: [],
    };

    renderGameScene({
      ctx,
      width,
      height,
      arenaId: this.config.arenaId,
      worldWidth: this.worldWidth,
      getTerrainY: this.getTerrainY,
      camX: lerp(a.camX, b.camX),
      camY: lerp(a.camY, b.camY),
      camZoom: lerp(a.camZoom, b.camZoom) * slowMoZoomBoost,
      shakeX: lerp(a.shakeX, b.shakeX),
      shakeY: lerp(a.shakeY, b.shakeY),
      time: lerp(a.time, b.time),
      wind: a.wind,
      fighters: interpFighters,
      activeTurn: a.activeTurn,
      activeSlotId: a.activeSlotId,
      teamSize: this.teamSize,
      trainingTarget: null,
      projectiles: interpProjectiles,
      stuckWeapons: a.stuckWeapons,
      terrainMarks: a.terrainMarks,
      terrainCraters: this.terrainCraters,
      getCraterDepthAt: this.getCraterDepthAt,
      particles: a.particles,
      callouts: a.callouts,
      drag: emptyDrag,
      props: this.props,
      clouds: this.clouds,
      isAiming: false,
      activeFighterSide: a.activeTurn,
      screenFlashAlpha: lerp(a.screenFlashAlpha, b.screenFlashAlpha),
      screenFlashColor: a.screenFlashColor,
      settings: this.settings,
      zoomMode: 'normal',
      localSide: this.localSide,
      isKillCam: true,
    });

    // Subtle broadcast cinema vignette + crisp slow-mo rim focus directly on canvas
    ctx.save();
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * (isSlowMo ? 0.28 : 0.36),
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isSlowMo ? 'rgba(4,8,20,0.52)' : 'rgba(4,8,20,0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    if (isSlowMo) {
      // Faint warm amber cinema highlight wash on bullet-time impact
      ctx.fillStyle = 'rgba(251, 191, 36, 0.05)';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  private toHudItem(f: FighterState): HudFighterItem {
    return {
      slotId: f.slotId,
      side: f.side,
      label: f.label,
      level: f.level,
      rankPoints: f.rankPoints,
      vipLevel: f.vipLevel,
      selectedTitle: f.selectedTitle,
      petId: f.petId,
      petPendant: f.petPendant,
      petPendantLetter: f.petPendantLetter,
      characterId: f.characterId,
      weaponKind: f.weaponKind,
      outfitId: f.outfitId,
      outfitColor: f.outfitColor,
      wingsId: f.wingsId,
      hairId: f.hairId,
      hairColor: f.hairColor,
      eyesId: f.eyesId,
      mouthId: f.mouthId,
      earringId: f.earringId,
      hatId: f.hatId,
      hp: f.hp,
      maxHp: f.maxHp,
      energy: Math.round(f.energy),
      maxEnergy: f.maxEnergy,
      freezeUsesLeft: f.freezeUsesLeft,
      paperPlaneUsesLeft: f.paperPlaneUsesLeft,
      shieldUsesLeft: f.shieldUsesLeft,
      invisibleUsesLeft: f.invisibleUsesLeft,
      shieldHp: Math.round(f.shieldHp),
      shieldMaxHp: Math.round(f.shieldMaxHp),
      shieldTurns: f.shieldTurns,
      shieldCooldownTurns: f.shieldCooldownTurns,
      invisibleTurns: f.invisibleTurns,
      frozenTurns: f.frozenTurns,
      delay: Math.round(f.delay),
      dizzy: f.dizzy,
      isDead: f.isDead,
      isBot: f.isBot,
      lastAim: f.lastAim,
    };
  }

  private pushHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 65) return;

    const active = this.getActiveFighter();
    const livingEnemies = this.getLivingOpponents(active.side).filter(
      (f) => !this.isFighterHiddenFromViewer(f)
    );
    const nearestEnemy = livingEnemies.reduce<FighterState | null>((best, curr) => {
      if (!best) return curr;
      return Math.abs(curr.x - active.x) < Math.abs(best.x - active.x) ? curr : best;
    }, null);

    const distPx = this.trainingTarget
      ? Math.abs(this.trainingTarget.x - this.fighters[0].x)
      : nearestEnemy
      ? Math.abs(nearestEnemy.x - active.x)
      : 0;
    const distanceMeters = Math.round(distPx / PIXELS_PER_METER);

    const estimatedShotDelay = this.computeActionDelay(
      active,
      this.selectedPowers,
      this.turnWalkDistance,
      false
    );
    const othersAlive = this.fighters.filter(
      (f) => f.slotId !== active.slotId && this.isFighterAlive(f)
    );
    const lowestOtherDelay =
      othersAlive.length > 0 ? Math.min(...othersAlive.map((f) => f.delay)) : 999;
    const canStealNextTurn =
      this.config.mode !== 'training' &&
      !this.isFinishHim &&
      othersAlive.length > 0 &&
      active.delay + estimatedShotDelay < lowestOtherDelay;

    const zoomPercent = Math.round(this.camZoom * 100);
    const killCam = this.getKillCamHudState();
    const secsLeft = Math.max(0, Math.ceil(this.turnTimeLeft));
    const tt = this.trainingTarget;
    const aim = this.currentAim;
    const sp = this.selectedPowers;

    let fighterSig = '';
    for (let i = 0; i < this.fighters.length; i++) {
      const f = this.fighters[i]!;
      fighterSig += `|${f.hp},${Math.round(f.energy)},${f.freezeUsesLeft},${f.paperPlaneUsesLeft},${f.shieldUsesLeft},${f.invisibleUsesLeft},${Math.round(f.shieldHp)},${f.shieldTurns},${f.shieldCooldownTurns},${f.invisibleTurns},${f.frozenTurns},${Math.round(f.delay)},${f.dizzy ? 1 : 0},${f.isDead ? 1 : 0},${f.lastAim ? `${Math.round(f.lastAim.angleDeg)}:${Math.round(f.lastAim.powerPct)}` : ''}`;
    }

    const fingerprint = `${this.phase}|${this.activeTurn}|${this.activeSlotId}|${this.wind}|${distanceMeters}|${this.dragActive ? 1 : 0}|${aim ? `${Math.round(aim.angleDeg)}:${Math.round(aim.powerPct)}` : ''}|${this.turnBanner ?? ''}|${tt ? `${tt.distanceMeters},${tt.shots},${tt.hits},${tt.headshots},${tt.streak},${tt.bestStreak},${tt.lastDamage}` : ''}|${this.trainingDummyMode}|${this.fighters[0]?.deathEffectId ?? ''}|${this.isFinishHim ? 1 : 0}|${this.zoomMode}|${zoomPercent}|${secsLeft}|${sp.freeze ? 1 : 0}${sp.doubleShot ? 1 : 0}${sp.tripleShot ? 1 : 0}${sp.paperPlane ? 1 : 0}|${this.localWalkDir}|${estimatedShotDelay}|${canStealNextTurn ? 1 : 0}|${killCam ? `${killCam.isSlowMo ? 1 : 0}:${Math.round(killCam.progress * 120)}` : ''}${fighterSig}`;

    this.lastHudPush = now;
    if (!force && fingerprint === this.lastHudFingerprint) {
      return;
    }
    this.lastHudFingerprint = fingerprint;

    const leftTeam = this.fighters.filter((f) => f.side === 'left').map((f) => this.toHudItem(f));
    const rightTeam = this.fighters
      .filter((f) => f.side === 'right')
      .map((f) => this.toHudItem(f));

    const leftLead = leftTeam[0] ?? this.toHudItem(this.fighters[0]);
    const rightLead = rightTeam[0] ?? leftLead;

    this.config.onHudUpdate({
      phase: this.phase,
      teamSize: this.teamSize,
      activeTurn: this.activeTurn,
      activeSlotId: this.activeSlotId,
      localSide: this.localSide,
      localSlotId: this.localSlotId,
      leftFighter: leftLead,
      rightFighter: rightLead,
      leftTeam,
      rightTeam,
      wind: this.wind,
      distanceMeters,
      isDragging: this.dragActive,
      currentAim: this.currentAim,
      turnBanner: this.turnBanner,
      trainingTarget: this.trainingTarget ? { ...this.trainingTarget } : null,
      trainingDummyMode: this.trainingDummyMode,
      trainingDeathEffectId: this.fighters[0]?.deathEffectId,
      isFinishHim: this.isFinishHim,
      zoomMode: this.zoomMode,
      zoomPercent,
      killCam,
      turnTimeLeft: this.turnTimeLeft,
      turnTimeLimit: TURN_TIME_LIMIT,
      selectedPowers: { ...this.selectedPowers },
      turnOrder: this.getTurnOrderPreview(),
      isWalking: this.localWalkDir !== 0,
      estimatedShotDelay,
      canStealNextTurn,
    });
  }
}
