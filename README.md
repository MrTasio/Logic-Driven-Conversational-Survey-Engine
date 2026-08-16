# TKW Logic Engine

A conversational survey R&D pilot for market research. Instead of a traditional form, respondents answer questions in a chat UI. Skip logic, answer piping, and validation are driven by a JSON questionnaire — not hardcoded in the UI.

This is a vanilla HTML/CSS/JavaScript prototype. No build step, no dependencies, no backend.

## Features

- **Logic-first routing** — next question can be a fixed ID, a value map (e.g. brand → follow-up), or a condition (`value >= 18`)
- **Piping** — insert earlier answers into later text (`{{intro_name}}`)
- **Typed inputs** — text, number, select, 1–10 range, and info screens
- **Validation** — required, min, max
- **Optional TTS** — read questions aloud with the browser Speech Synthesis API

The included demo (`survey_data.json`) is a short consumer-tech survey: name → age screen → smartphone brand → brand-specific follow-up → recommendation.

## How to run

The app loads `survey_data.json` with `fetch()`, so it must be served over HTTP. Opening `index.html` as a `file://` page will fail.

From the project root:

```bash
# Python 3
python3 -m http.server 8000
```

Or:

```bash
# Node (if you have npx)
npx --yes serve -p 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser.

1. Answer the questions in the chat.
2. Use **Send** to submit (Enter is not wired up).
3. Toggle **Voice** in the header to hear questions read aloud.

To try a different questionnaire, edit `survey_data.json` and refresh.

## Project layout

| File | Role |
| --- | --- |
| `index.html` | Chat shell |
| `app.js` | UI: load survey, render questions, voice |
| `SurveyEngine.js` | Interpreter: state, piping, validation, routing |
| `survey_data.json` | Questionnaire definition |
| `style.css` | Chat styling |
