import { localStorage } from "@calcom/lib/webstorage";

import { cauldronClient } from "@lib/cauldron";

export const EXPERIMENT_ID = "18";

export type ExperimentArm = "control" | "treatment";

/**
 * 32-bit FNV-1a hash, kept unsigned.
 */
function fnv1a32(str: string): number {
  // Convert to UTF-8 bytes without relying on TextEncoder/Buffer.
  const data = unescape(encodeURIComponent(str));
  let hash = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    hash = Math.imul(hash ^ data.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministically assign an arm for a person. The same person id always maps
 * to the same arm, regardless of session or device.
 */
export function getExperimentArm(personId: string): ExperimentArm {
  const hash = fnv1a32(`${EXPERIMENT_ID}:${personId}`);
  return hash % 100 < 50 ? "control" : "treatment";
}

/**
 * Record exposure for the experiment once per person. The guard is scoped to
 * the person id (not the device), so a different person using the same browser
 * still records their own exposure.
 */
export function recordExposureOnce(arm: ExperimentArm, personId: string): void {
  const storageKey = `cauldron:exposure:${EXPERIMENT_ID}:${personId}`;
  if (localStorage.getItem(storageKey)) {
    return;
  }
  localStorage.setItem(storageKey, "1");
  cauldronClient.exposure(EXPERIMENT_ID, arm);
}
