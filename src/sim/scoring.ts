import {
  COMPUTE_OPTIONS,
  DOMAINS,
  HABITAT_CHASSIS,
  HABITAT_DECKS,
  NETWORK_OPTIONS,
  REGION_PRESETS,
  WORLD_TYPES,
  getOption,
} from "../data/catalog";
import { SCENARIOS } from "../data/scenarios";
import type { DeckId, RadarKey, RadarScores, ScoreTone, SimState } from "../types";
import {
  evaluateResources,
  findResponse,
  scenarioImpactTotal,
  solvedCount,
} from "./resources";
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

export type ScoreOverlay = {
  radarDelta?: RadarScores;
  depletedStreak?: number;
  unsolvedCount?: number;
  quartersElapsed?: number;
};

export function computeScores(state: SimState, overlay?: ScoreOverlay): RadarScores {
  const selectedWorld = getOption(WORLD_TYPES, state.worldType);
  const selectedCompute = getOption(COMPUTE_OPTIONS, state.computeId);
  const selectedNetwork = getOption(NETWORK_OPTIONS, state.networkId);
  const heatFactorValue = heatFactor(state.heat);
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
    happiness += choice.impact.happiness * heatFactorValue * domainScale;
    health += choice.impact.health * heatFactorValue * domainScale;
    investment += choice.impact.investment * heatFactorValue * domainScale;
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
    } else if (state.regionPreset === "singapore") {
      health += 1;
      investment += 2;
    } else if (state.regionPreset === "brazil") {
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

    if (state.borderOpenness === "open") {
      happiness += 1.2;
      investment += 1.6;
    } else if (state.borderOpenness === "closed") {
      health += 0.8;
      investment -= 1.4;
    }
  }

  const allocationDelta = (state.computeAllocation - 50) / 10;
  investment += allocationDelta * 0.9;
  health += allocationDelta * 0.35;
  if (state.computeAllocation >= 85) {
    happiness -= 1.5;
  }

  if (state.infra.renewableBaseload) {
    health += 2.2;
    investment += 1.1;
  } else {
    health -= 1.4;
  }
  if (state.infra.edgeAutonomy) {
    happiness += 1.6;
    health += 1.1;
  }
  if (state.infra.privacyEnclaves) {
    happiness += 1.4;
    health += 0.8;
    investment -= 0.7;
  }

  if (state.worldType === "global") {
    if (state.infra.orbitalPowerRelays) {
      health += 1.1;
      investment += 1.8;
    } else {
      investment -= 1.2;
    }
    if (state.infra.openTradeCorridors) {
      happiness += 1.3;
      investment += 1.5;
    } else {
      happiness -= 1.1;
      investment -= 1.6;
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

  const scenarioScale = 0.62;
  const solvedImpact = scenarioImpactTotal(state);
  happiness += solvedImpact.happiness * heatFactorValue * scenarioScale;
  health += solvedImpact.health * heatFactorValue * scenarioScale;
  investment += solvedImpact.investment * heatFactorValue * scenarioScale;

  const resources = evaluateResources(state);
  if (resources.depleted) {
    happiness -= 7;
    health -= 6;
    investment -= 8;
    for (const item of resources.overdrawn) {
      if (item.deficit > 0) {
        happiness -= 1.2;
        health -= 1.1;
        investment -= 1.4;
      }
    }
  }

  if (overlay?.radarDelta) {
    happiness += overlay.radarDelta.happiness;
    health += overlay.radarDelta.health;
    investment += overlay.radarDelta.investment;
  }

  if (overlay?.depletedStreak && overlay.depletedStreak >= 2) {
    happiness -= overlay.depletedStreak * 1.8;
    health -= overlay.depletedStreak * 1.6;
    investment -= overlay.depletedStreak * 2;
  }

  if (overlay?.unsolvedCount && overlay.quartersElapsed) {
    const drag = Math.min(8, overlay.unsolvedCount * 0.1 * overlay.quartersElapsed);
    happiness -= drag * 0.35;
    health -= drag * 0.3;
    investment -= drag * 0.4;
  }

  if (state.heat >= 80 && overlay?.quartersElapsed) {
    investment -= Math.min(6, overlay.quartersElapsed * 0.35);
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

export function regionLabel(state: SimState): string {
  const custom = state.regionName.trim();
  if (custom) return custom;
  if (state.regionPreset === "custom-drawn") return "Custom Drawn Border";
  return REGION_PRESETS.find((preset) => preset.id === state.regionPreset)?.label ?? "Isolated";
}

export function customizationHint(state: SimState): string {
  if (state.worldType === "global") {
    const open = 6 - state.closedZones.length;
    return `${open}/6 regions active · Customize`;
  }
  if (state.worldType === "isolated") {
    return `${regionLabel(state)} · Change country`;
  }
  const chassis = habitatChassisLabel(state);
  const openDecks = Object.values(state.deckModes).filter((mode) => mode !== "sealed").length;
  return `${chassis} · ${openDecks}/6 decks · Customize`;
}

export function habitatChassisLabel(state: SimState): string {
  return HABITAT_CHASSIS.find((item) => item.id === state.habitatChassis)?.label ?? "Habitat";
}

export function worldLabel(state: SimState): string {
  if (state.worldType === "custom" && state.customWorldDesc.trim()) {
    return state.customWorldDesc.trim().slice(0, 64);
  }
  if (state.worldType === "isolated") {
    return regionLabel(state);
  }
  if (state.worldType === "global") {
    const open = 6 - state.closedZones.length;
    return `Global · ${open} zones open`;
  }
  return getOption(WORLD_TYPES, state.worldType).label;
}

export function emulationBanner(state: SimState): string {
  if (state.worldType === "global") {
    return "ACTIVE EMULATION: GLOBAL WORLD";
  }
  if (state.worldType === "isolated") {
    return `ACTIVE EMULATION: ISOLATED COUNTRY — ${regionLabel(state).toUpperCase()}`;
  }
  const chassis = habitatChassisLabel(state).toUpperCase();
  const habitat = state.customWorldDesc.trim();
  if (!habitat) {
    return `ACTIVE EMULATION: CUSTOM HABITAT — ${chassis}`;
  }
  const shortName = habitat.split("—")[0]?.trim() || habitat;
  return `ACTIVE EMULATION: CUSTOM HABITAT — ${shortName.toUpperCase()} · ${chassis}`;
}

export function heatFactor(heat: number): number {
  return 0.75 + (heat / 100) * 0.5;
}

export type TelemetryRow = {
  id: string;
  system: string;
  policy: string;
  heatMultiplier: string;
  happiness: number;
  health: number;
  investment: number;
};

function roundDelta(value: number): number {
  return Math.round(value * 10) / 10;
}

export function telemetryRows(state: SimState): TelemetryRow[] {
  const factor = heatFactor(state.heat);
  const domainScale = 0.68;
  const world = getOption(WORLD_TYPES, state.worldType);
  const compute = getOption(COMPUTE_OPTIONS, state.computeId);
  const network = getOption(NETWORK_OPTIONS, state.networkId);
  const rows: TelemetryRow[] = [
    {
      id: "scope",
      system: "Emulation scope",
      policy: world.label,
      heatMultiplier: "1.00×",
      happiness: world.impact.happiness,
      health: world.impact.health,
      investment: world.impact.investment,
    },
    {
      id: "compute",
      system: "Chip architecture",
      policy: compute.label,
      heatMultiplier: "1.00×",
      happiness: compute.impact.happiness,
      health: compute.impact.health,
      investment: compute.impact.investment,
    },
    {
      id: "allocation",
      system: "Compute allocation",
      policy: `${state.computeAllocation}% civic share`,
      heatMultiplier: "1.00×",
      happiness: state.computeAllocation >= 85 ? -1.5 : 0,
      health: roundDelta(((state.computeAllocation - 50) / 10) * 0.35),
      investment: roundDelta(((state.computeAllocation - 50) / 10) * 0.9),
    },
    {
      id: "network",
      system: "Networking topology",
      policy: network.label,
      heatMultiplier: "1.00×",
      happiness: network.impact.happiness,
      health: network.impact.health,
      investment: network.impact.investment,
    },
    {
      id: "heat",
      system: "Decision heat",
      policy: `${state.heat}% throttle`,
      heatMultiplier: `${factor.toFixed(2)}×`,
      happiness: state.heat >= 80 ? 3 : 0,
      health: 0,
      investment: state.heat >= 80 ? -4 : 0,
    },
    {
      id: "renewable",
      system: "Renewable baseload",
      policy: state.infra.renewableBaseload ? "Online" : "Offline",
      heatMultiplier: "1.00×",
      happiness: 0,
      health: state.infra.renewableBaseload ? 2.2 : -1.4,
      investment: state.infra.renewableBaseload ? 1.1 : 0,
    },
    {
      id: "edge",
      system: "Edge autonomy",
      policy: state.infra.edgeAutonomy ? "Enabled" : "Disabled",
      heatMultiplier: "1.00×",
      happiness: state.infra.edgeAutonomy ? 1.6 : 0,
      health: state.infra.edgeAutonomy ? 1.1 : 0,
      investment: 0,
    },
    {
      id: "privacy",
      system: "Privacy enclaves",
      policy: state.infra.privacyEnclaves ? "Sealed" : "Open fabric",
      heatMultiplier: "1.00×",
      happiness: state.infra.privacyEnclaves ? 1.4 : 0,
      health: state.infra.privacyEnclaves ? 0.8 : 0,
      investment: state.infra.privacyEnclaves ? -0.7 : 0,
    },
  ];

  if (state.worldType === "global") {
    rows.push(
      {
        id: "orbital-relays",
        system: "Orbital power relays",
        policy: state.infra.orbitalPowerRelays ? "Online" : "Offline",
        heatMultiplier: "1.00×",
        happiness: 0,
        health: state.infra.orbitalPowerRelays ? 1.1 : 0,
        investment: state.infra.orbitalPowerRelays ? 1.8 : -1.2,
      },
      {
        id: "trade-corridors",
        system: "Open trade corridors",
        policy: state.infra.openTradeCorridors ? "Open" : "Restricted",
        heatMultiplier: "1.00×",
        happiness: state.infra.openTradeCorridors ? 1.3 : -1.1,
        health: 0,
        investment: state.infra.openTradeCorridors ? 1.5 : -1.6,
      },
    );
  }

  for (const domain of DOMAINS) {
    const choice = getOption(
      domain.options,
      state.domainSelections[domain.id] ?? domain.options[0].id,
    );
    rows.push({
      id: domain.id,
      system: domain.name,
      policy: choice.label,
      heatMultiplier: `${factor.toFixed(2)}×`,
      happiness: roundDelta(choice.impact.happiness * factor * domainScale),
      health: roundDelta(choice.impact.health * factor * domainScale),
      investment: roundDelta(choice.impact.investment * factor * domainScale),
    });
  }

  const scenarioScale = 0.62;
  for (const scenario of SCENARIOS) {
    const progress = state.scenarioProgress[scenario.id];
    if (!progress?.solved || !progress.responseId) continue;
    const response = findResponse(state, scenario.id, progress.responseId);
    if (!response) continue;
    rows.push({
      id: scenario.id,
      system: scenario.title,
      policy: response.label,
      heatMultiplier: `${factor.toFixed(2)}×`,
      happiness: roundDelta(response.impact.happiness * factor * scenarioScale),
      health: roundDelta(response.impact.health * factor * scenarioScale),
      investment: roundDelta(response.impact.investment * factor * scenarioScale),
    });
  }

  const resources = evaluateResources(state);
  rows.push({
    id: "resources",
    system: "Resource pool",
    policy: resources.depleted
      ? `Depleted · ${solvedCount(state)}/15 solved`
      : `${Math.round(resources.utilization * 100)}% utilized · ${solvedCount(state)}/15 solved`,
    heatMultiplier: "1.00×",
    happiness: resources.depleted ? -7 : 0,
    health: resources.depleted ? -6 : 0,
    investment: resources.depleted ? -8 : 0,
  });

  if (state.customTwist.trim().length > 0) {
    rows.push({
      id: "twist",
      system: "Youth / scenario rewrite",
      policy: state.customTwist.trim().slice(0, 48),
      heatMultiplier: "1.00×",
      happiness: state.twistBoost === "happiness" ? 5 : 0,
      health: state.twistBoost === "health" ? 5 : 0,
      investment: state.twistBoost === "investment" ? 5 : 0,
    });
  }

  if (state.worldType === "global") {
    const closed = state.closedZones.length;
    rows.push({
      id: "zones",
      system: "World zones",
      policy: `${6 - closed} open · ${closed} sealed`,
      heatMultiplier: "1.00×",
      happiness: roundDelta(-(closed * 2.4) - (closed >= 4 ? 3 : 0)),
      health: roundDelta(-(closed * 1.8) - (closed >= 4 ? 2 : 0)),
      investment: roundDelta(-(closed * 3.1) - (closed >= 4 ? 4 : 0)),
    });
  }

  if (state.worldType === "isolated") {
    rows.push({
      id: "region",
      system: "Regional boundary",
      policy: regionLabel(state),
      heatMultiplier: "1.00×",
      happiness:
        state.regionPreset === "nordic-bloc" ||
        state.regionPreset === "european-union" ||
        (state.regionPreset === "custom-drawn" && state.borderClosed)
          ? 1
          : 0,
      health:
        state.regionPreset === "nordic-bloc"
          ? 2
          : state.regionPreset === "japan" ||
              state.regionPreset === "island-nation" ||
              state.regionPreset === "singapore"
            ? 1
            : state.borderOpenness === "closed"
              ? 0.8
              : 0,
      investment:
        state.regionPreset === "singapore"
          ? 2
          : state.regionPreset === "japan" ||
              state.regionPreset === "european-union" ||
              state.regionPreset === "brazil" ||
              state.regionPreset === "custom-corridor" ||
              (state.regionPreset === "custom-drawn" && state.borderClosed)
            ? 1
            : state.regionPreset === "island-nation"
              ? -1
              : 0,
    });
  }

  if (state.worldType === "custom") {
    rows.push({
      id: "chassis",
      system: "Habitat chassis",
      policy: `${habitatChassisLabel(state)} · ${state.habitatPopulation.toLocaleString("en-US")} residents`,
      heatMultiplier: "1.00×",
      happiness: state.habitatChassis === "silo" ? -1 : 0,
      health:
        state.habitatChassis === "silo" ? 1 : state.habitatChassis === "orbital" ? -1 : 0,
      investment: state.habitatChassis === "orbital" ? 2 : 0,
    });
  }

  return rows;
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
