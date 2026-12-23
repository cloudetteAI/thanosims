import { useState } from "react";
import {
  CORE_RESOURCES,
  FUTURE_RESOURCE_SUGGESTIONS,
  RESOURCE_CATEGORIES,
} from "../data/scenarios";
import { LIMITS } from "../sim/limits";
import { activePool, formatResource, scopePoolLabel } from "../sim/resources";
import { sanitizeText } from "../sim/text";
import type {
  CoreResourceId,
  FutureResource,
  ResourceCategory,
  SimState,
} from "../types";
import { HoloDrawer } from "./HoloDrawer";

type ResourceDrawerProps = {
  open: boolean;
  sim: SimState;
  onClose: () => void;
  onCapacity: (resourceId: CoreResourceId, value: number) => void;
  onAddFuture: (resource: FutureResource) => void;
  onUpdateFuture: (resource: FutureResource) => void;
  onRemoveFuture: (id: string) => void;
  onResetDefaults: () => void;
};

function createFutureId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `future-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export function ResourceDrawer({
  open,
  sim,
  onClose,
  onCapacity,
  onAddFuture,
  onUpdateFuture,
  onRemoveFuture,
  onResetDefaults,
}: ResourceDrawerProps) {
  const pool = activePool(sim);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("12");
  const [unit, setUnit] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("general");

  const addCustom = () => {
    const cleaned = sanitizeText(name, LIMITS.resourceName).trim();
    const amount = Number(capacity);
    if (!cleaned || !Number.isFinite(amount)) return;
    onAddFuture({
      id: createFutureId(),
      name: cleaned,
      capacity: Math.max(
        LIMITS.minResourceCapacity,
        Math.min(LIMITS.maxResourceCapacity, Math.round(amount * 10) / 10),
      ),
      unit: sanitizeText(unit, LIMITS.resourceUnit),
      category,
    });
    setName("");
    setCapacity("12");
    setUnit("");
    setCategory("general");
  };

  return (
    <HoloDrawer
      open={open}
      kicker="POOL // FIXED BUDGET"
      title="Customize Resources"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onResetDefaults}>
            Reset Defaults
          </button>
          <button type="button" className="btn primary" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <p className="help-text">
        {scopePoolLabel(sim.worldType)} for the active emulation. Solving scenarios drains
        these lines. Future resources add capacity to a matching line, or to a general
        reserve that covers the largest remaining deficit.
      </p>

      <div className="drawer-stack">
        {CORE_RESOURCES.map((resource) => (
          <label key={resource.id} className="field">
            <span>
              {resource.label} · {resource.unit}
            </span>
            <input
              type="number"
              min={LIMITS.minResourceCapacity}
              max={LIMITS.maxResourceCapacity}
              step={1}
              value={pool[resource.id]}
              onChange={(event) => onCapacity(resource.id, Number(event.target.value))}
            />
          </label>
        ))}
      </div>

      <h3>Future resource adds</h3>
      {pool.future.length === 0 ? (
        <p className="empty-note">No future resources added for this scope yet.</p>
      ) : (
        <div className="drawer-stack">
          {pool.future.map((item) => (
            <article key={item.id} className="future-card">
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  value={item.name}
                  maxLength={LIMITS.resourceName}
                  onChange={(event) =>
                    onUpdateFuture({
                      ...item,
                      name: sanitizeText(event.target.value, LIMITS.resourceName),
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Capacity</span>
                <input
                  type="number"
                  min={LIMITS.minResourceCapacity}
                  max={LIMITS.maxResourceCapacity}
                  value={item.capacity}
                  onChange={(event) =>
                    onUpdateFuture({
                      ...item,
                      capacity: Number(event.target.value),
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Unit</span>
                <input
                  type="text"
                  value={item.unit}
                  maxLength={LIMITS.resourceUnit}
                  onChange={(event) =>
                    onUpdateFuture({
                      ...item,
                      unit: sanitizeText(event.target.value, LIMITS.resourceUnit),
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Category</span>
                <select
                  value={item.category}
                  onChange={(event) =>
                    onUpdateFuture({
                      ...item,
                      category: event.target.value as ResourceCategory,
                    })
                  }
                >
                  {RESOURCE_CATEGORIES.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="help-text">
                Adds {formatResource(item.capacity)} {item.unit || "units"} to{" "}
                {RESOURCE_CATEGORIES.find((entry) => entry.id === item.category)?.label}.
              </p>
              <button
                type="button"
                className="btn danger"
                onClick={() => onRemoveFuture(item.id)}
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}

      <p className="help-text">Quick-add 2030 capacity</p>
      <div className="chip-row">
        {FUTURE_RESOURCE_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion.name}
            type="button"
            className="chip"
            onClick={() =>
              onAddFuture({
                id: createFutureId(),
                ...suggestion,
              })
            }
          >
            + {suggestion.name}
          </button>
        ))}
      </div>

      <h3>+ Add Future Resource</h3>
      <label className="field">
        <span>Name</span>
        <input
          type="text"
          value={name}
          maxLength={LIMITS.resourceName}
          placeholder="e.g., District heat loop"
          onChange={(event) => setName(sanitizeText(event.target.value, LIMITS.resourceName))}
        />
      </label>
      <label className="field">
        <span>Capacity amount</span>
        <input
          type="number"
          min={LIMITS.minResourceCapacity}
          max={LIMITS.maxResourceCapacity}
          value={capacity}
          onChange={(event) => setCapacity(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Unit / category</span>
        <input
          type="text"
          value={unit}
          maxLength={LIMITS.resourceUnit}
          placeholder="Optional unit"
          onChange={(event) => setUnit(sanitizeText(event.target.value, LIMITS.resourceUnit))}
        />
      </label>
      <label className="field">
        <span>Applies to</span>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as ResourceCategory)}
        >
          {RESOURCE_CATEGORIES.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className="btn primary" onClick={addCustom}>
        Add Future Resource
      </button>
    </HoloDrawer>
  );
}
