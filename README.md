# Star Evolution (UI Design Final Project)
Interactive learning + quiz experience that walks students through how stars form, live, and die. Built with Flask serving Bootstrap + jQuery UI front-end, with all content driven by JSON for quick updates.

## Features
- Learn mode: stage-by-stage walkthrough with a vertical timeline and branching endings (white dwarf / neutron star / black hole).
- Two-part quiz: drag-to-label flip cards, then arrange the correct evolution path with branching outcomes.
- Live scoring: back-end tracks your first submission for each question and shows a final score screen.
- Atmospheric UI: animated starfield background, gradients, hover states, and responsive layouts.
- Data-driven content: text and imagery live in `data/learn.json` and `data/quiz.json` so you can refresh copy or visuals without touching templates.

## Getting Started
Prerequisites: Python 3.9+ and `pip`.

```bash
python3 -m venv .venv
source .venv/bin/activate  # on Windows: .venv\\Scripts\\activate
pip install flask
python3 server.py
```

The server runs at http://127.0.0.1:5002 in debug mode. Stop with Ctrl+C.

## Project Structure
- `server.py` — Flask app with routes for learn flow, quiz screens, scoring, and results.
- `data/learn.json` — ordered list of star stages (name, intro text, image, next label, click tracking).
- `data/quiz.json` — quiz configuration (draggables, droppables, hints, success messages).
- `templates/` — Jinja templates:
  - `layout.html` base, `welcome.html` landing, `learn.html` stage pages, `quiz.html` question 1, `quiz2.html` question 2, `results.html` score display.
- `static/` — assets and behavior:
  - Styles: `main.css` (global + hero), `learn.css` (timeline layout), `quiz.css` (drag-and-drop + results), `style.css` (quiz 2).
  - Scripts: `star.js` (animated starfield), `quiz.js` (drag/drop + scoring for Q1), `script.js` (drag/drop + scoring for Q2).

## Editing Content
- Update learn flow: adjust copy or images in `data/learn.json`. The `"next"` label controls button text; `"clicked"` is incremented in the app.
- Update quiz items: tweak labels, hints, and images in `data/quiz.json`. The front-end renders text or cards based on the `type` values.

## Development Notes
- Default port: 5002 (set in `server.py`).
- The app uses CDN Bootstrap, Bootstrap Icons, jQuery, and jQuery UI; ensure connectivity if presenting offline.
- Score is accumulated server-side via `/quiz/score` and displayed at `/quiz/results`. First submission per question counts.

## Demo Flow
1) Home: choose Learn or Quiz.
2) Learn: step through Nebula → Main Sequence → Red Giant → branch outcomes.
3) Quiz Q1: drag labels to flip cards; hints on flip; submit for feedback and progress bar.
4) Quiz Q2: arrange linear sequence then branching outcomes; see explanation and results link.
5) Results: view total score and restart or return home.
