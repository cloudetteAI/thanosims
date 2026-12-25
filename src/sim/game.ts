import {
  betAsFutureResource,
  efficiencyBoost,
  heatForPreset,
  mandateLabel,
  strategicBetById,
} from "../data/charter";
import {
  DISPATCHES,
  getDispatch,
  scaleDispatchCost,
  type DispatchEvent,
} from "../data/dispatches";
import { SCENARIOS } from "../data/scenarios";
import type {
  CharterRating,
  ChronicleEntry,
  ChronicleKind,
  GameState,
  HeatPresetId,
  MandateId,
  QuarterIndex,
  RadarScores,
  ResourceCost,
  ResourcePool,
  SimState,
  WorldTypeId,
} from "../types";
import { cloneSimState, DEFAULT_SIM_STATE } from "./defaults";
import { LIMITS } from "./limits";
import { cloneResourcePool, defaultResourcePool, evaluateResources, solvedCount } from "./resources";
import { difficultyShockFactor } from "../data/difficulty";
import { getWildcard, WILDCARDS, type WildcardChoice } from "../data/wildcards";
import { computeRedistributionUnlocked, hasPowerRegrid } from "./inventions";
import { evaluateLogic, liveWorldScores } from "./logic";
import { clamp } from "./text";

export const TERM_QUARTERS = 12;
export const PLAY_CADENCE_MS = 4200;

export const EMPTY_RADAR: RadarScores = { happiness: 0, health: 0, investment: 0 };

export function defaultGameState(): GameState {
  return {
    launched: false,
    charterName: "",
    mandate: "happiness",
    heatPreset: "bold",
    difficulty: "medium",
    strategicBetId: "",
    year: 2030,
    quarter: 1,
    quartersElapsed: 0,
    playing: false,
    stability: 72,
    charterScore: 50,
    depletedStreak: 0,
    pendingDispatchId: null,
    usedDispatchIds: [],
    pendingWildcardId: null,
    usedWildcardIds: [],
    chronicle: [],
    radarDelta: { ...EMPTY_RADAR },
    sandbox: false,
    reportOpen: false,
    termReviewed: false,
    clueRequested: false,
    outageActive: false,
  };
}

export function cloneGameState(state: GameState): GameState {
  return {
    ...state,
    usedDispatchIds: [...state.usedDispatchIds],
    usedWildcardIds: [...state.usedWildcardIds],
    chronicle: state.chronicle.map((item) => ({ ...item })),
    radarDelta: { ...state.radarDelta },
  };
}

export function quarterLabel(year: number, quarter: QuarterIndex): string {
  return `${year} Q${quarter}`;
}

export function nextClock(year: number, quarter: QuarterIndex): { year: number; quarter: QuarterIndex } {
  if (quarter === 4) return { year: year + 1, quarter: 1 };
  return { year, quarter: (quarter + 1) as QuarterIndex };
}

export function createChronicleId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `chronicle-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export function chronicleEntry(
  game: GameState,
  kind: ChronicleKind,
  title: string,
  detail: string,
): ChronicleEntry {
  return {
    id: createChronicleId(),
    at: Date.now(),
    quarterLabel: quarterLabel(game.year, game.quarter),
    kind,
    title,
    detail,
  };
}

export function appendChronicle(game: GameState, entry: ChronicleEntry): GameState {
  return {
    ...game,
    chronicle: [...game.chronicle, entry].slice(-LIMITS.maxChronicle),
  };
}

export function scoreOverlay(game: GameState, sim: SimState) {
  return {
    radarDelta: game.radarDelta,
    depletedStreak: game.launched ? game.depletedStreak : 0,
    unsolvedCount: SCENARIOS.length - solvedCount(sim),
    quartersElapsed: game.launched ? game.quartersElapsed : 0,
  };
}

export function liveScores(sim: SimState, game: GameState): RadarScores {
  const world = liveWorldScores(sim, scoreOverlay(game, sim));
  return {
    happiness: world.happiness,
    health: world.health,
    investment: world.investment,
  };
}

export function liveEnvironment(sim: SimState, game: GameState): number {
  return liveWorldScores(sim, scoreOverlay(game, sim)).environment;
}

export function computeStability(sim: SimState, game: GameState, scores: RadarScores): number {
  const resources = evaluateResources(sim);
  const solved = solvedCount(sim);
  const unsolved = SCENARIOS.length - solved;
  let stability = 68;
  stability += solved * 1.4;
  stability -= unsolved * 0.35;
  stability += (scores.happiness + scores.health + scores.investment) / 30 - 6;
  if (sim.heat >= 80) stability -= 6;
  else if (sim.heat >= 65) stability -= 2;
  if (resources.depleted) stability -= 10 + game.depletedStreak * 4;
  else if (resources.utilization > 0.88) stability -= 3;
  else stability += 2;
  if (game.pendingDispatchId || game.pendingWildcardId) stability -= 2;
  if (game.outageActive) stability -= game.difficulty === "hard" ? 8 : game.difficulty === "easy" ? 3 : 5;
  return clamp(stability, 0, 100);
}

export function computeCharterScore(
  sim: SimState,
  game: GameState,
  scores: RadarScores,
  stability: number,
): number {
  const resources = evaluateResources(sim);
  const solved = solvedCount(sim);
  const mandateScore = scores[game.mandate];
  const average = (scores.happiness + scores.health + scores.investment) / 3;
  let score = average * 0.45 + mandateScore * 0.25 + stability * 0.2 + solved * 0.7;
  if (resources.depleted) score -= 8;
  score -= Math.max(0, resources.utilization - 0.92) * 20;
  return clamp(score, 0, 100);
}

export function refreshGameReadouts(sim: SimState, game: GameState): GameState {
  const scores = liveScores(sim, game);
  const stability = computeStability(sim, game, scores);
  return {
    ...game,
    stability,
    charterScore: computeCharterScore(sim, game, scores, stability),
  };
}

export function ratingFor(score: number, solved: number, depleted: boolean, stability: number): CharterRating {
  if (score >= 88 && solved === 15 && !depleted && stability >= 80) return "S";
  if (score >= 78 && solved >= 12 && !depleted) return "A";
  if (score >= 68) return "B";
  if (score >= 55) return "C";
  return "D";
}

export function resourceEfficiency(sim: SimState): number {
  const resources = evaluateResources(sim);
  if (resources.depleted) return clamp(40 - resources.utilization * 10, 0, 100);
  const solved = solvedCount(sim);
  const unused = 1 - Math.min(1, resources.utilization);
  return clamp(55 + solved * 2 + unused * 20, 0, 100);
}

export function shouldOpenReport(sim: SimState, game: GameState): boolean {
  if (!game.launched || game.sandbox || game.termReviewed) return false;
  const logic = evaluateLogic(sim, scoreOverlay(game, sim));
  const termDone = game.quartersElapsed >= TERM_QUARTERS;
  return logic.healthy || termDone;
}

function applyCostToPool(pool: ResourcePool, cost: ResourceCost): ResourcePool {
  return {
    ...pool,
    compute: Math.max(LIMITS.minResourceCapacity, Math.round((pool.compute - cost.compute) * 10) / 10),
    power: Math.max(LIMITS.minResourceCapacity, Math.round((pool.power - cost.power) * 10) / 10),
    capital: Math.max(LIMITS.minResourceCapacity, Math.round((pool.capital - cost.capital) * 10) / 10),
    talent: Math.max(LIMITS.minResourceCapacity, Math.round((pool.talent - cost.talent) * 10) / 10),
    future: pool.future.map((item) => ({ ...item })),
  };
}

export function applyStrategicBet(sim: SimState, betId: string): SimState {
  const bet = strategicBetById(betId);
  if (!bet) return sim;
  const next = cloneSimState(sim);
  const pool = cloneResourcePool(next.resourcePools[next.worldType]);
  if (bet.kind === "efficiency" && bet.efficiencyShare) {
    const boost = efficiencyBoost(pool, bet.efficiencyShare);
    pool.compute = Math.min(LIMITS.maxResourceCapacity, pool.compute + boost.compute);
    pool.power = Math.min(LIMITS.maxResourceCapacity, pool.power + boost.power);
    pool.capital = Math.min(LIMITS.maxResourceCapacity, pool.capital + boost.capital);
    pool.talent = Math.min(LIMITS.maxResourceCapacity, pool.talent + boost.talent);
  } else {
    const future = betAsFutureResource(bet, next.worldType);
    if (future && pool.future.length < LIMITS.maxFutureResources) {
      pool.future = [...pool.future.filter((item) => item.id !== future.id), future];
    }
  }
  next.resourcePools[next.worldType] = pool;
  return next;
}

export function launchGame(
  sim: SimState,
  input: {
    charterName: string;
    mandate: MandateId;
    heatPreset: HeatPresetId;
    difficulty: GameState["difficulty"];
    strategicBetId: string;
  },
): { sim: SimState; game: GameState } {
  const launchedSim = applyStrategicBet(
    {
      ...cloneSimState(sim),
      heat: heatForPreset(input.heatPreset),
    },
    input.strategicBetId,
  );
  let game = defaultGameState();
  game = {
    ...game,
    launched: true,
    charterName: input.charterName,
    mandate: input.mandate,
    heatPreset: input.heatPreset,
    difficulty: input.difficulty,
    strategicBetId: input.strategicBetId,
    year: 2030,
    quarter: 1,
    playing: false,
  };
  game = appendChronicle(
    game,
    chronicleEntry(
      game,
      "launch",
      "Charter launched",
      `${input.charterName} opened under ${mandateLabel(input.mandate)} on ${input.difficulty} difficulty at ${quarterLabel(2030, 1)}.`,
    ),
  );
  return { sim: launchedSim, game: refreshGameReadouts(launchedSim, game) };
}

function pickDispatch(sim: SimState, game: GameState): DispatchEvent | null {
  const resources = evaluateResources(sim);
  const unused = DISPATCHES.filter((item) => !game.usedDispatchIds.includes(item.id));
  const pool = unused.length > 0 ? unused : DISPATCHES;
  const preferred = pool.filter((item) => {
    if (item.trigger === "any") return true;
    if (item.trigger === "heat") return sim.heat >= 75;
    if (item.trigger === "resources") return resources.depleted || resources.utilization >= 0.8;
    if (item.trigger === "health") return true;
    if (item.trigger === "grid") return true;
    return false;
  });
  const candidates = preferred.length > 0 ? preferred : pool;
  const index = (game.quartersElapsed + solvedCount(sim) + Math.round(sim.heat)) % candidates.length;
  return candidates[index] ?? null;
}

function shouldTriggerDispatch(sim: SimState, game: GameState): boolean {
  if (game.pendingDispatchId) return false;
  const resources = evaluateResources(sim);
  if (resources.depleted || sim.heat >= 80) return true;
  return game.quartersElapsed > 0 && game.quartersElapsed % 2 === 1;
}

export function advanceQuarter(sim: SimState, game: GameState): { sim: SimState; game: GameState; blocked: boolean } {
  if (!game.launched) return { sim, game, blocked: true };
  if (game.pendingDispatchId || game.pendingWildcardId) return { sim, game, blocked: true };

  const resources = evaluateResources(sim);
  const solved = solvedCount(sim);
  const unsolved = SCENARIOS.length - solved;
  const nextSim = cloneSimState(sim);
  const pool = cloneResourcePool(nextSim.resourcePools[nextSim.worldType]);

  if (!resources.depleted && resources.utilization < 0.9) {
    const regen = nextSim.worldType === "global" ? 4 : nextSim.worldType === "isolated" ? 1.5 : 0.6;
    pool.compute = Math.min(LIMITS.maxResourceCapacity, pool.compute + regen * 0.4);
    pool.power = Math.min(LIMITS.maxResourceCapacity, pool.power + regen * 0.7);
    pool.capital = Math.min(LIMITS.maxResourceCapacity, pool.capital + regen * 0.5);
    pool.talent = Math.min(LIMITS.maxResourceCapacity, pool.talent + regen * 0.35);
  }
  nextSim.resourcePools[nextSim.worldType] = pool;

  const clock = nextClock(game.year, game.quarter);
  const compound = Math.min(6, solved * 0.18);
  const drag = Math.min(5, unsolved * 0.12 + (sim.heat >= 80 ? 0.8 : 0));
  const radarDelta: RadarScores = {
    happiness: Math.round((game.radarDelta.happiness + compound * 0.35 - drag * 0.3) * 10) / 10,
    health: Math.round((game.radarDelta.health + compound * 0.3 - drag * 0.28) * 10) / 10,
    investment: Math.round((game.radarDelta.investment + compound * 0.4 - drag * 0.34) * 10) / 10,
  };

  let nextGame: GameState = {
    ...cloneGameState(game),
    year: clock.year,
    quarter: clock.quarter,
    quartersElapsed: game.quartersElapsed + 1,
    depletedStreak: resources.depleted ? game.depletedStreak + 1 : 0,
    radarDelta,
    playing: game.playing,
  };

  nextGame = appendChronicle(
    nextGame,
    chronicleEntry(
      nextGame,
      "quarter",
      `Advanced to ${quarterLabel(nextGame.year, nextGame.quarter)}`,
      resources.depleted
        ? "Resource strain continued into the new quarter. Stability is under pressure."
        : solved > 0
          ? `${solved} solved scenarios compounded modest civic gains.`
          : "The quarter closed with most domain scenarios still open.",
    ),
  );

  if (nextGame.depletedStreak >= 2) {
    nextGame = appendChronicle(
      nextGame,
      chronicleEntry(
        nextGame,
        "crisis",
        "Gridlock / Crisis warning",
        "A resource line stayed depleted across consecutive quarters. Rebalance solutions or add future capacity.",
      ),
    );
  }

  if (shouldTriggerWildcard(nextGame)) {
    const wildcard = pickWildcard(nextGame);
    if (wildcard) {
      nextGame.pendingWildcardId = wildcard.id;
      nextGame.playing = false;
      if (wildcard.setsOutage) nextGame.outageActive = true;
      nextGame = appendChronicle(
        nextGame,
        chronicleEntry(nextGame, "wildcard", wildcard.title, wildcard.telemetry),
      );
    }
  } else if (shouldTriggerDispatch(nextSim, nextGame)) {
    const dispatch = pickDispatch(nextSim, nextGame);
    if (dispatch) {
      nextGame.pendingDispatchId = dispatch.id;
      nextGame.playing = false;
    }
  }

  nextGame = refreshGameReadouts(nextSim, nextGame);
  if (shouldOpenReport(nextSim, nextGame)) {
    nextGame.reportOpen = true;
    nextGame.playing = false;
  }
  return { sim: nextSim, game: nextGame, blocked: false };
}

function shouldTriggerWildcard(game: GameState): boolean {
  if (game.pendingWildcardId || game.pendingDispatchId) return false;
  if (game.difficulty === "hard") return game.quartersElapsed > 0 && game.quartersElapsed % 2 === 0;
  if (game.difficulty === "easy") return game.quartersElapsed > 0 && game.quartersElapsed % 4 === 0;
  return game.quartersElapsed > 0 && game.quartersElapsed % 3 === 0;
}

function pickWildcard(game: GameState) {
  const unused = WILDCARDS.filter((item) => !game.usedWildcardIds.includes(item.id));
  const pool = unused.length > 0 ? unused : WILDCARDS;
  return pool[game.quartersElapsed % pool.length] ?? null;
}

export function triggerWildcard(sim: SimState, game: GameState): { sim: SimState; game: GameState; blocked: boolean } {
  if (!game.launched || game.pendingDispatchId || game.pendingWildcardId) {
    return { sim, game, blocked: true };
  }
  const wildcard = pickWildcard(game);
  if (!wildcard) return { sim, game, blocked: true };
  let nextGame = cloneGameState(game);
  nextGame.pendingWildcardId = wildcard.id;
  nextGame.playing = false;
  nextGame.clueRequested = false;
  if (wildcard.setsOutage) nextGame.outageActive = true;
  nextGame = appendChronicle(
    nextGame,
    chronicleEntry(nextGame, "wildcard", wildcard.title, wildcard.telemetry),
  );
  return { sim, game: refreshGameReadouts(sim, nextGame), blocked: false };
}

export function choiceUnlocked(sim: SimState, choice: WildcardChoice): boolean {
  if (!choice.counter) return true;
  if (choice.counter === "power-regrid") return hasPowerRegrid(sim);
  return computeRedistributionUnlocked(sim);
}

export function resolveWildcard(
  sim: SimState,
  game: GameState,
  choiceId: string,
): { sim: SimState; game: GameState } {
  const wildcard = game.pendingWildcardId ? getWildcard(game.pendingWildcardId) : undefined;
  const choice = wildcard?.choices.find((item) => item.id === choiceId);
  if (!wildcard || !choice || !choiceUnlocked(sim, choice)) return { sim, game };

  const shock = difficultyShockFactor(game.difficulty);
  const nextSim = cloneSimState(sim);
  const scaled = scaleDispatchCost(
    {
      compute: choice.cost.compute * shock,
      power: choice.cost.power * shock,
      capital: choice.cost.capital * shock,
      talent: choice.cost.talent * shock,
    },
    nextSim.worldType,
  );
  nextSim.resourcePools[nextSim.worldType] = applyCostToPool(
    nextSim.resourcePools[nextSim.worldType],
    scaled,
  );

  let nextGame: GameState = {
    ...cloneGameState(game),
    pendingWildcardId: null,
    usedWildcardIds: game.usedWildcardIds.includes(wildcard.id)
      ? [...game.usedWildcardIds]
      : [...game.usedWildcardIds, wildcard.id],
    radarDelta: {
      happiness: game.radarDelta.happiness + choice.impact.happiness,
      health: game.radarDelta.health + choice.impact.health,
      investment: game.radarDelta.investment + choice.impact.investment,
    },
    outageActive: choice.clearsOutage ? false : game.outageActive,
    clueRequested: false,
  };
  nextGame = appendChronicle(
    nextGame,
    chronicleEntry(nextGame, "wildcard", wildcard.title, `${choice.label}. ${choice.summary}`),
  );
  nextGame = refreshGameReadouts(nextSim, nextGame);
  if (shouldOpenReport(nextSim, nextGame)) {
    nextGame.reportOpen = true;
    nextGame.playing = false;
  }
  return { sim: nextSim, game: nextGame };
}

export function resolveDispatch(
  sim: SimState,
  game: GameState,
  choiceId: string,
): { sim: SimState; game: GameState } {
  const dispatch = game.pendingDispatchId ? getDispatch(game.pendingDispatchId) : undefined;
  const choice = dispatch?.choices.find((item) => item.id === choiceId);
  if (!dispatch || !choice) return { sim, game };

  const nextSim = cloneSimState(sim);
  const scaled = scaleDispatchCost(choice.cost, nextSim.worldType);
  nextSim.resourcePools[nextSim.worldType] = applyCostToPool(
    nextSim.resourcePools[nextSim.worldType],
    scaled,
  );

  let nextGame: GameState = {
    ...cloneGameState(game),
    pendingDispatchId: null,
    usedDispatchIds: game.usedDispatchIds.includes(dispatch.id)
      ? [...game.usedDispatchIds]
      : [...game.usedDispatchIds, dispatch.id],
    radarDelta: {
      happiness: game.radarDelta.happiness + choice.impact.happiness,
      health: game.radarDelta.health + choice.impact.health,
      investment: game.radarDelta.investment + choice.impact.investment,
    },
    stability: clamp(game.stability + choice.stability, 0, 100),
  };
  nextGame = appendChronicle(
    nextGame,
    chronicleEntry(nextGame, "dispatch", dispatch.title, `${choice.label}. ${choice.summary}`),
  );
  nextGame = refreshGameReadouts(nextSim, nextGame);
  if (shouldOpenReport(nextSim, nextGame)) {
    nextGame.reportOpen = true;
    nextGame.playing = false;
  }
  return { sim: nextSim, game: nextGame };
}

export function noteScenarioSolved(game: GameState, title: string): GameState {
  return refreshGameReadoutsAfterNote(
    appendChronicle(
      game,
      chronicleEntry(game, "scenario", "Scenario solved", title),
    ),
  );
}

function refreshGameReadoutsAfterNote(game: GameState): GameState {
  return game;
}

export function keepPlayingSandbox(game: GameState): GameState {
  return {
    ...cloneGameState(game),
    sandbox: true,
    reportOpen: false,
    termReviewed: true,
    playing: false,
  };
}

export function resetToSetup(): { sim: SimState; game: GameState } {
  return {
    sim: cloneSimState(DEFAULT_SIM_STATE),
    game: defaultGameState(),
  };
}

export function defaultPoolFor(worldType: WorldTypeId): ResourcePool {
  return defaultResourcePool(worldType);
}

export function crisisActive(game: GameState): boolean {
  return game.launched && game.depletedStreak >= 2;
}
