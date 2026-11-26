# وش ناكل — build contracts

Expo SDK 58, React Native 0.88, Expo Router (routes in `src/app/`), TypeScript strict, path alias `@/*` → `src/*`.
Arabic RTL app. All user-facing text is Gulf/Saudi Arabic, short and friendly. iOS first; Android must still compile.
Web (`npx expo start --web`) is used for UI testing, so every native-only module must be guarded (`Platform.OS === "web"` → render nothing / no-op) and must not crash on web.

Before using any Expo/RN API you are unsure of, check https://docs.expo.dev/versions/v58.0.0/ — do not trust memory.
Install packages only with `npx expo install <pkg>` and only if the owner below says so.

## Already written (read, do not rewrite)
- `src/theme/index.ts` — `useTheme()` → `{ c, dark, shadow }`, `fonts`, `radius`, `space`, `avatarColors`. Use these tokens for every color/font; never hardcode colors except white text on brand gradients.
- `src/data/modes.ts` — `MODES`, `MODE_ORDER`, types `ModeId`, `Mode`, `Item`. `dessert` and `breakfast` are `premium: true`.
- `src/logic/score.ts` — `score()`, `why()`, `wheelPool()`, `nextPick()`, types `Pick`, `Picks`, `Row`, `ScoreResult`.
- `src/state/session.ts` — `useSession` zustand store for single-phone mode.
- `src/config.ts` — `config`, `hasFirebase()`.
- `src/app/_layout.tsx` — fonts (`fonts.display` etc.), Stack with headerShown false, calls `initPremium()` and `initAds()`.

Visual language (match the web version the user approved): warm off-white bg, white rounded cards (radius 22) with soft shadow, chili-red→orange gradient primary buttons (`expo-linear-gradient` is installed: `c.brand2` → `c.brand`), Baloo display font for big titles, IBM Plex Sans Arabic for text, emoji inside tinted circles, avatar circles with initials, a fixed bottom "dock" with the main buttons. Quick and simple: few taps, no clutter.

## Ownership (each file has exactly one owner)

### Agent A — core screens & shared UI
- `src/components/ui.tsx` — exports:
  - `Screen({ children, step?: 0|1|2, scroll?: boolean, dock?: ReactNode })` — safe-area page with the sticky app bar (logo mark «؟» + «وش ناكل» + 3-step progress) and an optional bottom dock.
  - `Button({ title, onPress, variant?: "primary"|"secondary"|"dark"|"quiet", disabled?, small?, style? })`
  - `Card({ children, style? })`, `SectionTitle({ title, meta? })`, `Txt` (themed Text with `variant?: "title"|"h3"|"body"|"muted"|"small"`)
  - `Avatar({ label, seed, size? })`, `AvatarStack({ ids, label: (id)=>string, max? })`
  - `Segmented({ options: {key,label}[], value, onChange })`
- `src/components/Tiles.tsx` — `Tiles({ mode: ModeId, picks: Picks, onTap: (itemName) => void })` + `Legend({ picks })`. Haptic tick on tap (`expo-haptics`, skip on web).
- `src/components/Wheel.tsx` — `Wheel({ items: Item[], spin?: { pick: number; j: number; n: number } | null, onSpinRequest: () => void, label?: string })`. Draws with react-native-svg, animates with RN `Animated` to land on `spin.pick` whenever `spin.n` changes; shows the result under it; button «لف الدولاب». Upright labels on both halves.
- `src/components/ResultView.tsx` — `ResultView({ mode: ModeId, result: ScoreResult, groupSize: number, label: (id)=>string, spin, onSpinRequest, celebrateKey: string })`: gradient winner card (+confetti once per celebrateKey), ranking with meters and avatar stacks, vetoed chips, then `<SponsoredCard mode={mode} winner={result.ranked[0].name} />`, then `<Wheel/>`.
- Routes: `src/app/index.tsx` (home: hero title from mode, mode cards — premium modes show a 🔒 and route to `/paywall` when `!usePremium().isPremium`; Segmented «كل واحد من جواله» / «جوال واحد للكل»; room way renders `<RoomEntry mode={mode} />`; phone way shows people chips + add field + dock «يلا نبدأ» → `/pick`, «لف الدولاب» quick wheel; a small footer link «عندك مطعم؟ أضفه» → `/restaurants` and «النسخة المميزة» → `/paywall`), `src/app/pick.tsx`, `src/app/result.tsx` (ResultView + `<AdBanner />` above the dock, hidden for premium).

### Agent B — shared rooms (Firebase)
- `src/services/firebase.ts` — lazy init of Firebase JS SDK (`firebase` package installed) with anonymous auth (`firebase/auth` signInAnonymously; on native use `initializeAuth` with `getReactNativePersistence(AsyncStorage)` if available in this firebase version, otherwise memory persistence). Export `getDb()`, `getUid(): Promise<string>`. Return null when `!hasFirebase()`.
- `src/services/rooms.ts` — Firestore model mirroring the web version: `rooms/{code}` `{ mode, host, round, revealed, spin, at }`, `votes/{uid}` `{ room, round, picks, done, name, at }` (name = nickname the user typed, stored once). API: `createRoom(mode, name)`, `joinRoom(code, name)`, `useRoom(code)` hook → `{ room, members, me, mine, setPick(item), setDone(bool), reveal(), newRound(), requestSpin(items), leave(), stale, error }`. Debounce vote writes 500ms. 4-digit codes; reuse a code older than 12h.
- `src/components/RoomEntry.tsx` — `RoomEntry({ mode })`: if `!hasFirebase()` show a short note that rooms need setup (dev) and suggest phone mode; else a nickname field (remembered in AsyncStorage), «أنشئ غرفة», divider «عندك كود؟», 4-digit code field + «ادخل», errors in Arabic. Navigates to `/room/[code]`.
- Route `src/app/room/[code].tsx`: room code card (digits + «انسخ» via expo-clipboard + «شارك» via RN `Share`), members row with done status, `Tiles`, dock «خلصت ✓» / «طلّع النتيجة»; when revealed, `ResultView` with stable scoring and synced spin, dock «جولة جديدة للكل», plus `<AdBanner />`. Deep link `washnakul://room/1234` works via the route.
- `firestore.rules` at repo root: anyone signed in (anonymous) can read rooms/votes; create/update rooms; write only `votes/{request.auth.uid}`; basic field validation.

### Agent C — revenue (ads, premium, restaurants)
- `src/components/AdBanner.tsx` — export `initAds()` (no-op on web; on native requests ATT? keep simple: `mobileAds().initialize()` after `react-native-google-mobile-ads` request of consent via its UMP `AdsConsent` if simple) and `AdBanner()` — anchored adaptive banner; uses `TestIds.ADAPTIVE_BANNER` when `__DEV__` or no unit id in config; renders null on web or when `usePremium().isPremium`. Package installed.
- `src/services/premium.ts` — export `initPremium()` (configure `react-native-purchases` with the platform key from config; no-op if key empty or web) and `usePremium()` → `{ isPremium, loading, offerings?, purchase(pkg), restore() }` backed by a zustand store; listens to customer info updates; entitlement `config.revenuecat.entitlement`. Packages installed (`react-native-purchases`, `react-native-purchases-ui`).
- Route `src/app/paywall.tsx` — Arabic paywall: benefits (بدون إعلانات، أقسام الحلى والفطور، ثيمات/دولاب مخصص لاحقاً), package buttons from offerings (monthly / yearly / lifetime as available), «استرجاع المشتريات», legal links (privacy/terms from config), close button. When RevenueCat isn't configured (web/dev), show the design with a disabled buy button and a note.
- `src/services/sponsored.ts` + `src/components/SponsoredCard.tsx` — sponsored restaurants: `SponsoredCard({ mode, winner })` shows 1–2 paid listings matching the winning item (fetched from Firestore `sponsored` collection where `active==true` and `tags array-contains winner`, cached 10 min; falls back to nothing when no Firebase or no match). Card: «مُموَّل» label, name, short line, city, buttons «الموقع» (maps URL) / «اطلب» (order URL) via `Linking`. Import `getDb` from `@/services/firebase` (Agent B writes it; signature `getDb(): Promise<Firestore | null>`).
- Route `src/app/restaurants.tsx` — «أضف مطعمك» page for restaurant owners: value pitch (يظهر مطعمك للشلة لحظة القرار), 3 plans (أساسي/مميز/حصري with SAR monthly prices 199/399/799), lead form (اسم المطعم، المدينة، الجوال، نوع الأكل) saved to Firestore `leads` (if Firebase) and a button opening `config.restaurantsSignupUrl` (WhatsApp/web) — payment happens outside the app (App Store rules: selling ads to businesses is not an in-app digital purchase).

### Agent D — store readiness (no files under src/)
- `assets/icon.png` (1024×1024, no transparency), `assets/splash-icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png`, `assets/favicon.png` — brand mark: rounded «؟» on chili-red→orange gradient. Generate with Python (Pillow) or an SVG rendered via a script.
- `eas.json` (development w/ simulator, preview, production autoIncrement, submit block placeholder).
- `.env.example` listing every EXPO_PUBLIC_* var from `src/config.ts`.
- `store/listing-ar.md` (App Store name ≤30 chars, subtitle ≤30, promo text, description, keywords ≤100 chars, category, age rating notes, App Privacy answers for AdMob+RevenueCat+Firebase), `store/privacy.html` (Arabic + English privacy policy, hostable), `store/support.html`.
- `LAUNCH.md` (Arabic): exact steps — Apple Developer account, App Store Connect app, AdMob app + units, RevenueCat project + products, Firebase project + rules deploy, `.env`, `npx eas-cli@latest build -p ios --profile production`, `submit`, TestFlight, review notes.
