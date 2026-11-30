# DukaanMitra — Voice-first shop assistant

DukaanMitra is a browser-based prototype for small retailers. It demonstrates a voice-first ledger workflow for customer credit (udhaar), payments, customer balances and daily sales.

## Start with Docker (one command)

Requirements: Docker Engine and the Docker Compose plugin.

```bash
docker compose up --build
```

Open **http://localhost:3000**. The app is served by Nginx inside the container. Stop it with `Ctrl+C`, or run `docker compose down` in another terminal.

The application starts without a `.env` file and without API keys. `.env.example` is provided as a placeholder reference; it is not required.

## Run without Docker

Open `index.html` in a recent Chrome or Edge browser. For microphone access, browsers may require localhost or HTTPS; the Docker setup provides the app at localhost.

## Demo commands

- `Add 500 udhaar for Ramesh`
- `Ramesh paid 200`
- `How much does Ramesh owe`
- `Add sale 350`
- `Show today's sales`

Choose English (India), Hindi or Kannada in the language selector. Speech recognition support and accuracy depend on browser/device capabilities, language availability, network and background noise. If voice recognition is unavailable, type the same command. The current transaction command parser is a basic prototype and is most reliable with the example English phrases above.

## Features

- Voice input through the browser Web Speech API where supported
- Speech responses through browser speech synthesis
- Add customer credit and record payments
- Look up a customer's outstanding balance
- Record sales and view a daily sales total
- Confirmation step before saving each financial transaction
- Text command fallback and sample command shortcuts
- Recent transaction history and customer balance table
- Responsive layout for mobile and desktop

## Data and security limitations

This is a hackathon demonstration, not a production accounting system. Demo records are saved in browser `localStorage` on the current device only. They are not encrypted, backed up, synchronized, or shared across devices. Do not enter real customer financial information. No real bank account, UPI or payment gateway is connected.

## GitHub submission checklist

1. Create a **public** GitHub repository named `dukaanmitra`.
2. Upload all project files, including `index.html`, `app.js`, `Dockerfile`, `docker-compose.yml`, `.env.example`, `README.md`, and the pitch/demo assets.
3. In the repository, verify the Docker files are at the root (not nested in an extra folder).
4. Test locally with `docker compose up --build` and confirm `http://localhost:3000` displays the DukaanMitra dashboard.
5. Do not commit real secrets or customer data.

## Suggested 2–3 minute demo

1. Introduce the problem of managing shop credit and sales manually.
2. Add ₹500 udhaar for Ramesh and confirm it.
3. Ask how much Ramesh owes.
4. Record a ₹200 payment and confirm it.
5. Show the updated balance and daily sales.
6. Explain the confirmation step and the prototype's current limitations honestly.
