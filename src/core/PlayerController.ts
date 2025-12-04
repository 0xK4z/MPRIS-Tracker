import { EventEmitter } from "events";
import { DBus, DBusInterface } from "dbus-sdk";
import { MPRISObject } from "../types/types.js";
import { playbackStatus, position } from "../types/types.js";

const MPRIS_PREFIX = "org.mpris.MediaPlayer2.";
const MPRIS_OBJECT_PATH = "/org/mpris/MediaPlayer2";
const MPRIS_PLAYER_IFACE = "org.mpris.MediaPlayer2.Player";

const DBUS_SERVICE = "org.freedesktop.DBus";
const DBUS_PATH = "/org/freedesktop/DBus";
const DBUS_IFACE = "org.freedesktop.DBus";

export class PlayerController extends EventEmitter {
  private dbus: DBus | null = null;
  private playerInterface: DBusInterface | undefined;
  private watchedPlayers: string[];

  constructor(watchedPlayers: string[]) {
    super();
    this.watchedPlayers = watchedPlayers;
  }

  public async getConnection(): Promise<DBus> {
    if (this.dbus) return this.dbus;

    const busAddress = process.env.DBUS_SESSION_BUS_ADDRESS || 'unix:path=/run/user/1000/bus';

    this.dbus = await DBus.connect({
      busAddress,
    });

    return this.dbus;
  }

  private async getPlayersList(): Promise<string[]> {
    if (!this.dbus) return [];

    try {
      const [names] = await this.dbus.invoke({
        service: DBUS_SERVICE,
        objectPath: DBUS_PATH,
        interface: DBUS_IFACE,
        method: "ListNames",
        signature: "",
      });

      const allNames: string[] = names;

      const allPlayers = allNames.filter(
        (name) => name.startsWith(MPRIS_PREFIX) && !name.startsWith(":")
      );
      return allPlayers;
    } catch (error) {
      if (process.env.DEBUG_MODE) {
        console.error(error);
      }
      return [];
    }
  }

  public async checkforPlayers(): Promise<string[]> {
    if (!this.watchedPlayers?.length) return [];
    const playerList = await this.getPlayersList();

    if (!playerList?.length) return [];

    const expectedServiceName = new Set(
      this.watchedPlayers.map((p) => MPRIS_PREFIX + p)
    );
    const serviceNames = playerList.filter((player) =>
      expectedServiceName.has(player)
    );

    return serviceNames;
  }

  public async getPlayerInterface() {
    if (this.playerInterface) return this.playerInterface;
    if (!this.dbus) await this.getConnection();

    const [serviceName] = await this.checkforPlayers();
    try {
      const playerInterface = await this.dbus?.getInterface(
        serviceName,
        MPRIS_OBJECT_PATH,
        MPRIS_PLAYER_IFACE
      );

      this.playerInterface = playerInterface;

      return this.playerInterface;
    } catch (error) {
      if (process.env.DEBUG_MODE) {
        console.error(error);
      }
      return;
    }
  }

  public async getPosition(): Promise<position>{
    try {
      const position: position =
        await this.playerInterface?.property.Position.get();
      return position as position;
    } catch (error) {
      if (process.env.DEBUG_MODE) {
        console.error(error);
      }
      return BigInt(0);
    }
  }

  public async getPlaybackStatus(): Promise<playbackStatus> {
    try {
      const playbackStatus: playbackStatus =
        await this.playerInterface?.property.PlaybackStatus.get();
      return playbackStatus;
    } catch (error) {
      if (process.env.DEBUG_MODE) {
        console.error(error);
      }
      return 'Unknown';
    }
  }

  public async getMetadata(): Promise<Omit<MPRISObject, "status" | "position">>{
    try {
      const playerMetadata =
        await this.playerInterface?.property.Metadata.get();
      return playerMetadata as Omit<MPRISObject, 'status' | 'position'>;
    } catch (error) {
      if (process.env.DEBUG_MODE) {
        console.error(error);
      }
      return {
        "xesam:title": '',
        'mpris:length': BigInt(0),
        'xesam:url': '',
      };
    }
  }

  public setWatchedPlayers(watchedPlayers: string[]) {
    if (!watchedPlayers.length) return;
    this.watchedPlayers = watchedPlayers;
  }
}
