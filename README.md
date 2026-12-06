# Symptom Tracker

A small, private, phone-first web app for tracking symptoms and triggers of any kind: a migraine, feeling overwhelmed, or "not sure yet", plus anything you add.

For each event you log:

- **What led up to it?** Triggers, as tap-to-select chips that remember what you used before.
- **Symptoms**, each rated mild, moderate or severe, with a reminder of how bad it was last time.
- **What did you try?** Each rated from "made it worse" to "helped a lot".

**My Events** shows a timeline. **My Patterns** pulls out trigger → symptom links ("cold weather → stiff hands, 2 of 3 times") and what tends to help each symptom.

**My Favorites** keeps lists of things you love: TV, music, movies and foods to start, plus any list you add. Add your own subtitles to sort a list into groups, and tap **Edit** to reorder, move or remove items, and to rename, reorder or remove subtitles.

## Privacy

There is no server and no account. Everything is stored on the device in the browser's IndexedDB. Use **Backup and restore** on the home screen to save or load a JSON backup file.

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # unit tests (pattern logic)
npm run build   # production build in dist/
```

The app is published to https://rhymes-with-tree.github.io/symptom-tracker/ by `.github/workflows/deploy.yml` on every push to main.

Built with Vite, TypeScript and Preact. `public/sw.js` keeps the last loaded copy available offline, and `public/manifest.webmanifest` lets it be added to a phone's home screen.
