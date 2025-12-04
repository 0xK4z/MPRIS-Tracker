# MPRIS-Tracker

This module provides a controller class written in TypeScript to interact with media players on Linux systems using the D-Bus protocol and the MPRIS (Media Player Remote Interfacing Specification).

The `PlayerController` class allows for monitoring specific players, retrieving current media metadata, checking playback status, and obtaining the temporal position of the track.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [API](#api)

## Prerequisites

To use this controller, the execution environment must meet the following requirements:

- **Node.js**: JavaScript runtime environment.
- **Linux Environment**: The system must use D-Bus (Desktop Bus).
- **Compatible Players**: Media players that implement the `org.mpris.MediaPlayer2` interface (e.g., SMPlayer, VLC, Rhythmbox).

## Installation

To use this module, clone the repository locally and install the listed dependencies.

```bash
git clone https://github.com/0xK4z/mpris-tracker.git
cd mpris-tracker
npm install
```

## Usage

Below is a basic example of how to instantiate and use the `PlayerController` class after installation.

```typescript
import { PlayerController } from "./PlayerController";

(async () => {
  // Initializes the controller watching specific players (e.g., smplayer)
  const controller = new PlayerController(["smplayer", "vlc"]);

  // Establishes connection with D-Bus
  await controller.getConnection();

  // Gets the interface of the first available player from the watched list
  const interfaceReady = await controller.getPlayerInterface();

  if (interfaceReady) {
    // Retrieves playback status
    const status = await controller.getPlaybackStatus();
    console.log(`Status: ${status}`);

    // Retrieves current track metadata
    const metadata = await controller.getMetadata();
    console.log("Metadata:", metadata);

    // Retrieves current position (in microseconds)
    const position = await controller.getPosition();
    console.log(`Position: ${position}`);
  }
})();
```

## Configuration

The controller's behavior can be adjusted using environment variables.

| Variable                   | Description                                     | Default                        |
| :------------------------- | :---------------------------------------------- | :----------------------------- |
| `DBUS_SESSION_BUS_ADDRESS` | Address of the session D-Bus socket.            | `unix:path=/run/user/1000/bus` |
| `DEBUG_MODE`               | Enables error logs in the console when defined. | `undefined`                    |

## API

### Constructor

```typescript
new PlayerController(watchedPlayers: string[])
```

- `watchedPlayers`: An array of strings containing the service name suffixes of the players to monitor (e.g., `['smplayer']` for `org.mpris.MediaPlayer2.smplayer`).

### Public Methods

#### `getConnection(): Promise<DBus>`

Establishes a connection with the session D-Bus. If a connection already exists, it returns the current instance.

#### `checkforPlayers(): Promise<string[]>`

Checks which of the players defined in the `watchedPlayers` list are active and available on the D-Bus.

#### `getPlayerInterface(): Promise<DBusInterface | undefined>`

Retrieves the D-Bus interface for the first active player found. This method is required before calling property reading methods (status, metadata, position).

#### `getPlaybackStatus(): Promise<playbackStatus>`

Returns the current state of playback.

- **Return**: `'Playing'`, `'Paused'`, `'Stopped'`, or `'Unknown'` in case of error.

#### `getPosition(): Promise<position>`

Returns the current playback position in the track.

- **Return**: `BigInt` representing time in microseconds. Returns `BigInt(0)` in case of error.

#### `getMetadata(): Promise<Omit<MPRISObject, "status" | "position">>`

Returns the metadata of the current media (title, artist, duration, url, etc.).

- **Return**: Object containing MPRIS/Xesam standard properties.

#### `setWatchedPlayers(watchedPlayers: string[]): void`

Updates the list of players that the controller should monitor.

- `watchedPlayers`: New array of player identifiers.

---

### Error Handling

The class implements internal exception handling to ensure execution is not interrupted if D-Bus is inaccessible or if a player is closed unexpectedly. Errors are silenced by default, returning empty or null values, unless the `DEBUG_MODE` environment variable is active.
