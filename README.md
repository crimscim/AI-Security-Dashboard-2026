# AI-Security-Dashboard-2026

Real-time AI security monitoring entrypoint.

Running the program prints the live-monitoring status and performs one threat update.

## Run

```bash
node app.js
```

The same command is available through npm:

```bash
npm start
```

## Test

```bash
npm test
```

Requires Node.js 22 or newer. The program has no third-party dependencies.

## On iPhone

Open `index.html` in Safari, served over HTTP so the status file can load. The page shows the same status the program prints. In Safari, use Share and then Add to Home Screen. The page uses the safe areas of the phone and works as a standalone web app.

The same page has the course Cybersikkerhet fra scratch, priced at 60 kr. Oversikt keeps the live status. Kurs is the introductory course plus Kali Linux, one tool per chapter. Læreplan reorders, hides and adds chapters. The price stays 60 kr. A purchase is stored in the browser only; card and Vipps are not connected.

From the repo root:

```bash
npm run serve
```

That serves the phone page on `http://127.0.0.1:8080/`. The same static files are what Cursor publishes as the cloud app.
