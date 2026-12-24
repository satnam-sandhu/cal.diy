import { createClient } from "helix-cauldron";

import { localStorage } from "@calcom/lib/webstorage";

export const EXPERIMENT_ID = "17";

export type ExperimentArm = "control" | "treatment";

/**
 * Single shared Cauldron client for the app, created once at startup from the
 * environment-provided key and host.
 */
export const cauldronClient = createClient({
  key: process.env.CAULDRON_KEY,
  host: process.env.CAULDRON_HOST,
});

const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * 32-bit FNV-1a hash, returned as an unsigned integer.
 */
function fnv1a32(input: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

/**
 * Deterministically assigns a person to "control" or "treatment".
 * The app chooses the arm; the SDK does not assign or fetch weights.
 */
export function selectArm(personId: string): ExperimentArm {
  const hash = fnv1a32(`${EXPERIMENT_ID}:${personId}`);
  return hash % 100 < 50 ? "control" : "treatment";
}

/**
 * Records exposure exactly once per (experiment, person). The guard is scoped
 * to the person id (not the device) so a second person on the same browser
 * still records their own exposure.
 */
export function recordExposureOnce(personId: string, arm: ExperimentArm): void {
  const exposureKey = `cauldron:exposure:${EXPERIMENT_ID}:${personId}`;
  if (localStorage.getItem(exposureKey)) {
    return;
  }
  cauldronClient.exposure(EXPERIMENT_ID, arm);
  localStorage.setItem(exposureKey, "1");
}
