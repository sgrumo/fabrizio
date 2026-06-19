import { Channel, Socket } from "phoenix";
import { match } from "ts-pattern";
import type { Announcer } from "@/a11y/announcer";
import { config } from "@/config";
import type { World } from "@/game/world";
import { clientMessage, parseServerEvent, type ServerEvent } from "@/net/protocol";

export interface Connection {
  move(position: { x: number; z: number }): void;
  disconnect(): void;
}

/** Events the channel may push that we route through the protocol parser. */
const SERVER_EVENTS = [
  "world:state",
  "player:joined",
  "player:left",
  "player:moved",
] as const;

/**
 * Opens the Phoenix socket, joins the world channel, and dispatches every
 * inbound event to the world (visual) and announcer (accessible) sinks.
 */
export function connect(world: World, announcer: Announcer): Connection {
  const socket = new Socket(config.socketUrl, {});
  socket.connect();

  const channel = socket.channel(config.worldTopic, {});
  for (const name of SERVER_EVENTS) {
    channel.on(name, (payload: unknown) => {
      const parsed = parseServerEvent(name, payload);
      if (parsed) dispatch(parsed, world, announcer);
    });
  }

  channel
    .join()
    .receive("ok", () => announcer.announce("Connected to the world."))
    .receive("error", () => announcer.announce("Could not join the world."));

  return {
    move: (position) => void channel.push("move", clientMessage.move(position)),
    disconnect: () => closeChannel(channel, socket),
  };
}

function dispatch(event: ServerEvent, world: World, announcer: Announcer): void {
  match(event)
    .with({ event: "world:state" }, ({ players }) => {
      world.sync(players);
      announcer.announce(`${players.length} players in the world.`);
    })
    .with({ event: "player:joined" }, ({ player }) => {
      world.upsert(player);
      announcer.announce(`${player.name} joined.`);
    })
    .with({ event: "player:left" }, ({ id }) => {
      world.remove(id);
      announcer.announce("A player left.");
    })
    .with({ event: "player:moved" }, ({ id, position }) => {
      world.move(id, position);
    })
    .exhaustive();
}

function closeChannel(channel: Channel, socket: Socket): void {
  channel.leave();
  socket.disconnect();
}
