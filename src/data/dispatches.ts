import type { RadarScores, ResourceCost, WorldTypeId } from "../types";

export type DispatchTrigger = "any" | "heat" | "resources" | "health" | "grid";

export type DispatchChoice = {
  id: string;
  label: string;
  summary: string;
  cost: ResourceCost;
  impact: RadarScores;
  stability: number;
};

export type DispatchEvent = {
  id: string;
  title: string;
  kicker: string;
  body: string;
  trigger: DispatchTrigger;
  choices: [DispatchChoice, DispatchChoice] | [DispatchChoice, DispatchChoice, DispatchChoice];
};

function cost(compute: number, power: number, capital: number, talent: number): ResourceCost {
  return { compute, power, capital, talent };
}

function impact(happiness: number, health: number, investment: number): RadarScores {
  return { happiness, health, investment };
}

export const DISPATCHES: DispatchEvent[] = [
  {
    id: "grid-peak",
    title: "Regional grid peak",
    kicker: "2030 DISPATCH // POWER",
    body: "Evening cooling load and compute demand are stacking on the same feeders. Operators need a same-quarter call before reserve margins thin.",
    trigger: "grid",
    choices: [
      {
        id: "grid-peak-shift",
        label: "Shift industrial load",
        summary: "Move flexible demand off the peak window and accept a short civic delay.",
        cost: cost(2, 1, 3, 2),
        impact: impact(1, 2, 1),
        stability: 3,
      },
      {
        id: "grid-peak-buy",
        label: "Buy emergency capacity",
        summary: "Procure short-term generation and storage at a premium to hold the peak.",
        cost: cost(1, 4, 6, 1),
        impact: impact(2, 1, -1),
        stability: 4,
      },
      {
        id: "grid-peak-curtail",
        label: "Curtail noncritical compute",
        summary: "Protect hospitals and water first. Investment work pauses until the peak clears.",
        cost: cost(3, 0, 1, 2),
        impact: impact(-1, 3, -2),
        stability: 2,
      },
    ],
  },
  {
    id: "photonic-breakthrough",
    title: "Photonic chip breakthrough",
    kicker: "2030 DISPATCH // COMPUTE",
    body: "A civic lab reports a photonic interconnect that can lift public-model throughput if the charter funds packaging and a safety review this quarter.",
    trigger: "any",
    choices: [
      {
        id: "photonic-fund",
        label: "Fund a public pilot",
        summary: "Stand up a supervised civic cluster and publish the energy and safety results.",
        cost: cost(2, 3, 5, 3),
        impact: impact(1, 1, 4),
        stability: 2,
      },
      {
        id: "photonic-license",
        label: "License and wait",
        summary: "Keep the option open without diverting this quarter's scarce talent.",
        cost: cost(1, 0, 2, 1),
        impact: impact(0, 0, 2),
        stability: 1,
      },
      {
        id: "photonic-share",
        label: "Open the process notes",
        summary: "Share the method with regional labs and accept a slower exclusive advantage.",
        cost: cost(3, 1, 2, 4),
        impact: impact(2, 1, 2),
        stability: 3,
      },
    ],
  },
  {
    id: "screen-fatigue",
    title: "Youth screen-fatigue surge",
    kicker: "2030 DISPATCH // CULTURE",
    body: "Clinic and school reports show rising sleep loss and neck strain among adolescents. Families are asking for a civic response before the next term.",
    trigger: "health",
    choices: [
      {
        id: "screen-commons",
        label: "Open evening third places",
        summary: "Staff walkable commons and makerspaces so youth have a non-feed alternative.",
        cost: cost(1, 2, 3, 4),
        impact: impact(3, 3, 0),
        stability: 3,
      },
      {
        id: "screen-limits",
        label: "Set shared-device quiet hours",
        summary: "Publish household and school quiet hours with clinic follow-up for severe cases.",
        cost: cost(2, 1, 1, 3),
        impact: impact(1, 4, 0),
        stability: 2,
      },
      {
        id: "screen-study",
        label: "Commission a six-week study",
        summary: "Measure the surge before changing culture policy. Relief is slower.",
        cost: cost(3, 0, 2, 2),
        impact: impact(0, 1, 2),
        stability: 0,
      },
    ],
  },
  {
    id: "supply-bottleneck",
    title: "Supply-chain bottleneck",
    kicker: "2030 DISPATCH // LOGISTICS",
    body: "A corridor delay is holding transformers, clinic reagents, and irrigation pumps. Procurement leads need a routing decision this quarter.",
    trigger: "any",
    choices: [
      {
        id: "supply-priority",
        label: "Priority-clear essentials",
        summary: "Give food, medicine, and grid spares a screened fast lane.",
        cost: cost(2, 1, 4, 2),
        impact: impact(1, 2, 2),
        stability: 3,
      },
      {
        id: "supply-stockpile",
        label: "Draw the civic stockpile",
        summary: "Release reserve stock now and rebuild it over the next two quarters.",
        cost: cost(0, 1, 5, 1),
        impact: impact(2, 2, -1),
        stability: 4,
      },
      {
        id: "supply-substitute",
        label: "Authorize local substitutes",
        summary: "Let districts fabricate approved substitutes and accept uneven quality.",
        cost: cost(3, 2, 2, 3),
        impact: impact(0, 1, 3),
        stability: 1,
      },
    ],
  },
  {
    id: "longevity-clinic",
    title: "Longevity clinic rollout",
    kicker: "2030 DISPATCH // HEALTH",
    body: "A preventive longevity clinic is ready to open. The charter can fund a measured launch, a wider rollout, or a delayed review.",
    trigger: "health",
    choices: [
      {
        id: "longevity-pilot",
        label: "Open a measured pilot",
        summary: "Serve high-risk cohorts first and publish outcomes before expanding.",
        cost: cost(2, 2, 4, 4),
        impact: impact(1, 4, 1),
        stability: 2,
      },
      {
        id: "longevity-wide",
        label: "Fund a wider rollout",
        summary: "Open neighborhood slots quickly and accept a heavier talent draw.",
        cost: cost(3, 3, 6, 6),
        impact: impact(2, 5, 0),
        stability: 3,
      },
      {
        id: "longevity-hold",
        label: "Hold for safety review",
        summary: "Keep current clinics in place until the protocol review closes.",
        cost: cost(1, 0, 1, 2),
        impact: impact(0, 1, 1),
        stability: 1,
      },
    ],
  },
  {
    id: "water-food",
    title: "Municipal water and food optimization",
    kicker: "2030 DISPATCH // FEEDING",
    body: "Reservoir draw and cold-chain loss are rising together. Water and food desks can share a quarter plan if the charter assigns capacity.",
    trigger: "any",
    choices: [
      {
        id: "water-reuse",
        label: "Pair reuse with vertical kitchens",
        summary: "Route reclaimed water to district growing halls and cut spoilage.",
        cost: cost(2, 3, 3, 3),
        impact: impact(2, 3, 1),
        stability: 3,
      },
      {
        id: "water-price",
        label: "Tighten peak water pricing",
        summary: "Protect household baselines and charge industrial peaks more heavily.",
        cost: cost(1, 1, 2, 2),
        impact: impact(-1, 2, 2),
        stability: 1,
      },
      {
        id: "water-trucks",
        label: "Stand up emergency tankers",
        summary: "Cover the shortfall with mobile supply while repairs continue.",
        cost: cost(0, 2, 5, 2),
        impact: impact(2, 1, -1),
        stability: 2,
      },
    ],
  },
  {
    id: "heat-backlash",
    title: "Decision-heat backlash",
    kicker: "2030 DISPATCH // GOVERNANCE",
    body: "Rapid charter moves are drawing organized pushback. Assemblies want a slower docket or a clearer public ledger before the next quarter.",
    trigger: "heat",
    choices: [
      {
        id: "heat-ledger",
        label: "Publish the decision ledger",
        summary: "Open the heat rationale, costs, and review dates to public scrutiny.",
        cost: cost(2, 0, 2, 3),
        impact: impact(3, 1, 1),
        stability: 4,
      },
      {
        id: "heat-slow",
        label: "Slow the next docket",
        summary: "Hold noncritical redesigns for one quarter and rebuild consent.",
        cost: cost(1, 1, 1, 2),
        impact: impact(2, 1, -1),
        stability: 3,
      },
      {
        id: "heat-press",
        label: "Hold the current pace",
        summary: "Keep the overhaul schedule and accept a short trust penalty.",
        cost: cost(1, 1, 2, 1),
        impact: impact(-2, 0, 2),
        stability: -2,
      },
    ],
  },
  {
    id: "talent-shortage",
    title: "Clinical and grid talent shortage",
    kicker: "2030 DISPATCH // TALENT",
    body: "Retirement and retraining lag have left care pods and substations short of certified operators. The charter must cover the gap this quarter.",
    trigger: "resources",
    choices: [
      {
        id: "talent-academy",
        label: "Open an accelerated academy",
        summary: "Stand up paid residencies for grid and clinic operators.",
        cost: cost(2, 1, 4, 2),
        impact: impact(1, 3, 2),
        stability: 3,
      },
      {
        id: "talent-mutual",
        label: "Borrow partner crews",
        summary: "Bring in screened mutual-aid teams for one quarter.",
        cost: cost(1, 1, 5, 1),
        impact: impact(1, 2, 0),
        stability: 2,
      },
      {
        id: "talent-automate",
        label: "Extend supervised automation",
        summary: "Cover routine checks with monitored systems and keep humans on exceptions.",
        cost: cost(4, 2, 3, 1),
        impact: impact(0, 1, 3),
        stability: 1,
      },
    ],
  },
  {
    id: "cyber-hygiene",
    title: "Civic network hygiene alert",
    kicker: "2030 DISPATCH // COMPUTE",
    body: "Monitoring shows a rise in credential stuffing against municipal portals. No confirmed breach, but the charter needs a containment posture.",
    trigger: "any",
    choices: [
      {
        id: "cyber-harden",
        label: "Harden identity and backups",
        summary: "Force phishing-resistant sign-in and verify offline restore drills.",
        cost: cost(4, 1, 3, 3),
        impact: impact(2, 1, 2),
        stability: 4,
      },
      {
        id: "cyber-segment",
        label: "Segment critical services",
        summary: "Isolate care, water, and grid controls from public portals this quarter.",
        cost: cost(3, 2, 2, 3),
        impact: impact(1, 2, 1),
        stability: 3,
      },
      {
        id: "cyber-watch",
        label: "Increase watch only",
        summary: "Keep services open and add overnight review. Residual risk remains.",
        cost: cost(2, 0, 1, 2),
        impact: impact(0, 0, 1),
        stability: 0,
      },
    ],
  },
  {
    id: "housing-heat",
    title: "Urban heat and housing strain",
    kicker: "2030 DISPATCH // HABITAT",
    body: "Nighttime temperatures are staying high in dense districts. Cooling access and rental stability are now a public-health issue.",
    trigger: "health",
    choices: [
      {
        id: "housing-cool",
        label: "Open cooling shelters",
        summary: "Staff libraries, clinics, and transit halls as overnight cooling sites.",
        cost: cost(1, 3, 3, 3),
        impact: impact(2, 4, 0),
        stability: 3,
      },
      {
        id: "housing-retrofit",
        label: "Fund envelope retrofits",
        summary: "Target the hottest blocks with insulation and shade before peak season.",
        cost: cost(2, 2, 6, 3),
        impact: impact(2, 3, 2),
        stability: 2,
      },
      {
        id: "housing-alert",
        label: "Issue a heat-health alert",
        summary: "Warn residents and keep clinics on extended hours without new capital works.",
        cost: cost(1, 1, 1, 2),
        impact: impact(0, 2, 0),
        stability: 1,
      },
    ],
  },
  {
    id: "research-dividend",
    title: "Public research dividend window",
    kicker: "2030 DISPATCH // INVESTMENT",
    body: "A civic research consortium can return a shared dividend if the charter matches funds this quarter. Delay leaves the window to private buyers.",
    trigger: "any",
    choices: [
      {
        id: "research-match",
        label: "Match the public stake",
        summary: "Keep the findings in the civic commons and take a measured budget hit.",
        cost: cost(3, 1, 6, 3),
        impact: impact(1, 1, 4),
        stability: 2,
      },
      {
        id: "research-share",
        label: "Take a minority share",
        summary: "Secure a smaller public claim and preserve capital for operations.",
        cost: cost(1, 0, 3, 2),
        impact: impact(0, 0, 2),
        stability: 1,
      },
      {
        id: "research-pass",
        label: "Pass this window",
        summary: "Keep the pool intact and accept that the findings may close.",
        cost: cost(0, 0, 0, 1),
        impact: impact(0, 0, -1),
        stability: 0,
      },
    ],
  },
  {
    id: "reserve-thin",
    title: "Reserve margins are thin",
    kicker: "2030 DISPATCH // RESOURCES",
    body: "One or more charter resource lines are near the floor. Advisors recommend a rebalance before the next quarter compounds the strain.",
    trigger: "resources",
    choices: [
      {
        id: "reserve-retune",
        label: "Retune high-drain work",
        summary: "Pause the costliest unsolved prep and restore a thin reserve.",
        cost: cost(-2, -2, -2, -2),
        impact: impact(1, 1, 1),
        stability: 4,
      },
      {
        id: "reserve-future",
        label: "Authorize a future add",
        summary: "Bring a small general reserve online at a capital cost.",
        cost: cost(1, 1, 4, 1),
        impact: impact(1, 0, 2),
        stability: 3,
      },
      {
        id: "reserve-hold",
        label: "Hold the current mix",
        summary: "Keep solutions in place and accept another quarter of strain risk.",
        cost: cost(0, 0, 0, 0),
        impact: impact(-1, -1, -1),
        stability: -3,
      },
    ],
  },
];

export const DISPATCH_IDS = DISPATCHES.map((item) => item.id);

export function getDispatch(id: string): DispatchEvent | undefined {
  return DISPATCHES.find((item) => item.id === id);
}

export function scaleDispatchCost(base: ResourceCost, worldType: WorldTypeId): ResourceCost {
  const factor = worldType === "global" ? 1 : worldType === "isolated" ? 0.4 : 0.15;
  const scale = (value: number) => Math.round(value * factor * 10) / 10;
  return {
    compute: scale(base.compute),
    power: scale(base.power),
    capital: scale(base.capital),
    talent: scale(base.talent),
  };
}
