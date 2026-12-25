# CivicPulse ProofLoop

Run npm ci and npm run dev. The pitch opens first. Scroll through the tunnel or use the notch to navigate. Open demo enters the workspace. Choose Demo guide for the sample walkthrough.

## Product frontend interactions

- Submit an issue with category, description, location and optional photo.
- Request browser location or enter a landmark.
- See local, rule-based category/priority suggestions and candidate duplicate reports.
- Preview an AI Civic Vision result with category, severity, damage cue, suggested department, and a plain-language reason. The visible result is simulated; Gemini is not connected.
- See likely duplicate reports suggested from text/category/location cues, then group them as one incident from the admin review. The dashboard shows the group’s report count as an affected-citizen estimate. Original reports and photos remain in the incident history.
- Review the transparent priority score using severity (35%), affected reports (25%), recurrence (20%), and public safety (20%). These demo weights must be calibrated with city staff.
- Use the admin intelligence dashboard for locality hotspots, department workload, recurring-report signals, verified average close-out time, and a highest-priority unresolved queue.
- Browse and search reports; filter by status and category; open the report timeline.
- View report locations on an OpenStreetMap map.
- Switch to the sample administrator, assign a department, update status, add after-repair evidence, compare photos, and manually confirm resolution. Citizens can then verify the repair, reopen the issue, and leave feedback.
- Keep this demo's reports in the current browser using local storage.

## Demo boundaries

- Reports and people are fictional sample data. Seed map coordinates are approximate; exact location is only used when a person chooses device location.
- Civic Vision is a clearly marked prototype preview based on the form text; it does not inspect image pixels. Duplicate suggestions use simple browser rules and do not compare image embeddings. Gemini, image similarity, and municipal guideline services are not connected.
- Map tiles come from OpenStreetMap and need internet. No map API key is required for these tiles.
- **View as administrator is a demo switch, not sign-in or security.**
- The “affected citizens” estimate counts report submissions in a linked group; it is not a verified count of unique residents.
- This project has no API server, shared database, protected photo store, account system, notification service, or real municipal guideline source. Data stays in the browser that created it.
- Before any real civic deployment, implement server-side permissions, data retention and consent, protected storage, shared records, tested AI services, and municipal review.

## Libraries and motion tuning

- React 19 and Vite 8 are the app framework/build tool.
- Leaflet 1.9.4 displays OpenStreetMap tiles in the prototype.
- No API key is needed to run this local prototype or display the current OpenStreetMap tiles. Real photo understanding requires a Gemini API key and a server-side API route; keep the key out of browser code and never commit it to GitHub. No Gemini key is currently configured.
- The pitch uses Canvas and requestAnimationFrame. GSAP is optional for dialog animations.
- Lucide React provides icons.

## Main files

```text
CivicPulse_ProofLoop_Website/
├── index.html          # Page metadata and GSAP/Lenis CDN scripts
├── package.json        # Vite commands and app dependencies
├── package-lock.json
└── src/
    ├── App.jsx         # Original interactive reporting/admin prototype
    ├── PitchPage.jsx   # New ideathon pitch story and scroll animation setup
    ├── main.jsx        # React entry point and stylesheet imports
    ├── styles.css      # Existing app dashboard and interaction styles
    └── pitch.css       # New responsive pitch-page design and motion fallbacks
```
