<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Attention scoring lives as pure functions in src/lib/attention.ts (tested in src/test/rules.test.ts); the camera hook only feeds it — keeps the algorithm transparent and testable.
- Persistence is browser localStorage via src/lib/store.ts (keys prefixed `cognify:`); no backend so the prototype works without accounts.
- MediaPipe is dynamically imported inside the session hook with a pinned CDN wasm version matching package.json — avoids SSR import errors and version mismatch.
- AI calls (topic self-test questions) go through createServerFn in src/lib/quizgen.functions.ts using @lovable.dev/ai-gateway — keeps the key server-side.
- Browsers can't see other tabs/apps, so the App Log records time away via the Page Visibility API plus user labels/launch-from-Cognify; never claim automatic app detection.
- Queue away intervals outside React state updaters and score their labels through the pure attention functions; this prevents lost intervals and duplicate accounting in Strict Mode.
- Background camera tracking uses a visible Document Picture-in-Picture window (or best-effort popup) as the video source and animation clock; hidden-frame diagnostics do not enter focus totals, so return labels remain authoritative without double counting.
- Live voice uses a server-owned relay and the AI Gateway SDK; keep call lifecycle and app-data snapshots server-coordinated, and never expose Gateway credentials in browser code.
- Study-audio settings use the existing `cognify:` browser store, while a single Web Audio player serves both recommendation handoff and Focus Session playback.
- Language preference remains browser-local and drives the shared translation dictionary plus document language and direction, including right-to-left Arabic.
- Global visual tokens define Cognify's palette and component surfaces, while the shared responsive top bar keeps primary routes visible and secondary tools grouped.
