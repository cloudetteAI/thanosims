import {
  COMPUTE_OPTIONS,
  DOMAINS,
  HABITAT_DECKS,
  NETWORK_OPTIONS,
  REGION_PRESETS,
  WORLD_TYPES,
  getOption,
} from "../data/catalog";
import type { DeckId, RadarKey, RadarScores, ScoreTone, SimState } from "../types";
import { clamp } from "./text";

const DECK_SEAL_IMPACT: Record<DeckId, RadarScores> = {
  bridge: { happiness: -4, health: -1, investment: -2 },
  bio: { happiness: -2, health: -5, investment: -1 },
  care: { happiness: -2, health: -6, investment: -1 },
  culture: { happiness: -5, health: -2, investment: -1 },
  compute: { happiness: -1, health: -1, investment: -5 },
  power: { happiness: -2, health: -3, investment: -4 },
};

const DECK_EXPAND_IMPACT: Record<DeckId, RadarScores> = {
  bridge: { happiness: 1, health: 0, investment: 1 },
  bio: { happiness: 1, health: 2, investment: 0 },
  care: { happiness: 1, health: 2, investment: 0 },
  culture: { happiness: 2, health: 1, investment: 0 },
  compute: { happiness: 0, health: 0, investment: 2 },
  power: { happiness: 0, health: 1, investment: 2 },
};

export function computeScores(state: SimState): RadarScores {
  const selectedWorld = getOption(WORLD_TYPES, state.worldType);
  const selectedCompute = getOption(COMPUTE_OPTIONS, state.computeId);
  const selectedNetwork = getOption(NETWORK_OPTIONS, state.networkId);
  const heatFactor = 0.75 + (state.heat / 100) * 0.5;
  // Domain impacts are 1–10 weights. Scale them so default mixes land in a
  // readable band instead of saturating the 15–99 radar clamp.
  const domainScale = 0.68;

  let happiness =
    24 +
    selectedWorld.impact.happiness +
    selectedCompute.impact.happiness +
    selectedNetwork.impact.happiness;
  let health =
    24 +
    selectedWorld.impact.health +
    selectedCompute.impact.health +
    selectedNetwork.impact.health;
  let investment =
    24 +
    selectedWorld.impact.investment +
    selectedCompute.impact.investment +
    selectedNetwork.impact.investment;

  for (const domain of DOMAINS) {
    const choice = getOption(
      domain.options,
      state.domainSelections[domain.id] ?? domain.options[0].id,
    );
    happiness += choice.impact.happiness * heatFactor * domainScale;
    health += choice.impact.health * heatFactor * domainScale;
    investment += choice.impact.investment * heatFactor * domainScale;
  }

  if (
    state.worldType === "custom" &&
    (state.computeId === "edge" || state.computeId === "remixed") &&
    state.networkId !== "cloud"
  ) {
    investment += 6;
    health += 4;
  }

  if (state.heat >= 80) {
    happiness += 3;
    investment -= 4;
  }

  if (state.customTwist.trim().length > 0) {
    if (state.twistBoost === "happiness") happiness += 5;
    if (state.twistBoost === "health") health += 5;
    if (state.twistBoost === "investment") investment += 5;
  }

  if (state.worldType === "global") {
    const closed = state.closedZones.length;
    happiness -= closed * 2.4;
    health -= closed * 1.8;
    investment -= closed * 3.1;
    if (closed >= 4) {
      happiness -= 3;
      health -= 2;
      investment -= 4;
    }
  }

  if (state.worldType === "isolated") {
    if (state.regionPreset === "nordic-bloc") {
      happiness += 1;
      health += 2;
    } else if (state.regionPreset === "japan") {
      health += 1;
      investment += 1;
    } else if (state.regionPreset === "european-union") {
      happiness += 1;
      investment += 1;
    } else if (state.regionPreset === "island-nation") {
      health += 1;
      investment -= 1;
    } else if (state.regionPreset === "custom-corridor") {
      investment += 1;
    } else if (state.regionPreset === "custom-drawn" && state.borderClosed) {
      happiness += 1;
      investment += 1;
    }
  }

  if (state.worldType === "custom") {
    if (state.habitatChassis === "silo") {
      happiness -= 1;
      health += 1;
    } else if (state.habitatChassis === "orbital") {
      health -= 1;
      investment += 2;
    }

    for (const deck of HABITAT_DECKS) {
      const mode = state.deckModes[deck.id];
      const impact =
        mode === "sealed"
          ? DECK_SEAL_IMPACT[deck.id]
          : mode === "expanded"
            ? DECK_EXPAND_IMPACT[deck.id]
            : null;
      if (!impact) continue;
      happiness += impact.happiness;
      health += impact.health;
      investment += impact.investment;
    }

    const popDelta = (state.habitatPopulation - 50000) / 25000;
    happiness -= popDelta * 1.1;
    health -= popDelta * 1.3;
    investment += popDelta * 0.8;
  }

  return {
    happiness: clamp(happiness, 15, 99),
    health: clamp(health, 15, 99),
    investment: clamp(investment, 15, 99),
  };
}

export function scoreTone(score: number): ScoreTone {
  if (score >= 78) return "success";
  if (score < 55) return "danger";
  if (score < 68) return "warning";
  return "neutral";
}

export function worldLabel(state: SimState): string {
  if (state.worldType === "custom" && state.customWorldDesc.trim()) {
    return state.customWorldDesc.trim().slice(0, 34);
  }
  if (state.worldType === "isolated") {
    if (state.regionPreset === "custom-drawn") return "Custom border";
    return REGION_PRESETS.find((preset) => preset.id === state.regionPreset)?.label ?? "Isolated";
  }
  if (state.worldType === "global") {
    const open = 6 - state.closedZones.length;
    return `Global · ${open} zones open`;
  }
  return getOption(WORLD_TYPES, state.worldType).label;
}

export function cultureChoiceLabel(state: SimState): string {
  const culture = DOMAINS.find((domain) => domain.id === "culture") ?? DOMAINS[5];
  return getOption(culture.options, state.domainSelections.culture).label;
}

export function radarLabel(key: RadarKey): string {
  if (key === "happiness") return "Happiness";
  if (key === "health") return "Health";
  return "Investment";
}
