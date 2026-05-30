# Shift Report & Handover Generator

A simple static web application for recording shift progress, generating a summary and handover, and exporting the result to DOCX or PDF.

## How to use

1. Serve the folder over HTTP instead of opening `index.html` directly.
   - From PowerShell: `cd "c:\Users\Steph\Downloads\Programmer\Web\RepGen"` and run `python -m http.server 8000`
   - Or use VS Code Live Server and open the folder.
2. Open `http://127.0.0.1:8000` in your browser.
3. Click `Start Shift` to begin.
4. Enter progress items and click `Add progress entry`.
5. Click `End Shift` when you are done.
6. Export the report using `Export DOCX` or `Export PDF`.

## Files

- `index.html` – main page and application interface
- `style.css` – page styling
- `script.js` – shift logic and file export behavior

## Notes

- This app must be served through `http://` or `https://` because modern browsers block module scripts from `file://` origins.
- Timestamps are attached automatically to each progress entry.
- The generated handover includes a summary of recent work and suggested next steps.
- PDF export uses `jsPDF`; DOCX export attempts to use the `docx` module and falls back to a plain `.txt` export when unavailable.

## Deploying to Vercel

You can deploy this static site to Vercel in two ways:

Option A — Quick web deploy (recommended):

1. Push this repository to GitHub.
2. Go to https://vercel.com, sign in, click "New Project" → "Import Git Repository" → select the repo.
3. Vercel will detect a static site and deploy automatically.

Option B — Using the Vercel CLI:

1. Install the Vercel CLI (requires Node.js):

```bash
npm i -g vercel
```

2. From the project folder, run:

```bash
vercel login
vercel
```

This will guide you through a one-time setup and deploy the site.

## Notes on deployment

- If third-party CDN scripts are blocked by browser tracking settings, you can host the `jspdf` and `docx` bundles locally in the project and update `script.js` to load the local files instead of CDN URLs.
- For better control add a `vercel.json` (already included) or configure build settings in Vercel's dashboard.
