# AI Security Academy

AI Security Academy is a public, client-side course for learning and practicing AI security, from first principles through mastery. Lessons, quizzes, labs, challenges, and progress tracking all run in the browser. There is no backend and no API key.

Labs and challenges are educational simulations. They are not targets on the public internet. Test only systems you own or are authorized to test.

## Features

- Six levels: Foundations, Beginner, Intermediate, Advanced, Expert, and Mastery
- 46 lessons with explanations, diagrams, key takeaways, notes, and a 7-question quiz
- A placement quiz, a skill-tree roadmap, level exams, and glossary flashcards
- 14 in-browser labs against simulated systems, including prompt injection, retrieval poisoning, agent tools, adversarial examples, multimodal injection, tool-protocol confusion, differential privacy, and incident response
- 8 challenges, including a night-desk capstone engagement, with a local scoreboard
- Glossary, cheat sheets, reading list, search, dashboard, level badges, and a completion certificate
- Light and dark themes
- Progress stored in `localStorage`

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints. Useful checks:

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` typechecks the app and writes a static site to `dist`. `npm run preview` serves that build.

The app uses hash routes and relative asset paths, so it can be hosted as static files without server rewrite rules. That includes a GitHub Pages project site served from `/<repo-name>/`.

## Deploy

`.github/workflows/pages.yml` builds the site with Node and deploys `dist` to GitHub Pages.

The workflow runs when `main` is pushed, and it can also be started manually. In the repository settings, set Pages to use GitHub Actions as the source. After the workflow succeeds, a project repository is published at `https://<owner>.github.io/<repo-name>/`.

The production build uses `base: './'`, so the same `dist` folder works at the domain root or under a repository path.

## Ethics

The labs demonstrate defensive ideas with scripted assistants and a tiny classroom model. Do not apply the techniques to systems you do not have permission to test.
