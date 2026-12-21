# AI Security Academy

A public, client-side course for learning and practicing AI security, from first principles through expert operations. Lessons, quizzes, labs, glossary, cheat sheets, and progress tracking all run in the browser. No API keys and no backend.

## What is included

- Five levels: Foundations, Beginner, Intermediate, Advanced, Expert
- Lessons with explanations, diagrams, key takeaways, and quizzes
- In-browser labs against simulated systems: prompt injection, guardrail bypass, data leakage, insecure output handling, RAG poisoning, agent tool abuse, training-data poisoning, membership inference, adversarial examples, and a defense-filter exercise
- Glossary, cheat sheets, reading list, dashboard, level badges, and a completion certificate
- Progress stored in `localStorage`

Labs are educational simulations. They are not targets on the public internet, and the course expects learners to test only systems they own or are authorized to test.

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

The app uses hash routes, so it can be hosted as static files without server rewrite rules.

## Ethics

The labs demonstrate defensive ideas with scripted assistants and a tiny classroom model. Do not apply the techniques to systems you do not have permission to test.
