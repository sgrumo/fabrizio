import { z } from "zod";

const envSchema = z.object({
  /** Phoenix Channels socket endpoint. Proxied through Vite in dev. */
  socketUrl: z.string().default("/socket"),
  /** Default world/lobby channel topic to join on connect. */
  worldTopic: z.string().default("world:lobby"),
});

export type Config = z.infer<typeof envSchema>;

export const config: Config = envSchema.parse({
  socketUrl: import.meta.env.VITE_SOCKET_URL,
  worldTopic: import.meta.env.VITE_WORLD_TOPIC,
});
