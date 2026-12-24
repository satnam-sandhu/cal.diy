import { createClient } from "helix-cauldron";

import { localStorage } from "@calcom/lib/webstorage";

export const EXPERIMENT_ID = "14";

export type ExperimentArm = "control" | "treatment";

/**
 * The helix-cauldron client. Created once and shared across the app.
 */
export const cauldron = createClient({
  key: process.env.CAULDRON_KEY,
  host: process.env.CAULDRON_HOST,
});

/**
 * 32-bit FNV-1a hash. The result is kept unsigned.
 */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5; // FNV-1a offset basis
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193); // FNV prime
  }
  return hash >>> 0;
}

/**
 * Deterministically selects an arm for a person. Hashing the experiment id and
 * person id means the same person always receives the same arm.
 */
export function selectArm(personId: string): ExperimentArm {
  const bucket = fnv1a32(`${EXPERIMENT_ID}:${personId}`) % 100;
  return bucket < 50 ? "control" : "treatment";
}

/**
 * Records an exposure for the experiment once per person. The guard is scoped
 * to the person id (not the device), so a different person on the same browser
 * still records their own exposure.
 */
export function recordExposure(personId: string, arm: ExperimentArm): void {
  const exposureKey = `cauldron:exposure:${EXPERIMENT_ID}:${personId}`;
  if (localStorage.getItem(exposureKey)) {
    return;
  }
  cauldron.exposure(EXPERIMENT_ID, arm);
  localStorage.setItem(exposureKey, "1");
}
