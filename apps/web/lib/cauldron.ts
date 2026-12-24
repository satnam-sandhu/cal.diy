import { createClient } from "helix-cauldron";

/**
 * Single Cauldron client for the app. Created once at startup using the
 * server-side credentials so experiment exposure and conversion tracking share
 * the same client instance.
 */
export const cauldronClient = createClient({
  key: process.env.CAULDRON_KEY ?? "",
  host: process.env.CAULDRON_HOST ?? "",
});
