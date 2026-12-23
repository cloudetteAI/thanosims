import type { ComponentProps } from "react";
import { HoloDrawer } from "./HoloDrawer";
import { ScopeControls } from "./ScopeControls";
import type { SimState } from "../types";

type CustomizeDrawerProps = {
  open: boolean;
  sim: SimState;
  onClose: () => void;
} & Omit<ComponentProps<typeof ScopeControls>, "sim" | "idPrefix">;

function drawerTitle(sim: SimState): { kicker: string; title: string } {
  if (sim.worldType === "global") {
    return { kicker: "GLOBAL // WORLD REGIONS", title: "Customize the world" };
  }
  if (sim.worldType === "isolated") {
    return { kicker: "COUNTRY // REGION SCOPE", title: "Choose the country" };
  }
  return { kicker: "HABITAT // CLOSED LOOP", title: "Customize the habitat" };
}

export function CustomizeDrawer({ open, sim, onClose, ...scopeProps }: CustomizeDrawerProps) {
  const copy = drawerTitle(sim);
  return (
    <HoloDrawer open={open} kicker={copy.kicker} title={copy.title} onClose={onClose}>
      <ScopeControls sim={sim} idPrefix="customize" {...scopeProps} />
    </HoloDrawer>
  );
}
