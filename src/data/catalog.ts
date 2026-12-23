import type {
  ComputeId,
  DeckId,
  DomainConfig,
  GlobalZoneId,
  HabitatChassis,
  NetworkId,
  OptionItem,
  RegionPresetId,
  WorldTypeId,
} from "../types";

export const WORLD_TYPES: [OptionItem, OptionItem, OptionItem] = [
  {
    id: "global",
    label: "Global (The World)",
    summary: "Planetary emulation with sealable world zones and a shared resource pool.",
    impact: { happiness: 6, health: 4, investment: 8 },
  },
  {
    id: "isolated",
    label: "Isolated Country / Region",
    summary: "Preselected or custom-drawn regional borders with domestic supply chains.",
    impact: { happiness: 4, health: 6, investment: 5 },
  },
  {
    id: "custom",
    label: "Custom / Isolated Use Case",
    summary: "Self-contained habitat: spaceship, silo, or orbital station.",
    impact: { happiness: 2, health: 5, investment: 9 },
  },
];

export const COMPUTE_OPTIONS: [OptionItem, OptionItem, OptionItem] = [
  {
    id: "edge",
    label: "Low-Power Edge Silicon",
    summary: "Right-sized chips placed near sensors and homes; minimal heat and energy waste.",
    impact: { happiness: 5, health: 7, investment: 9 },
  },
  {
    id: "remixed",
    label: "Remixed General-Purpose Fleet",
    summary: "Repurpose today's hardware into shared civic compute instead of chasing new silicon.",
    impact: { happiness: 6, health: 4, investment: 10 },
  },
  {
    id: "ai-core",
    label: "High-Density AI Clusters",
    summary: "Central optimization cores orchestrating energy, logistics, and preventive care.",
    impact: { happiness: 4, health: 8, investment: 3 },
  },
];

export const NETWORK_OPTIONS: [OptionItem, OptionItem, OptionItem] = [
  {
    id: "mesh",
    label: "Local Mesh / Offline-First",
    summary: "Neighborhood and habitat-local links; resilient, private, and low RF clutter.",
    impact: { happiness: 7, health: 8, investment: 8 },
  },
  {
    id: "optical",
    label: "Dedicated Optical Intranet",
    summary: "Deterministic fiber backbone inside the world with ultra-low latency and high security.",
    impact: { happiness: 6, health: 6, investment: 7 },
  },
  {
    id: "cloud",
    label: "Always-On Global Cloud",
    summary: "Ubiquitous high-bandwidth wireless everywhere; maximum reach, higher upkeep.",
    impact: { happiness: 3, health: 1, investment: 4 },
  },
];

export const DOMAINS: DomainConfig[] = [
  {
    id: "power",
    name: "Power & Energy",
    prompt: "How is civic power generated and reused?",
    options: [
      {
        id: "solar-micro",
        label: "Distributed Solar + Micro-Storage",
        summary: "Clean rooftop and district arrays paired with local batteries; quiet and resilient.",
        impact: { happiness: 7, health: 9, investment: 6 },
      },
      {
        id: "modular-nuclear",
        label: "Compact Modular Nuclear",
        summary: "Always-on, tiny-footprint baseload ideal for high-compute cities or silos.",
        impact: { happiness: 5, health: 6, investment: 9 },
      },
      {
        id: "thermal-reuse",
        label: "Demand-Shaped Grid + Thermal Reuse",
        summary: "Compute heat warms homes and water while smart scheduling flattens peak load.",
        impact: { happiness: 6, health: 7, investment: 10 },
      },
    ],
  },
  {
    id: "health",
    name: "Health",
    prompt: "How does each individual go to the doctor?",
    options: [
      {
        id: "home-biosensors",
        label: "Home Biosensors + Preventive Triage",
        summary: "Early detection at home routes people to care before small issues turn acute.",
        impact: { happiness: 8, health: 10, investment: 8 },
      },
      {
        id: "walkable-pods",
        label: "Walkable Neighborhood Care Pods",
        summary: "Five-minute human-first clinics on every block for routine care and mental health.",
        impact: { happiness: 9, health: 9, investment: 5 },
      },
      {
        id: "mega-hospitals",
        label: "AI-Assisted Central Medical Hubs",
        summary: "Concentrated high-tech diagnostics and surgery with automated scheduling.",
        impact: { happiness: 3, health: 7, investment: 7 },
      },
    ],
  },
  {
    id: "economy",
    name: "Economic",
    prompt: "How do people earn, trade, and fund public goods?",
    options: [
      {
        id: "efficiency-dividend",
        label: "4-Day Efficiency Dividend",
        summary: "Automation gains fund shared basics and give everyone more time for family and craft.",
        impact: { happiness: 10, health: 8, investment: 6 },
      },
      {
        id: "local-coop",
        label: "Skill-Credit & Local Markets",
        summary: "Direct community exchange for services, mentoring, and neighborhood trades.",
        impact: { happiness: 8, health: 6, investment: 7 },
      },
      {
        id: "capital-pool",
        label: "High-Automation Capital Pool",
        summary: "Maximal productivity output reinvested into infrastructure and R&D.",
        impact: { happiness: 4, health: 4, investment: 10 },
      },
    ],
  },
  {
    id: "government",
    name: "Government",
    prompt: "How are rules set and decisions made?",
    options: [
      {
        id: "citizen-assemblies",
        label: "Citizen Assemblies + Open Budgets",
        summary: "Rotating residents deliberate on priorities with real-time public spending ledgers.",
        impact: { happiness: 9, health: 6, investment: 7 },
      },
      {
        id: "micro-councils",
        label: "Local Council Micro-Governance",
        summary: "Small district councils tune rules to local culture with fast feedback loops.",
        impact: { happiness: 8, health: 5, investment: 6 },
      },
      {
        id: "outcome-board",
        label: "Technocratic Outcome Board",
        summary: "Small specialist board held strictly to published Happiness, Health, and ROI targets.",
        impact: { happiness: 4, health: 7, investment: 9 },
      },
    ],
  },
  {
    id: "feeding",
    name: "Feeding",
    prompt: "How does everyone get fed?",
    options: [
      {
        id: "vertical-kitchens",
        label: "Vertical Hydroponics + Shared Kitchens",
        summary: "Fresh greens grown steps away paired with vibrant neighborhood dining halls.",
        impact: { happiness: 9, health: 9, investment: 7 },
      },
      {
        id: "regional-farms",
        label: "Regional Regenerative Farms",
        summary: "Short farm-to-table loops prioritizing soil health, seasonal produce, and zero waste.",
        impact: { happiness: 8, health: 10, investment: 6 },
      },
      {
        id: "precision-logistics",
        label: "Precision Nutrition + Auto-Logistics",
        summary: "Tailored macro-balanced meals delivered efficiently with near-zero spoilage.",
        impact: { happiness: 5, health: 8, investment: 9 },
      },
    ],
  },
  {
    id: "culture",
    name: "Shopping & Culture",
    prompt: "How do youth engage, and how do people connect and shop?",
    options: [
      {
        id: "wall-facetime",
        label: "Wall-Mounted FaceTime + Shared Screens",
        summary: "No personal phone scrolling; built-in living-room screens keep posture healthy and end tech neck.",
        impact: { happiness: 9, health: 10, investment: 8 },
      },
      {
        id: "simulated-vr",
        label: "Simulated VR Social Commons",
        summary: "Youth meet in active, full-body spatial VR plazas and co-op worlds instead of phone feeds.",
        impact: { happiness: 8, health: 6, investment: 7 },
      },
      {
        id: "third-places",
        label: "In-Person Neighborhood Third Places",
        summary: "Walkable plazas, local makerspaces, and repair/swap shops replace passive scrolling.",
        impact: { happiness: 10, health: 9, investment: 6 },
      },
    ],
  },
];

export const GLOBAL_ZONES: Array<{ id: GlobalZoneId; label: string; short: string }> = [
  { id: "north-america", label: "North America", short: "N. AMERICA" },
  { id: "south-america", label: "South America", short: "S. AMERICA" },
  { id: "europe", label: "Europe", short: "EUROPE" },
  { id: "africa", label: "Africa", short: "AFRICA" },
  { id: "asia-pacific", label: "Asia-Pacific", short: "ASIA-PAC" },
  { id: "polar-maritime", label: "Polar", short: "POLAR" },
];

export const NORTHERN_BLOC_ZONES: GlobalZoneId[] = ["north-america", "europe", "polar-maritime"];

export const REGION_PRESETS: Array<{ id: Exclude<RegionPresetId, "custom-drawn">; label: string }> = [
  { id: "united-states", label: "United States" },
  { id: "european-union", label: "European Union" },
  { id: "japan", label: "Japan" },
  { id: "nordic-bloc", label: "Nordic Bloc" },
  { id: "singapore", label: "Singapore" },
  { id: "brazil", label: "Brazil" },
  { id: "island-nation", label: "Island Nation" },
  { id: "custom-corridor", label: "Custom Corridor" },
];

export const COUNTRY_QUICK_PRESETS: Array<{
  id: RegionPresetId;
  label: string;
}> = [
  { id: "united-states", label: "United States" },
  { id: "european-union", label: "European Union" },
  { id: "japan", label: "Japan" },
  { id: "nordic-bloc", label: "Nordic Bloc" },
  { id: "singapore", label: "Singapore" },
  { id: "brazil", label: "Brazil" },
  { id: "custom-drawn", label: "Custom Drawn Border" },
];

export const BORDER_OPENNESS: Array<{
  id: "closed" | "selective" | "open";
  label: string;
  detail: string;
}> = [
  { id: "closed", label: "Closed", detail: "Tight domestic control, slower trade" },
  { id: "selective", label: "Selective", detail: "Screened corridors with partner lanes" },
  { id: "open", label: "Open", detail: "Open exchange with neighboring regions" },
];

export const HABITAT_CHASSIS: Array<{ id: HabitatChassis; label: string; summary: string }> = [
  { id: "spaceship", label: "Spaceship", summary: "Sleek 2030 hull with a living cutaway." },
  { id: "silo", label: "Subterranean Silo", summary: "Hardened vertical habitat with stacked decks." },
  { id: "orbital", label: "Orbital Station", summary: "Ring station with modular civic compartments." },
];

export const HABITAT_DECKS: Array<{ id: DeckId; label: string; short: string }> = [
  { id: "bridge", label: "Bridge / Gov", short: "BRIDGE" },
  { id: "bio", label: "Bio-Hydroponics", short: "BIO" },
  { id: "care", label: "Care / Med Bay", short: "CARE" },
  { id: "culture", label: "Youth / Culture Commons", short: "CULTURE" },
  { id: "compute", label: "Compute Core", short: "COMPUTE" },
  { id: "power", label: "Power / Drive", short: "POWER" },
];

export const DOMAIN_TAB_ORDER: DomainConfig["id"][] = [
  "economy",
  "health",
  "government",
  "feeding",
  "culture",
  "power",
];

export const WORLD_TYPE_IDS: WorldTypeId[] = ["global", "isolated", "custom"];
export const COMPUTE_IDS: ComputeId[] = ["edge", "remixed", "ai-core"];
export const NETWORK_IDS: NetworkId[] = ["mesh", "optical", "cloud"];
export const DOMAIN_IDS = DOMAINS.map((domain) => domain.id);
export const GLOBAL_ZONE_IDS: GlobalZoneId[] = GLOBAL_ZONES.map((zone) => zone.id);
export const REGION_PRESET_IDS: RegionPresetId[] = [
  ...REGION_PRESETS.map((preset) => preset.id),
  "custom-drawn",
];
export const HABITAT_CHASSIS_IDS: HabitatChassis[] = HABITAT_CHASSIS.map((item) => item.id);
export const DECK_IDS: DeckId[] = HABITAT_DECKS.map((deck) => deck.id);
export const DECK_MODES = ["active", "expanded", "sealed"] as const;

export function getOption(
  list: [OptionItem, OptionItem, OptionItem],
  id: string,
): OptionItem {
  return list.find((item) => item.id === id) ?? list[0];
}

export function getDomain(id: string): DomainConfig {
  return DOMAINS.find((domain) => domain.id === id) ?? DOMAINS[0];
}
