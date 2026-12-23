import { createClient } from "helix-cauldron";

let cauldronClient: ReturnType<typeof createClient> | undefined;

function getClient() {
  if (!cauldronClient) {
    cauldronClient = createClient({
      key: process.env.CAULDRON_KEY,
      host: process.env.CAULDRON_HOST,
    });
  }
  return cauldronClient;
}

export function trackEvent(eventName: string, properties: Record<string, unknown> = {}) {
  getClient().track(eventName, properties);
}

export function identifyUser(userId: string, personProperties: Record<string, unknown> = {}) {
  getClient().identify(userId, personProperties);
}

export function exposure(experimentId: string, variant: string) {
  getClient().exposure(experimentId, variant);
}

export async function flush() {
  await getClient().flush();
}
