# Symptom Tracker

A small, private, phone-first web app for tracking symptoms and triggers of any kind: a migraine, feeling overwhelmed, or "not sure yet", plus anything you add.

For each event you log:

- **What led up to it?** Triggers, as tap-to-select chips that remember what you used before.
- **Symptoms**, each rated mild, moderate or severe, with a reminder of how bad it was last time.
- **What did you try?** Each rated from "made it worse" to "helped a lot".

**My Events** shows a timeline. **My Patterns** pulls out trigger → symptom links ("cold weather → stiff hands, 2 of 3 times") and what tends to help each symptom.

**My Favorites** keeps lists of things you love: TV, music, movies and foods to start, plus any list you add. Add your own subtitles to sort a list into groups, and tap **Edit** to reorder, move or remove items, and to rename, reorder or remove subtitles.

**My Word Support** is a tap-to-pick word board for times when talking is hard, such as during a therapy session. Words are grouped into colored categories (answers, numbers, feelings, body sensations and more), each with a glyph. Tap words to pick them, then **Show big** to fill the screen with them so you can turn the phone or tablet toward someone. Tap **Edit** to reword, re-glyph, reorder or move words, add your own words and categories, rename or recolor categories, or put back the starter words.

## Privacy

There is no server and no account. Everything is stored on the device in the browser's IndexedDB. Use **Backup and restore** on the home screen to save or load a JSON backup file. The glyphs on My Word Support use the Material Symbols font from Google Fonts, so that page asks Google for the font file (nothing you enter is sent); after the first load it's kept for offline use.

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # unit tests (pattern logic)
npm run build   # production build in dist/
```

The app is published to https://rhymes-with-tree.github.io/symptom-tracker/ by `.github/workflows/deploy.yml` on every push to main.

Built with Vite, TypeScript and Preact. `public/sw.js` keeps the last loaded copy available offline, and `public/manifest.webmanifest` lets it be added to a phone's home screen.
