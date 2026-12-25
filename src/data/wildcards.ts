import type { RadarScores, ResourceCost } from "../types";

export type WildcardCounter = "power-regrid" | "compute-redistribution";

export type WildcardChoice = {
  id: string;
  label: string;
  summary: string;
  cost: ResourceCost;
  impact: RadarScores;
  environment: number;
  stability: number;
  counter?: WildcardCounter;
  clearsOutage?: boolean;
};

export type WildcardEvent = {
  id: string;
  title: string;
  body: string;
  telemetry: string;
  clue: string;
  hardClue: string;
  setsOutage?: boolean;
  choices: WildcardChoice[];
};

function cost(compute: number, power: number, capital: number, talent: number): ResourceCost {
  return { compute, power, capital, talent };
}

function impact(happiness: number, health: number, investment: number): RadarScores {
  return { happiness, health, investment };
}

export const WILDCARDS: WildcardEvent[] = [
  {
    id: "first-contact",
    title: "First Contact — Orbital Arrival",
    body: "An unidentified non-terrestrial craft drops into low orbit and holds over the active world. Power and compute demand spike as every observatory, grid desk, and defense channel lights up at once.",
    telemetry: "ORBIT // UNKNOWN CRAFT  ·  POWER DRAW RISING  ·  COMMS WINDOW OPEN",
    clue: "A scientific channel spends Compute and Talent but protects Environment and Happiness. Quarantine is cheaper now and costlier later. A sharing treaty is the cooperative middle path.",
    hardClue: "Telemetry shows a stable orbit, rising civic load, and an open handshake window.",
    choices: [
      {
        id: "contact-science",
        label: "Open a scientific channel",
        summary: "Stand up a joint observation desk and publish the first confirmed readings.",
        cost: cost(6, 3, 4, 5),
        impact: impact(3, 2, 2),
        environment: 2,
        stability: 3,
      },
      {
        id: "contact-quarantine",
        label: "Regional defense and quarantine",
        summary: "Seal airspace, raise reserve generation, and hold the craft at standoff range.",
        cost: cost(3, 7, 5, 3),
        impact: impact(-2, 1, 1),
        environment: -1,
        stability: 2,
      },
      {
        id: "contact-treaty",
        label: "Cooperative resource-sharing treaty",
        summary: "Offer a monitored exchange of power, water, and compute protocols.",
        cost: cost(4, 4, 6, 4),
        impact: impact(2, 1, 3),
        environment: 1,
        stability: 4,
      },
    ],
  },
  {
    id: "cyberattack",
    title: "Coordinated Regional Cyberattack",
    body: "A synchronized hit lands on an active region's power grid, banking rails, and compute nodes. The charter has one quarter to contain the cascade before civic services stall.",
    telemetry: "GRID // INTRUSION  ·  RAILS DEGRADED  ·  COMPUTE NODES DROPPING",
    clue: "If you built the State-Owned Power Regrid, island the clean grid. If Compute Redistribution is online, reroute around the hit region. Otherwise isolate and spend reserves.",
    hardClue: "Three civic fabrics are failing together: power, settlement, and compute.",
    choices: [
      {
        id: "cyber-island-grid",
        label: "Island the clean state grid",
        summary: "Use the Power Regrid to shed the hit feeders and keep hospitals and water on clean islands.",
        cost: cost(2, 1, 2, 2),
        impact: impact(2, 3, 2),
        environment: 2,
        stability: 5,
        counter: "power-regrid",
      },
      {
        id: "cyber-reroute-compute",
        label: "Reroute compute around the hit region",
        summary: "Use Compute Redistribution to move civic models off the compromised nodes.",
        cost: cost(1, 2, 2, 2),
        impact: impact(2, 2, 3),
        environment: 1,
        stability: 5,
        counter: "compute-redistribution",
      },
      {
        id: "cyber-isolate",
        label: "Isolate and spend reserves",
        summary: "Cut the hit region from shared rails and burn capital to keep essential services alive.",
        cost: cost(5, 6, 8, 4),
        impact: impact(-2, -1, -3),
        environment: -2,
        stability: -2,
      },
    ],
  },
  {
    id: "failed-patch",
    title: "Failed Patch Cascade",
    body: "A botched automated security patch rolls across critical infrastructure and financial rails. Outages spread, payments stall, and households feel the shock in the same afternoon.",
    telemetry: "PATCH // CASCADE  ·  OUTAGE STATE ACTIVE  ·  CAPITAL RAILS HALTED",
    clue: "Rollback plus hardship relief restores Happiness fastest. Air-gapped recovery is slower but cheaper. An architecture overhaul costs more now and prevents the next cascade.",
    hardClue: "The outage is temporary if the patch is reversed or the fabric is rebuilt.",
    setsOutage: true,
    choices: [
      {
        id: "patch-rollback",
        label: "Emergency rollback and hardship relief",
        summary: "Reverse the patch, reopen rails, and fund a short household bridge.",
        cost: cost(3, 2, 8, 4),
        impact: impact(4, 1, -1),
        environment: 0,
        stability: 4,
        clearsOutage: true,
      },
      {
        id: "patch-airgap",
        label: "Air-gapped manual recovery",
        summary: "Bring critical systems back by hand on isolated networks.",
        cost: cost(4, 3, 3, 6),
        impact: impact(1, 2, 1),
        environment: 1,
        stability: 3,
        clearsOutage: true,
      },
      {
        id: "patch-overhaul",
        label: "Resilient-architecture overhaul",
        summary: "Replace the brittle patch path with staged, reversible civic updates.",
        cost: cost(7, 4, 7, 5),
        impact: impact(1, 1, 4),
        environment: 1,
        stability: 3,
        clearsOutage: true,
      },
    ],
  },
  {
    id: "unknown-attack",
    title: "Unknown Attack — Unattributed Threat",
    body: "An unattributed attack vector hits part of the world. Telemetry is foggy: some nodes fail closed, others stay dark, and no actor claims the strike.",
    telemetry: "TRACE // INCOMPLETE  ·  VECTOR UNKNOWN  ·  CONTAINMENT WINDOW OPEN",
    clue: "If compute is healthy, isolate and trace. If the Power Regrid is built, harden the grid first. If both are thin, spend civic resilience and accept a slower diagnosis.",
    hardClue: "Partial traces, uneven outages, and no attribution. Containment comes before certainty.",
    choices: [
      {
        id: "unknown-trace",
        label: "Isolate and trace with Compute",
        summary: "Spend compute to map the vector before it jumps fabrics.",
        cost: cost(8, 2, 3, 3),
        impact: impact(1, 1, 2),
        environment: 0,
        stability: 3,
      },
      {
        id: "unknown-harden",
        label: "Harden infrastructure with the Power Regrid",
        summary: "Use the regrid to island critical loads while the trace continues.",
        cost: cost(3, 2, 3, 2),
        impact: impact(2, 2, 2),
        environment: 2,
        stability: 4,
        counter: "power-regrid",
      },
      {
        id: "unknown-resilience",
        label: "Deploy emergency civic resilience",
        summary: "Stand up shelters, manual backups, and public guidance without a full trace.",
        cost: cost(2, 4, 6, 5),
        impact: impact(2, 2, -1),
        environment: 0,
        stability: 2,
      },
    ],
  },
  {
    id: "solar-storm",
    title: "Carrington-class Solar Storm",
    body: "A severe solar storm slams the magnetosphere. Satellites flicker, long lines trip, and orbital habitats feel the particle surge first.",
    telemetry: "SPACE WEATHER // EXTREME  ·  LONG LINES TRIPPING  ·  SATCOM DEGRADED",
    clue: "A Power Regrid can island critical loads. Without it, shed noncritical demand or buy emergency shielding and accept the capital hit.",
    hardClue: "Geomagnetic indices are extreme. Long conductors and orbital assets are the first to fail.",
    choices: [
      {
        id: "storm-island",
        label: "Island critical loads on the regrid",
        summary: "Use the Power Regrid to keep care, water, and habitat climate online.",
        cost: cost(2, 2, 2, 2),
        impact: impact(2, 3, 1),
        environment: 1,
        stability: 5,
        counter: "power-regrid",
      },
      {
        id: "storm-shed",
        label: "Shed noncritical demand",
        summary: "Protect hospitals and water by dropping compute and culture loads for the storm window.",
        cost: cost(3, 2, 2, 3),
        impact: impact(-1, 2, -1),
        environment: 1,
        stability: 2,
      },
      {
        id: "storm-shield",
        label: "Buy emergency shielding and spares",
        summary: "Harden transformers and restore satcom with reserve capital.",
        cost: cost(2, 5, 8, 3),
        impact: impact(1, 1, -2),
        environment: -1,
        stability: 3,
      },
    ],
  },
  {
    id: "fiber-severance",
    title: "Subsea Compute and Fiber Severance",
    body: "A subsea cable and co-located compute spur go dark. Cross-region models stall and settlement latency spikes.",
    telemetry: "BACKBONE // CUT  ·  REGIONAL COMPUTE ISLANDED  ·  LATENCY SPIKE",
    clue: "Compute Redistribution can keep civic models alive on remaining nodes. Otherwise reroute slowly or stand up a temporary local core.",
    hardClue: "One backbone path is gone. Remaining nodes still have spare cycles if they can be reassigned.",
    choices: [
      {
        id: "fiber-redistribute",
        label: "Redistribute compute onto surviving nodes",
        summary: "Use Compute Redistribution to keep civic models running on the remaining mesh.",
        cost: cost(2, 2, 2, 2),
        impact: impact(2, 1, 3),
        environment: 0,
        stability: 5,
        counter: "compute-redistribution",
      },
      {
        id: "fiber-reroute",
        label: "Reroute over remaining corridors",
        summary: "Accept slower civic services while repair ships mobilize.",
        cost: cost(4, 2, 4, 3),
        impact: impact(-1, 0, -1),
        environment: 0,
        stability: 1,
      },
      {
        id: "fiber-local-core",
        label: "Stand up a temporary local core",
        summary: "Spend capital and talent to keep the cut region autonomous for one quarter.",
        cost: cost(5, 3, 7, 4),
        impact: impact(1, 1, 2),
        environment: 0,
        stability: 3,
      },
    ],
  },
  {
    id: "clean-windfall",
    title: "Clean Breakthrough Windfall",
    body: "A public lab publishes a verified clean-energy and materials breakthrough. The charter can open it as a commons, license it, or fold it into the Power Regrid.",
    telemetry: "LAB // VERIFIED  ·  CLEAN YIELD UP  ·  LICENSE WINDOW OPEN",
    clue: "Open commons helps Environment most. Licensing helps Investment. Folding it into a regrid helps Power and Environment together.",
    hardClue: "The breakthrough is real. The only question is who owns the yield.",
    choices: [
      {
        id: "windfall-commons",
        label: "Release it as an open commons",
        summary: "Publish the process and let every region build on it.",
        cost: cost(2, 1, 2, 3),
        impact: impact(3, 2, 1),
        environment: 6,
        stability: 3,
      },
      {
        id: "windfall-license",
        label: "License the breakthrough",
        summary: "Take a public royalty and fund the next research cycle.",
        cost: cost(1, 1, 1, 2),
        impact: impact(1, 1, 4),
        environment: 2,
        stability: 2,
      },
      {
        id: "windfall-regrid",
        label: "Fold it into the Power Regrid",
        summary: "Use the breakthrough to deepen grid efficiency if the regrid is already built.",
        cost: cost(3, 2, 3, 2),
        impact: impact(2, 2, 3),
        environment: 5,
        stability: 4,
        counter: "power-regrid",
      },
    ],
  },
  {
    id: "supply-freeze",
    title: "Autonomous Supply-Chain Freeze",
    body: "A fleet of autonomous haulers and warehouse agents halt after a shared routing fault. Food, clinic stock, and grid spares stop moving in the same hour.",
    telemetry: "LOGISTICS // FROZEN  ·  COLD CHAIN AT RISK  ·  SPARES NOT MOVING",
    clue: "Manual corridors restore flow fastest. A compute trace finds the fault. A resilience stockpile buys time if Talent is thin.",
    hardClue: "The freeze is systemic, not local. Flow returns only if routing or people take over.",
    choices: [
      {
        id: "freeze-manual",
        label: "Open manual priority corridors",
        summary: "Put human dispatch on food, medicine, and grid spares first.",
        cost: cost(2, 2, 4, 6),
        impact: impact(2, 3, 1),
        environment: 1,
        stability: 4,
      },
      {
        id: "freeze-trace",
        label: "Trace the shared routing fault",
        summary: "Spend compute to isolate the bad model and restart the fleet.",
        cost: cost(7, 2, 3, 3),
        impact: impact(1, 1, 3),
        environment: 0,
        stability: 3,
      },
      {
        id: "freeze-stockpile",
        label: "Draw the civic stockpile",
        summary: "Cover the freeze from reserve stock and rebuild later.",
        cost: cost(1, 1, 7, 2),
        impact: impact(2, 2, -2),
        environment: 0,
        stability: 2,
      },
    ],
  },
];

export const WILDCARD_IDS = WILDCARDS.map((item) => item.id);

export function getWildcard(id: string): WildcardEvent | undefined {
  return WILDCARDS.find((item) => item.id === id);
}
