import type {
  CoreResourceId,
  DomainScenario,
  RadarScores,
  ResourceCost,
  ResourceCategory,
  ScenarioResponse,
} from "../types";

export const CORE_RESOURCES: Array<{
  id: CoreResourceId;
  label: string;
  short: string;
  unit: string;
}> = [
  { id: "compute", label: "Compute", short: "COMPUTE", unit: "EFLOPS" },
  { id: "power", label: "Power / Grid", short: "POWER", unit: "GW" },
  { id: "capital", label: "Capital / Funding", short: "CAPITAL", unit: "$B" },
  { id: "talent", label: "Talent / Capacity", short: "TALENT", unit: "k FTE" },
];

export const RESOURCE_CATEGORIES: Array<{ id: ResourceCategory; label: string }> = [
  { id: "compute", label: "Compute" },
  { id: "power", label: "Power / Grid" },
  { id: "capital", label: "Capital / Funding" },
  { id: "talent", label: "Talent / Capacity" },
  { id: "general", label: "General reserve" },
];

export const FUTURE_RESOURCE_SUGGESTIONS: Array<{
  name: string;
  capacity: number;
  unit: string;
  category: ResourceCategory;
}> = [
  { name: "Fusion Baseload", capacity: 48, unit: "GW", category: "power" },
  { name: "Photonic Compute Cluster", capacity: 18, unit: "EFLOPS", category: "compute" },
  { name: "Orbital Solar Array", capacity: 36, unit: "GW", category: "power" },
  { name: "Autonomous Med-Fab", capacity: 12, unit: "k FTE", category: "talent" },
];

function cost(
  compute: number,
  power: number,
  capital: number,
  talent: number,
): ResourceCost {
  return { compute, power, capital, talent };
}

function impact(happiness: number, health: number, investment: number): RadarScores {
  return { happiness, health, investment };
}

function response(
  id: string,
  stance: ScenarioResponse["stance"],
  label: string,
  summary: string,
  resourceCost: ResourceCost,
  radar: RadarScores,
): ScenarioResponse {
  return { id, stance, label, summary, cost: resourceCost, impact: radar };
}

export const SCENARIOS: DomainScenario[] = [
  {
    id: "econ-dividend",
    domainId: "economy",
    title: "Automation dividend insolvency",
    problem:
      "By 2030, productivity gains concentrate in a few operators while household purchasing power stalls, leaving public goods underfunded.",
    responses: [
      response(
        "econ-dividend-lean",
        "lean",
        "Targeted wage floor + audit",
        "Hold the largest automation rents to a published wage floor and quarterly public audit.",
        cost(3, 2, 4, 3),
        impact(3, 2, 2),
      ),
      response(
        "econ-dividend-balanced",
        "balanced",
        "Shared efficiency dividend",
        "Route a fixed share of automation surplus into household accounts and civic maintenance.",
        cost(6, 4, 8, 5),
        impact(6, 4, 5),
      ),
      response(
        "econ-dividend-transformative",
        "transformative",
        "Universal productivity settlement",
        "Settle automation gains as a standing civic dividend with open ledgers and retraining capacity.",
        cost(11, 7, 14, 9),
        impact(8, 5, 7),
      ),
    ],
  },
  {
    id: "econ-settlement",
    domainId: "economy",
    title: "Cross-border settlement fragmentation",
    problem:
      "Payment rails, capital controls, and incompatible ledgers delay civic procurement and raise the cost of essential imports.",
    responses: [
      response(
        "econ-settlement-lean",
        "lean",
        "Priority corridor clearing",
        "Stand up a screened clearing window for food, medicine, and grid spare parts.",
        cost(4, 2, 3, 2),
        impact(2, 2, 4),
      ),
      response(
        "econ-settlement-balanced",
        "balanced",
        "Interoperable civic rails",
        "Adopt shared settlement standards for public buyers while keeping private rails competitive.",
        cost(7, 4, 6, 4),
        impact(4, 3, 6),
      ),
      response(
        "econ-settlement-transformative",
        "transformative",
        "Programmable public treasury",
        "Run civic procurement on auditable programmable settlement with real-time counterparty risk.",
        cost(12, 6, 10, 7),
        impact(5, 3, 8),
      ),
    ],
  },
  {
    id: "econ-care-work",
    domainId: "economy",
    title: "Care-work capacity gap",
    problem:
      "Unpaid and underpaid care labor suppresses workforce participation and leaves elder and child support chronically thin.",
    responses: [
      response(
        "econ-care-work-lean",
        "lean",
        "Care credit registry",
        "Recognize documented care hours in tax and benefit calculations without a full wage rewrite.",
        cost(2, 1, 4, 4),
        impact(4, 3, 2),
      ),
      response(
        "econ-care-work-balanced",
        "balanced",
        "Public care wage band",
        "Fund a professional care wage band and neighborhood respite capacity.",
        cost(4, 3, 8, 7),
        impact(6, 5, 3),
      ),
      response(
        "econ-care-work-transformative",
        "transformative",
        "Civic care utility",
        "Treat care as a staffed public utility with guaranteed coverage and portable credentials.",
        cost(7, 5, 13, 11),
        impact(8, 7, 4),
      ),
    ],
  },
  {
    id: "health-amr",
    domainId: "health",
    title: "Antimicrobial resistance surge",
    problem:
      "Hospital-acquired infections outpace last-line antibiotics, raising mortality and forcing longer, costlier stays.",
    responses: [
      response(
        "health-amr-lean",
        "lean",
        "Stewardship + isolation protocol",
        "Tighten prescribing, isolate resistant cases, and publish ward-level resistance dashboards.",
        cost(3, 3, 3, 4),
        impact(2, 4, 2),
      ),
      response(
        "health-amr-balanced",
        "balanced",
        "Regional resistance network",
        "Share sequencing, bed capacity, and pharmacy stock across the active health system.",
        cost(6, 5, 6, 6),
        impact(3, 7, 4),
      ),
      response(
        "health-amr-transformative",
        "transformative",
        "Rapid countermeasure fab",
        "Stand up local diagnostic-to-therapy loops with reserve manufacturing for resistant outbreaks.",
        cost(10, 8, 11, 9),
        impact(4, 9, 6),
      ),
    ],
  },
  {
    id: "health-prevention",
    domainId: "health",
    title: "Late-stage chronic disease load",
    problem:
      "Preventive coverage gaps push diabetes, hypertension, and respiratory disease into acute wards that are already saturated.",
    responses: [
      response(
        "health-prevention-lean",
        "lean",
        "High-risk recall lists",
        "Recall the highest-risk cohorts for labs, medication review, and home follow-up.",
        cost(3, 2, 3, 4),
        impact(3, 4, 2),
      ),
      response(
        "health-prevention-balanced",
        "balanced",
        "Neighborhood prevention loop",
        "Pair home sensing with walkable clinics and closed-loop medication adherence.",
        cost(6, 4, 6, 6),
        impact(5, 7, 4),
      ),
      response(
        "health-prevention-transformative",
        "transformative",
        "Continuous civic prevention",
        "Make prevention the default care path, with automatic escalation only when risk thresholds trip.",
        cost(11, 7, 10, 9),
        impact(6, 9, 5),
      ),
    ],
  },
  {
    id: "health-workforce",
    domainId: "health",
    title: "Clinical workforce burnout",
    problem:
      "Specialist shortages and documentation load delay time-critical care and drive experienced staff out of the system.",
    responses: [
      response(
        "health-workforce-lean",
        "lean",
        "Documentation offload",
        "Remove low-value charting and restore protected recovery time on high-acuity shifts.",
        cost(3, 2, 2, 3),
        impact(3, 3, 2),
      ),
      response(
        "health-workforce-balanced",
        "balanced",
        "Team-based coverage lattice",
        "Expand licensed team roles, shared rosters, and remote specialist backup.",
        cost(5, 3, 5, 7),
        impact(4, 6, 4),
      ),
      response(
        "health-workforce-transformative",
        "transformative",
        "Resilient clinical corps",
        "Build a standing reserve corps with portable credentials and surge housing near care hubs.",
        cost(8, 5, 9, 12),
        impact(5, 8, 5),
      ),
    ],
  },
  {
    id: "gov-opacity",
    domainId: "government",
    title: "Automated procurement opacity",
    problem:
      "Public buyers cannot reconstruct how automated awards were scored, eroding trust and inviting capture.",
    responses: [
      response(
        "gov-opacity-lean",
        "lean",
        "Award reconstruction log",
        "Require every automated award to emit a human-readable score trail within 24 hours.",
        cost(4, 2, 2, 3),
        impact(3, 1, 3),
      ),
      response(
        "gov-opacity-balanced",
        "balanced",
        "Open budget + challenge window",
        "Publish live ledgers and give affected parties a timed challenge window before funds move.",
        cost(6, 3, 4, 5),
        impact(5, 2, 5),
      ),
      response(
        "gov-opacity-transformative",
        "transformative",
        "Citizen audit fabric",
        "Let rotating assemblies inspect models, vendors, and exceptions against published outcome targets.",
        cost(9, 4, 6, 8),
        impact(7, 3, 6),
      ),
    ],
  },
  {
    id: "gov-incidents",
    domainId: "government",
    title: "Cross-agency incident lag",
    problem:
      "Cyber-physical failures span energy, health, and logistics agencies that still operate separate command pictures.",
    responses: [
      response(
        "gov-incidents-lean",
        "lean",
        "Shared incident channel",
        "Stand up a duty channel and common severity scale across the critical agencies.",
        cost(3, 3, 2, 3),
        impact(2, 3, 3),
      ),
      response(
        "gov-incidents-balanced",
        "balanced",
        "Joint operations cell",
        "Run a staffed joint cell with shared telemetry, legal authorities, and after-action clocks.",
        cost(6, 5, 4, 6),
        impact(3, 4, 5),
      ),
      response(
        "gov-incidents-transformative",
        "transformative",
        "Unified resilience command",
        "Fuse civic telemetry into one command picture with pre-authorized failover playbooks.",
        cost(11, 8, 7, 8),
        impact(4, 5, 7),
      ),
    ],
  },
  {
    id: "feed-cold-chain",
    domainId: "feeding",
    title: "Cold-chain spoilage losses",
    problem:
      "Perishable nutrition is lost between harvest, storage, and last-mile delivery, raising prices and lowering diet quality.",
    responses: [
      response(
        "feed-cold-chain-lean",
        "lean",
        "Priority cold nodes",
        "Instrument the highest-loss nodes and reroute at-risk loads before spoilage.",
        cost(3, 4, 3, 2),
        impact(2, 3, 3),
      ),
      response(
        "feed-cold-chain-balanced",
        "balanced",
        "Regional cold lattice",
        "Link farms, kitchens, and clinics on a shared cold lattice with spoilage SLAs.",
        cost(5, 7, 6, 4),
        impact(4, 6, 5),
      ),
      response(
        "feed-cold-chain-transformative",
        "transformative",
        "Closed-loop nutrition grid",
        "Pair local production with autonomous cold logistics and near-zero discard targets.",
        cost(8, 12, 10, 6),
        impact(5, 8, 6),
      ),
    ],
  },
  {
    id: "feed-soil-water",
    domainId: "feeding",
    title: "Soil and water yield constraint",
    problem:
      "Aquifer drawdown and topsoil loss cut regional yields just as heat and demand volatility increase.",
    responses: [
      response(
        "feed-soil-water-lean",
        "lean",
        "Irrigation discipline",
        "Meter the largest draws and shift the thirstiest crops off stressed basins.",
        cost(2, 3, 3, 3),
        impact(2, 3, 2),
      ),
      response(
        "feed-soil-water-balanced",
        "balanced",
        "Regenerative basin plan",
        "Fund soil cover, recycled water, and yield insurance tied to measured basin health.",
        cost(4, 6, 7, 5),
        impact(4, 6, 4),
      ),
      response(
        "feed-soil-water-transformative",
        "transformative",
        "Climate-stable food belt",
        "Combine controlled-environment production with restored watersheds for staple calories.",
        cost(7, 11, 12, 7),
        impact(5, 8, 6),
      ),
    ],
  },
  {
    id: "culture-attention",
    domainId: "culture",
    title: "Youth attention capture",
    problem:
      "Always-on personal feeds displace sleep, posture, and civic participation among adolescents and young adults.",
    responses: [
      response(
        "culture-attention-lean",
        "lean",
        "Night and school quiet hours",
        "Enforce device quiet hours in schools and residences without rebuilding the social stack.",
        cost(2, 1, 2, 2),
        impact(3, 3, 1),
      ),
      response(
        "culture-attention-balanced",
        "balanced",
        "Shared-screen social default",
        "Move routine social contact onto shared household and campus screens with healthier posture.",
        cost(5, 4, 4, 4),
        impact(6, 6, 3),
      ),
      response(
        "culture-attention-transformative",
        "transformative",
        "Embodied youth commons",
        "Replace passive feeds with staffed third places and full-body co-op labs as the default evening venue.",
        cost(7, 6, 7, 7),
        impact(8, 7, 4),
      ),
    ],
  },
  {
    id: "culture-third-places",
    domainId: "culture",
    title: "Third-place collapse",
    problem:
      "Retail and civic gathering space is converting to fulfillment-only logistics, thinning informal social infrastructure.",
    responses: [
      response(
        "culture-third-places-lean",
        "lean",
        "Evening civic hours",
        "Keep libraries, markets, and station halls open as supervised evening commons.",
        cost(1, 2, 3, 3),
        impact(4, 2, 2),
      ),
      response(
        "culture-third-places-balanced",
        "balanced",
        "Repair and makers corridors",
        "Convert surplus retail into repair shops, studios, and neighborhood exchange floors.",
        cost(3, 4, 6, 5),
        impact(6, 4, 4),
      ),
      response(
        "culture-third-places-transformative",
        "transformative",
        "Walkable culture grid",
        "Guarantee a staffed third place within a short walk of every residential cluster.",
        cost(5, 6, 10, 8),
        impact(8, 5, 5),
      ),
    ],
  },
  {
    id: "power-peak",
    domainId: "power",
    title: "Evening peak-load cascade",
    problem:
      "Compute, cooling, and residential demand stack after sunset and trip urban feeders that were sized for a flatter load.",
    responses: [
      response(
        "power-peak-lean",
        "lean",
        "Critical-load shedding plan",
        "Publish a ranked shed list and pre-cool civic buildings before the evening peak.",
        cost(3, 4, 2, 2),
        impact(2, 2, 3),
      ),
      response(
        "power-peak-balanced",
        "balanced",
        "Demand-shaped district grid",
        "Shift flexible compute and thermal storage off the peak with neighborhood batteries.",
        cost(6, 8, 5, 4),
        impact(3, 4, 6),
      ),
      response(
        "power-peak-transformative",
        "transformative",
        "Firm evening capacity",
        "Add firm storage and controllable load so evening peaks no longer cascade across feeders.",
        cost(9, 14, 9, 6),
        impact(4, 5, 8),
      ),
    ],
  },
  {
    id: "power-curtailment",
    domainId: "power",
    title: "Renewable curtailment waste",
    problem:
      "Midday clean surplus is discarded while night peaks remain fossil-backed, wasting both carbon budget and capital.",
    responses: [
      response(
        "power-curtailment-lean",
        "lean",
        "Flexible industrial offtake",
        "Offer interruptible tariffs so large loads absorb midday surplus.",
        cost(2, 3, 3, 2),
        impact(1, 2, 4),
      ),
      response(
        "power-curtailment-balanced",
        "balanced",
        "Storage + thermal reuse",
        "Store midday surplus as electricity and heat for evening civic demand.",
        cost(5, 7, 6, 3),
        impact(3, 4, 6),
      ),
      response(
        "power-curtailment-transformative",
        "transformative",
        "Always-on clean portfolio",
        "Pair long-duration storage with firm clean generation so curtailment becomes rare.",
        cost(8, 13, 11, 5),
        impact(4, 6, 8),
      ),
    ],
  },
  {
    id: "power-thermal",
    domainId: "power",
    title: "Closed-loop heat rejection limit",
    problem:
      "In dense cities and habitats, heat rejection caps both compute density and life-support reliability at the same time.",
    responses: [
      response(
        "power-thermal-lean",
        "lean",
        "Heat budget enforcement",
        "Cap noncritical compute during thermal peaks and publish the remaining heat budget.",
        cost(3, 4, 2, 2),
        impact(1, 3, 3),
      ),
      response(
        "power-thermal-balanced",
        "balanced",
        "Compute-heat civic reuse",
        "Route rejected heat into water, housing, and process loads before it is dumped.",
        cost(5, 8, 5, 4),
        impact(3, 5, 6),
      ),
      response(
        "power-thermal-transformative",
        "transformative",
        "Integrated thermal plant",
        "Rebuild the thermal plant so compute, habitat climate, and power share one rejection budget.",
        cost(9, 15, 9, 6),
        impact(4, 6, 8),
      ),
    ],
  },
];

export const SCENARIO_IDS = SCENARIOS.map((scenario) => scenario.id);

export const DEFAULT_RESPONSE_IDS = SCENARIOS.flatMap((scenario) =>
  scenario.responses.map((item) => item.id),
);

export function getScenario(id: string): DomainScenario | undefined {
  return SCENARIOS.find((scenario) => scenario.id === id);
}

export function getCoreResource(id: CoreResourceId) {
  return CORE_RESOURCES.find((item) => item.id === id) ?? CORE_RESOURCES[0];
}
