# gree-ac-control

Controls Gree air conditioners over the local network, without the vendor app or cloud. One Next.js process
serves a small REST API and an installable PWA on top of it.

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

## Development

`npm run lint` formats, lints and type-checks. Conventions are in `CLAUDE.md`.
