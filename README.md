# ReelFeed — Short-Form Show Store

A Netflix-style storefront UI built for the Binaire assessment, in React (ES6, Vite),
backed by the free [imdbapi.dev](https://imdbapi.dev) REST API and Firebase Authentication.

## 1. Setup

```bash
npm install
cp .env.example .env
```

### Firebase (required for sign-up / sign-in)

The brief requires authentication through Firebase only, so you need your own Firebase
project — no keys are bundled with this repo.

1. Go to the [Firebase console](https://console.firebase.google.com/) → **Add project**.
2. Once created, open **Build → Authentication → Get started**, and enable the
   **Email/Password** sign-in provider.
3. Go to **Project settings → General → Your apps**, click the web icon (`</>`) to
   register a web app, and copy the config values shown there.
4. Paste them into `.env`:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_APP_ID=...
   ```

5. Run the app:

   ```bash
   npm run dev
   ```

   Without a `.env`, the app still loads and the show catalogue still works — only
   the sign-up/sign-in screen will show a "Firebase is not configured yet" error until
   you add real keys.

## 2. Scripts

| Command           | What it does                        |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Local dev server (Vite, HMR)          |
| `npm run build`    | Production build to `dist/`           |
| `npm run preview`  | Serve the production build locally    |

## 3. Deploying (so this can go straight to GitHub + a live URL)

Any static host works since this is a pure client-side build:

- **GitHub Pages**: `npm run build`, then push the contents of `dist/` to a `gh-pages`
  branch (or use the `gh-pages` npm package / a GitHub Action).
- **Vercel / Netlify**: import the GitHub repo, set the build command to
  `npm run build` and the output directory to `dist`, and add the same `VITE_FIREBASE_*`
  variables in the host's environment-variables settings.
- **Firebase Hosting**: `firebase init hosting` (point it at `dist`), then
  `npm run build && firebase deploy`. This pairs nicely since Auth is already on Firebase.

Whichever host you use, remember to add your production domain to
**Firebase console → Authentication → Settings → Authorized domains**.

## 4. How each requirement is met

- **10,000-show catalogue** — `src/api/imdb.js` walks `GET /titles` with its
  `pageToken` cursor (`sortBy=SORT_BY_POPULARITY`), 50 titles per page, via
  `useLazyShows`. Scrolling keeps requesting more pages, so the catalogue can grow to
  10,000+ distinct titles over a session; see the "lazy loading" and "memory" notes
  below for why they aren't all mounted in the DOM at once.
- **Sign-up screen / Firebase-only auth** — `src/firebase.js` + `AuthScreen.jsx`, using
  the modular Firebase v10 SDK (`createUserWithEmailAndPassword`,
  `signInWithEmailAndPassword`, `onAuthStateChanged`). `App.jsx` gates the whole app
  behind `useAuth()`.
- **Home screen / today's top show** — `HomeView.jsx` renders `Hero.jsx` (the
  highest-ranked currently-loaded title) above the full grid.
- **Lazy loading** — `ShowGrid.jsx` uses an `IntersectionObserver` sentinel
  (`useInfiniteScrollSentinel.js`) to request the next page only once the user
  scrolls near the bottom; posters use native `loading="lazy"`.
- **Avoiding memory leaks / unnecessary re-renders**:
  - Every `useEffect` that adds a listener, observer, or `AbortController`
    (auth subscription, online/offline events, IntersectionObserver, fetch aborts,
    escape-key handler, outside-click handler) returns a cleanup function.
  - `useLazyShows.js` caps the **rendered** window at 600 cards, evicting the oldest
    once exceeded — the full set of ids/titles/years fetched so far still lives in the
    lightweight `SearchIndex` (plain Maps/Sets, not DOM nodes), so search still covers
    everything that's been loaded even though the grid itself stays small.
  - `ShowCard.jsx` is wrapped in `React.memo` with a custom comparator, so toggling one
    card's watchlist state doesn't re-render the rest of the grid.
  - Handlers passed into memoized children and effect dependencies are wrapped in
    `useCallback`/`useMemo` where it matters (grid callbacks, sentinel handler).
- **Profile view** — `ProfileView.jsx`: tabs for watchlist and watch history
  (persisted per-user in `localStorage` via `utils/cache.js`, keyed by Firebase `uid`),
  plus sign-out.
- **Search view / hashmap + autocomplete, search by id/name/year** —
  `utils/searchIndex.js` implements `SearchIndex`: a `Map<id, show>` for direct id
  lookups, a `Map<year, Set<id>>` for year lookups, and a trie built from nested `Map`s
  for O(prefix-length) title autocomplete. `SearchView.jsx` debounces input and queries
  all three.
- **Online/offline detection + status UI** — `useOnlineStatus.js` listens to the real
  `online`/`offline` window events (and exposes a manual override — click the status
  pill in the top bar — so the "randomly switched" behaviour in the brief can be
  demoed without touching your actual network). The pill in `TopBar.jsx` always
  reflects current status.
- **Offline access to previously-seen data** — `utils/cache.js` mirrors every fetched
  page into `localStorage` (capped at 2,000 titles). While offline, `useLazyShows.js`
  serves further "pages" by slicing the cache instead of calling the network, so
  scrolling and search keep working.
- **Refresh on reconnect** — `useLazyShows.js` watches the online/offline hook; the
  moment it flips back to online it silently re-fetches page one and merges any new
  titles into the front of the list (deduped by id), and `ConnectivityToast.jsx`
  surfaces a short "Catalogue updated" message.
- **Animations/transitions** — CSS keyframes in `src/styles/global.css`: view
  fade/slide-in on screen changes, a shimmer skeleton while the grid loads, a
  scale-in for modals, a slide-down for toasts/autocomplete, and a pulsing status
  dot while online. All motion is disabled under `prefers-reduced-motion`.

## 5. Notes on the API

`imdbapi.dev` is a free, keyless API, so no API credentials are needed for the show
data itself (only Firebase needs credentials). Its `/titles` list endpoint returns up
to 50 items per page — there's no single call that returns "10,000 shows," which is
exactly why this app is architected around cursor-based pagination + lazy loading
rather than one giant fetch.

## 6. Known limitations / things to note before an interview

- The watchlist/history stores are per-browser (`localStorage`), not synced to a
  backend — swapping in Firestore would be the natural next step if this needed to
  work across devices.
- The substring search in `SearchIndex.search()` scans currently-indexed titles
  (bounded by how much has been lazily loaded), which is fine at the sizes this app
  keeps in memory but would want a real inverted index (or a backend search service)
  at true production scale.
