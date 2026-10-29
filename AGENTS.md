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
