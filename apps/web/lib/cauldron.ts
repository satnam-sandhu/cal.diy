import { createClient } from "helix-cauldron";

/**
 * Cauldron experiment client.
 *
 * Created once at startup and reused across the app for recording experiment
 * exposures and metric events.
 */
export const cauldron = createClient({
  key: process.env.CAULDRON_KEY,
  host: process.env.CAULDRON_HOST,
});
