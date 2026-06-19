import { z } from "zod";

/** A position on the ground plane. `y` is height; movement is on x/z. */
export const vec3 = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
});
export type Vec3 = z.infer<typeof vec3>;

export const player = z.object({
  id: z.string(),
  name: z.string(),
  position: vec3,
});
export type Player = z.infer<typeof player>;

/**
 * Inbound events pushed by the server. Each variant carries `event` so the
 * client can pattern-match exhaustively over the union.
 */
export const serverEvent = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("world:state"),
    players: z.array(player),
  }),
  z.object({
    event: z.literal("player:joined"),
    player,
  }),
  z.object({
    event: z.literal("player:left"),
    id: z.string(),
  }),
  z.object({
    event: z.literal("player:moved"),
    id: z.string(),
    position: vec3,
  }),
]);
export type ServerEvent = z.infer<typeof serverEvent>;

/** Outbound messages the client pushes to the server. */
export const clientMessage = {
  move: (position: Pick<Vec3, "x" | "z">) => ({ event: "move", position }),
} as const;

/**
 * Parse a raw channel payload into a typed `ServerEvent`. The Phoenix channel
 * delivers the event name separately from the body, so we merge them before
 * validating against the discriminated union.
 */
export function parseServerEvent(
  event: string,
  payload: unknown,
): ServerEvent | null {
  const result = serverEvent.safeParse({
    event,
    ...(payload as Record<string, unknown>),
  });
  return result.success ? result.data : null;
}
