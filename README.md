# KlimaX

Controls Gree air conditioners over the local network, without the vendor app or cloud. One Next.js process
serves a small REST API and an installable PWA on top of it.

<p align="center">
  <img src="docs/screenshots/folded.png" alt="KlimaX on a narrow phone-width screen" width="280">
  &nbsp;&nbsp;
  <img src="docs/screenshots/unfolded.png" alt="KlimaX on a wide/unfolded screen" width="420">
</p>

The same layout reflows between a folded phone's narrow screen and an unfolded or desktop-width one: the mode
and fan controls move from stacked below the temperature dial to a side column next to it.

## Features

- Local control only: talks to each unit directly over LAN UDP, no vendor account or cloud round-trip
- Installable PWA (Android and iOS), one card per unit: power, mode, target temperature, fan speed, swing,
  and the other toggles the units expose
- Versioned REST API, usable by scripts or other tools independently of the UI
- Single shared password, no user accounts; the backend is the only thing that needs to trust the units

## Setup

```sh
npm install
cp .env.example .env.local   # set APP_PASSWORD
npm run dev                  # http://localhost:3100
```

For production run `npm run build` and `npm start` as a long-lived Node server (not serverless: unit keys, cached
state and the poller live in memory). Units are found by UDP broadcast on port 7000; if broadcasts cannot reach
them (for example from a bridged container), list their addresses in `GREE_SCAN_TARGETS`.

The units themselves have no authentication, so everything except the login page requires the password. Serve the
app over HTTPS or a VPN when it is reachable from outside the LAN, and never forward UDP 7000.

## Docker

The included `Dockerfile` builds a slim standalone image:

```sh
docker build -t klimax .
docker run -p 3000:3000 --env-file .env.local klimax
```

Keep the container's port bound to the LAN only (or put it behind a reverse proxy for remote access) rather
than exposing it directly. If the units aren't reachable by broadcast from inside the container's network,
set `GREE_SCAN_TARGETS` to their addresses.

## API

Log in with `POST /api/login` (`{"password": "…"}`, sets a session cookie) or send the password as
`Authorization: Bearer …`.

| Request | Purpose |
|---|---|
| `GET /api/v1/units` | All discovered units with their last known state |
| `GET /api/v1/units/:id` | One unit (`id` is its MAC address without separators) |
| `PATCH /api/v1/units/:id` | Change settings; send only the fields to change |

Fields accepted by `PATCH`: `power`, `mode` (`auto`, `cool`, `dry`, `fan`, `heat`), `targetTemp` (16 to 30),
`fanSpeed` (0 is auto, 1 to 5), `quiet`, `turbo`, `light`, `health`, `xfan`, `energySaving`, `swingVertical` and
`swingHorizontal` (0 stopped, 1 full swing, 2 to 6 fixed positions).

A unit's `reachable` flag only turns false once its last known state is more than a few seconds stale, so a
single missed poll (normal for this protocol) doesn't flicker the UI.

## How it works

Units are controlled over a local UDP protocol on port 7000: a broadcast scan finds them, an unauthenticated
bind exchange gets a per-unit device key, and encrypted request/response packets read status or send commands.
There's no reliability layer in the protocol itself, so the client retries a few times per request and the
backend tolerates an occasional dropped reply rather than treating it as an outage.

## Development

`npm run lint` formats, lints and type-checks. Conventions are in `CLAUDE.md`.
