# AI Security Academy

A public, client-side course for learning and practicing AI security, from first principles through mastery. Lessons, quizzes, labs, challenges, and progress tracking all run in the browser. No API keys and no backend.

## What is included

- Six levels: Foundations, Beginner, Intermediate, Advanced, Expert, and Mastery
- Lessons with explanations, diagrams, key takeaways, notes, and quizzes
- A placement quiz, a skill-tree roadmap, level exams, and glossary flashcards
- In-browser labs against simulated systems, including multimodal injection, tool-protocol confusion, differential privacy, and incident response
- A challenges page with difficulty ratings and a local scoreboard
- Glossary, cheat sheets, reading list, dashboard, level badges, and a completion certificate
- Progress stored in `localStorage`

Labs and challenges are educational simulations. They are not targets on the public internet, and the course expects learners to test only systems they own or are authorized to test.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints. The production build is static:

```bash
npm run build
npm run preview
```

The app uses hash routes and relative asset paths, so it can be hosted as static files without server rewrite rules, including on GitHub Pages.

## GitHub Pages

`.github/workflows/pages.yml` builds the site and deploys `dist` to GitHub Pages when `main` is pushed, or when the workflow is run manually. In the repository settings, set Pages to use GitHub Actions. The workflow is ready for when the code is on GitHub.

## Ethics

The labs demonstrate defensive ideas with scripted assistants and a tiny classroom model. Do not apply the techniques to systems you do not have permission to test.
