# Assemble

[![CI](https://github.com/turrz/ton-assemble/actions/workflows/ci.yml/badge.svg)](https://github.com/turrz/ton-assemble/actions/workflows/ci.yml)

Assemble is a Telegram Mini App for building and publishing a website on a `.ton` domain in four steps: connect a wallet, prove you own the domain, design the page, publish it on chain.

Under the hood it is a TypeScript monorepo with a Fastify API, a Telegram bot, a React Mini App, SQLite persistence, TON Connect wallet linking, on-chain `.ton` ownership checks, and TON DNS publish flows.

## Features

- Four-step guided flow inside Telegram: wallet, domain, design, publish
- Section-based site builder with templates, a style panel, and a live preview that re-renders as you type
- Works with any `.ton` domain you own; ownership is verified on mainnet
- TON wallet linking through Telegram Web App init data
- Site preview and public slug routes
- Telegram bot entry point with app and preview commands
- Publish flow for TON DNS site records
- Optional TON Storage or ADNL reverse-proxy publishing mode
- SQLite data layer with automatic startup migrations

## Screenshots

Black on white, a serif for headings, and one piece of artwork per step. The flow below is the full user journey.

<p align="center">
  <img src="assets/screenshots/cover.png" width="300" alt="Cover screen with the Assemble wordmark and a Get started button">
  <img src="assets/screenshots/connect.png" width="300" alt="Step 1 of 4: connect your wallet">
</p>
<p align="center"><em>The cover opens the four-step flow. Step 1 connects a TON wallet through TON Connect.</em></p>

<p align="center">
  <img src="assets/screenshots/domains.png" width="300" alt="Step 2 of 4: prove you own the domain, with a checklist of verified domains">
  <img src="assets/screenshots/builder.png" width="300" alt="Step 3 of 4: design your site, with domain and slug fields above the live preview">
</p>
<p align="center"><em>Step 2 verifies `.ton` ownership on chain and lists your domains as a checklist. Step 3 opens the builder.</em></p>

<p align="center">
  <img src="assets/screenshots/builder-sections.png" width="300" alt="Builder template list under the Template, Sections and Style tabs">
  <img src="assets/screenshots/preview.png" width="300" alt="Step 4 of 4: review and publish, showing the rendered site">
</p>
<p align="center"><em>Pick a template, then edit sections and style while the preview updates. Step 4 shows exactly what visitors will see.</em></p>

<p align="center">
  <img src="assets/screenshots/publish.png" width="300" alt="Publish screen with a QR code to sign the DNS update in a wallet">
  <img src="assets/screenshots/sites.png" width="300" alt="My sites list with published and draft sites">
</p>
<p align="center"><em>Sign the DNS update by QR or in-app to go live. My sites and Support live in the menu.</em></p>

## Tech Stack

- **Language:** TypeScript
- **Runtime:** Node.js 20
- **API:** Fastify
- **Bot:** Telegraf
- **Web:** React, Vite, Tailwind CSS, Newsreader and Figtree via Google Fonts
- **Validation:** Zod
- **Database:** SQLite, better-sqlite3
- **TON:** `@ton/core`, `@ton/ton`, TON Connect
- **Monorepo:** npm workspaces (pnpm-compatible scripts)
- **Deployment:** Docker, docker-compose

## Architecture

Assemble is organized as a small monorepo:

- The Telegram bot opens the Mini App and provides helper commands.
- The web app uses Telegram init data to authenticate API requests.
- The API verifies Telegram init data, stores users, domains, and sites, renders templates, and prepares TON DNS transactions.
- Shared packages isolate database access, TON client logic, DNS operations, storage integration, and template rendering.

The API serves both JSON endpoints and the built Mini App and static site pages from the same origin.

## Project Structure

```text
apps/
  api/      Fastify API, public routes, services, auth middleware
  bot/      Telegram bot
  web/      React Telegram Mini App

packages/
  blockchain/  TON client helpers
  db/          SQLite access layer
  dns/         .ton ownership and DNS transaction logic
  storage/     TON Storage integration
  templates/   Static website templates
```

## Quick Start

### Prerequisites

- Node.js 20+
- npm (recommended) or pnpm
- Telegram bot token from [BotFather](https://t.me/BotFather)
- TON mainnet RPC endpoint

### Install dependencies

```bash
npm install
```

### Configure environment

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env
```

Fill in the required values before starting the services:

- `BOT_TOKEN`
- `PUBLIC_BASE_URL`
- `TON_RPC_URL`
- either `TON_PROXY_ADNL_HEX` or all `TON_STORAGE_*` variables

Set `VITE_API_URL` in `apps/web/.env` to the same public origin as `PUBLIC_BASE_URL`.

### Build

Build shared packages and apps in dependency order:

```bash
npm run build --workspace=@ton-site-builder/db
npm run build --workspace=@ton-site-builder/blockchain
npm run build --workspace=@ton-site-builder/dns
npm run build --workspace=@ton-site-builder/storage
npm run build --workspace=@ton-site-builder/templates
npm run build --workspace=@ton-site-builder/api
npm run build --workspace=@ton-site-builder/bot
npm run build --workspace=@ton-site-builder/web
cp -r apps/web/dist/* apps/api/public/
```

### Run locally

Start the API and bot:

```bash
npm run dev --workspace=@ton-site-builder/api
npm run dev --workspace=@ton-site-builder/bot
```

Run the web app during frontend development:

```bash
cd apps/web
npm run dev
```

Telegram Mini Apps require HTTPS in production. For local end-to-end Telegram testing, use a secure tunnel and set `PUBLIC_BASE_URL` and `VITE_API_URL` to the public HTTPS URL.

### Docker

With `.env` configured, build and start both services:

```bash
docker compose up --build
```

The API is exposed on the port defined by `PORT` (default `3000`). SQLite data is persisted in `./data`.

## Environment Variables

Root `.env`:

```env
BOT_TOKEN=your_telegram_bot_token
PUBLIC_BASE_URL=https://your-public-app-url
WEBAPP_PATH=
DB_PATH=./data/assemble.sqlite
PORT=3000

TON_RPC_URL=https://mainnet-v4.tonhubapi.com
TON_NETWORK=mainnet

# Publishing mode A: ADNL reverse proxy
TON_PROXY_ADNL_HEX=

# Publishing mode B: TON Storage
TON_STORAGE_DAEMON_BIN=
TON_STORAGE_DAEMON_HOST=
TON_STORAGE_DB_PATH=

# Optional support links
DONATE_TON_ADDRESS=
DONATE_TEXT=
CONTACT_TELEGRAM=
CONTACT_X=
CONTACT_EMAIL=
```

Web app `.env`:

```env
VITE_API_URL=https://your-public-app-url
VITE_TON_NETWORK=mainnet
# Optional: link behind the GitHub mark in the app menu and Support page
VITE_GITHUB_URL=https://github.com/ByYefimenko/ton-assemble
```

## License

MIT
