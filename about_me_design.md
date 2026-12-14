# About Page Redesign, Visual Design & Effects Blueprint (`about_me_design.md`)

**Status:** Comprehensive design & effects specification only (zero codebase modifications made yet)  
**Target Routes:** `/about` ([`src/pages/AboutPage.tsx`](src/pages/AboutPage.tsx)) + optional teaser alignment on `/` ([`ClassicHome.tsx`](src/components/home/ClassicHome.tsx))  
**All Reference Sources Inspected & Verified:**
1. **Instagram Reel (`https://www.instagram.com/reel/DfMhyC7Ma31/?bqrl=MTZwaWFjNjc2bTR3cw==`) & Uploaded Video (`Video-2787.mp4`, 56.6s):** Byte-identical video posted by `@dododididaw` (*"Biarkan agent yang bekerja kita tinggal turu saja.."*), showing the full *Swarm Rebuild* cursor-assembly intro (`00:00–00:03`), live scrolling walkthrough of every portfolio section with particle bursts & hover/scroll animations (`00:03–00:51`), and circular orbital cursor convergence outro (`00:51–00:56`).
2. **Live Final Portfolio (`https://renando.duingz.site/` + `https://renando.duingzcreative.site/`):** Live site inspected at `https://renando.duingz.site/` (note: `renando.duingzcreative.site` currently fails with `net::ERR_SSL_PROTOCOL_ERROR`, while `renando.duingz.site` is the active live version matching the video).
3. **DuingZ Forge AI Guide & Source (`https://www.duingzforge.site/learn/portfolio-sinematik-ai-copy-prompt`):** Full guide + `prompt.md` containing exact React 19 + Framer Motion 12 timing values, CSS recipes, responsive breakpoints, and `swarm-play.js` animation architecture.
4. **Renando Personal Universe (`https://duingz.site/renando`):** 5-tab orbital link hub (`#080f1d` deep ink, `#f4f0e6` ivory, `#ddc27c` warm gold, `Jost` typeface), especially Tab `03 / 05 — About me` (*"Behind the screen." / "The person on the other side of the pixels."*).

---

## 1. Executive Vision: The Final Look & Feel

The current `/about` page ([`src/pages/AboutPage.tsx`](src/pages/AboutPage.tsx)) is static and omits two major pillars already present in [`src/data/profile.ts`](src/data/profile.ts): **`profileData.leadership`** (WOPI Creative Head, PEC ACCS, PECFEST Joint-Head) and **`profileData.achievements`** (Amex Campus Challenge 2026, PECathon 2025 Winner, Table Tennis State Gold Medalist & Punjab Governor Award, Competitive Programming ratings). Meanwhile, `/resume` ([`src/pages/ResumePage.tsx`](src/pages/ResumePage.tsx)) recently introduced atmospheric horizon glows, masked word entrances, `KineticScrambleHeading`, hairline cell grids, corner reticles, and a scroll-scrubbed light-flood closing band.

**Goal for `/about`:** Make `/about` feel like the **cinematic, kinetic, and human-centered centerpiece** seen in the Instagram reel, `Video-2787.mp4`, `renando.duingz.site`, and `duingz.site/renando` — translating every visual polish, layout structure, and motion effect into **Kritansh’s own visual identity** (deep obsidian `#07080e` / clean paper `#f6f6f4` light mode, `Unbounded` + `Inter` + `JetBrains Mono`, and **dual `eng` cyan + `cre` violet accents**), without copying third-party personal branding or unverified data.

---

## 2. Complete Reference Audit (Design, Layout & Live Effects)

### 2.1 Visual & Motion Effects Observed in the Reel (`Video-2787.mp4` / `DfMhyC7Ma31`) & Live Final Site (`renando.duingz.site`)

Every effect seen in the final product and reel video falls into three distinct layers:

#### A. Global Chrome & Atmosphere
1. **Top 2px Spring Reading-Progress Bar:** Fixed along the top viewport edge (`inset: 0 0 auto; height: 2px; transform-origin: left`), scaling smoothly (`scaleX`) with page scroll progress.
2. **Full-Viewport SVG Film Grain Texture (`feTurbulence`):** Fixed `pointer-events: none` subtle noise overlay (`opacity: 0.035`, `fractalNoise` `baseFrequency="0.86"`, `numOctaves="3"`), giving matte obsidian backgrounds tactile cinematic depth instead of flat CSS hex fills.
3. **Active Section Tracking:** Sticky nav tracks which section is in view (`IntersectionObserver`) with an active glowing dot/pill indicator (`• Tentang`, `• Awards`, `• Perjalanan`). On `/about`, a sticky `SectionNav` rail + mobile top progress pill provides the exact same spatial orientation.
4. **Global `Motion on/off` Parity:** Respects both OS `prefers-reduced-motion` and the portfolio's existing `useReducedMotion()` / `data-motion='reduced'` system.

#### B. Hero & Scroll-Depth Effects (`00:01–00:07` in Reel & `step_42_shot_1`)
1. **Giant Masked Backdrop Typography + `clipPath` Sweep:** Oversized condensed display word (`PORTFOLIO` in reference → `ABOUT` / `KRITANSH` on `/about`) rising via `clipPath: inset(0 0 100% 0) -> inset(0 0 0% 0)` (`1.3–1.4s`, `easeOutExpo`), fading softly downward into the page via a bottom mask gradient (`linear-gradient(0deg, var(--ink-950), transparent 90%)`).
2. **3-Layer Scroll-Linked Parallax:** As the user scrolls out of the hero:
   - Backdrop giant word drifts downward (`y: 0 -> +160px`)
   - Centerpiece visual / portrait / orbital crest drifts slower (`y: 0 -> +75px`) while subtly zooming (`scale: 1 -> 1.07`)
   - Foreground intro copy & `<h1>` floats gently upward (`y: 0 -> -45px`)
   This creates real physical depth separating background typography, focal subject, and readable foreground copy.
3. **Slanted Personal Opener + Crosshair Manifesto Emblem:** Angled handwritten/script opener (`-7deg`, e.g., `"Hey, I’m"`) over the bold `<h1>`, paired on the right with a circular `1px`-bordered `✳` emblem (`45×45px`) beside a two-line personal ethos.
4. **Magnetic Pointer Buttons (`useSpring` / rAF):** On mouse hover (`pointerType === 'mouse'`), primary CTA buttons subtly pull toward the cursor (`~12%` X, `~20%` Y) and snap cleanly back on leave — layering naturally with Kritansh’s existing [`CursorFollower.tsx`](src/components/ui/CursorFollower.tsx) sci-fi corner-bracket reticle and click ripples!
5. **Vertical Hairline Stat Stack:** 3–4 stacked single-line display metrics (`font-display`) separated by `1px` horizontal rules beside 2-line uppercase `JetBrains Mono` labels.

#### C. Section & Interactive Micro-Effects (`00:08–00:51` in Reel & `step_25_shot_2..9`)
1. **Sliding Underline / Pill Indicator (`layoutId` / ResizeObserver Glide):** Category/practice filter tabs (`All | Engineering | Creative`) glide an active accent underline/pill smoothly between buttons without snapping.
2. **Desaturated-to-Full-Color Hover Media + Reveal Badge:** Cards rest slightly subdued (`saturate(0.6)`) and spring to full saturation + `scale(1.05)` zoom on hover, while a centered circular action badge rises into place (`translate(-50%, -40%) -> (-50%, -50%)`).
3. **Auto-Scrolling Organization / Collaborator Marquee (`useAnimationFrame`):** Continuous horizontal logo/wordmark rail that pauses smoothly on hover, touch, or keyboard focus, with `Pause/Play`, `Prev/Next`, and `"View all"` grid-expand toggle.
4. **Scroll-Scrubbed Before/After Split Lens (*"FROM RAW. TO REAL."*):** Interactive `< >` range comparison stage (`clip-path: inset(0 0 0 var(--cut))`) that automatically animates the split line as the user scrolls (`90% -> 10%`) until the user drags or adjusts it manually (harmonizing directly with Kritansh’s existing [`BeforeAfter.tsx`](src/components/creative/BeforeAfter.tsx)!).
5. **Scroll-Linked Vertical Process Spine (*"FROM IDEA TO FINAL FRAME"*):** A `1px` vertical track spanning steps `01`–`05` whose inner colored progress bar scales smoothly downward (`scaleY(scrollYProgress)`) as the section scrolls through the viewport, illuminating concentric circular milestone nodes sequentially.
6. **Signature Quote Panel with Diagonal Light Beam:** High-contrast gradient panel (`1px` accent border) overlaid with a subtle `45deg` translucent diagonal light streak (`::before`), oversized display quote mark `“`, two-tone pull quote, tilted sign-off (`-8deg`), and bottom corner anchor (`✳`). Collapses cleanly into a 3-column horizontal banner on tablet/mobile (`<=800px`).
7. **Interactive Experience Accordion:** Clean hairline rows (`date | role + org | + / −`) with the first item expanded by default; smooth height/opacity reveal (`0.35s` expo ease) and active date/icon accent highlight.
8. **Milestone Rows with Diagonal Arrow Lift:** Numbered clickable rows (`01`..`04`) with `↗` icon sliding `translate(3px, -3px)` and accenting on hover, plus a `30%`-width left-anchored accent bottom border (`::after`) borrowed from `duingz.site/renando`.
9. **3D-Perspective Tilted Showcase Card (*"MAKE IT FEEL REAL."*):** A `perspective(1000px) rotate(5deg)` interactive preview card that smoothly straightens (`rotate(0deg) translateY(-6px)`) with heightened border/glow on hover.

#### D. The Reel’s Signature "Swarm / Blueprint Construction" Sequence (`intro_fx.jpg` & `outro_fx.jpg`)
Inspecting frames `00:00–00:04` (`intro_fx.jpg`) and `00:51–00:56` (`outro_fx.jpg`) of `Video-2787.mp4` and the Instagram reel shows why the reel grabs attention immediately:
- **0:00–0:03 (`intro_fx.jpg`):** Multi-colored directional cursors/particles orbit a centered monogram (`R`), scatter outward into **blueprint wireframe bounding boxes and `×` layout crosshairs**, draw horizontal/vertical grid lines, highlight text frames, and lock the rendered Hero into place.
- **0:03–0:51:** Multi-colored cursors glide across sections as they scroll into view, briefly framing elements with selection outlines as each section reveals (`X agents · N / 364 layers`).
- **0:51–0:56 (`outro_fx.jpg`):** Cursors/particles gather into a **rotating circular ring halo** around the tilted closing card (`MAKE IT FEEL REAL.`), tighten, and dissolve cleanly back into the live interactive site.

> **Important Distinction (`prompt.md` §10):** On Renando’s template, the multi-cursor overlay (`swarm-play.js`) is an optional one-off preview script rather than always-on navigation clutter. For Kritansh’s portfolio, `/about` should look and feel **like the polished live final product at all times**, while capturing the **blueprint-to-rendered construction aesthetic** natively (plus offering an optional **"Replay Assembly"** preview trigger if desired — see Section 6).

---

### 2.2 Editorial & Identity Insights from `duingz.site/renando` (Tab `03 / 05 About me`)

From `https://duingz.site/renando` (`#080f1d` ink, `#f4f0e6` ivory, `#ddc27c` gold, `Jost` font):
- **Human Framing:** *"Behind the screen."* / *"The person on the other side of the pixels."*
- **Creator Identity Strip:** Circular avatar/crest + uppercase micro-eyebrow (`THE BUILDER`) + warm greeting (`"Hey, I’m ..."`) + `·`-separated discipline line.
- **Two-Tone Pull Statement:** Crisp contrast split inside one sentence — neutral lead-in transitioning into accent-colored second half (*"I work with **visuals, words, and the moments in between.**"*).
- **Minimal Underlined Discipline Anchors:** Clean inline tags with bottom accent underlines instead of heavy button clusters.
- **Architectural Corner Screen Frame:** Delicate corner bracket hairlines framing the stage (extending the `.resume-reticle` aesthetic already present on `/resume`).

---

## 3. Translation to Kritansh’s Design System (Token Mapping)

We preserve 100% compatibility with [`src/index.css`](src/index.css), [`src/styles/tokens.ts`](src/styles/tokens.ts), and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md):

| Visual Role | Reference (Reel / `duingz.site`) | Kritansh Portfolio Token (Dark / Light Safe) |
| --- | --- | --- |
| **Page Ground** | `#090909` / `#080f1d` | `bg-ink-950` (`#07080e` dark · `#f6f6f4` light) + fixed `0.035` SVG grain |
| **Elevated Panels** | `#101010` / `#0b1421` | `bg-[var(--about-surface)]` (`ink-900/85` dark · `#ffffff/94` light) + `backdrop-filter: blur(16px)` |
| **Primary Ink & Muted** | `#f2efeb` / `#a09c9a` | `text-fg`, `text-fg-muted`, `text-fg-subtle` (WCAG AA checked in both themes) |
| **Primary Accent (Systems/ML/CV)** | `#ef4151` crimson | `eng` cyan (`#3ee0ff` dark · `#0a6c88` light · `--eng-rgb`) |
| **Secondary Accent (Creative/Media)** | `#ddc27c` gold | `cre` violet (`#b48cff` dark · `#6d28d9` light · `--cre-rgb`) |
| **Hairline Dividers** | `1px solid #292323` | `border-line` (`8%` contrast) / `border-line-strong` (`16%` contrast) |
| **Display / Body / Mono Fonts** | `Anton` / `Manrope` / `Caveat` | `font-display` (`Unbounded`) / `font-sans` (`Inter`) / `font-mono` (`JetBrains Mono`) |
| **Corner Reticles & Brackets** | `.screen-frame` / cursor selection | `.about-reticle` corner hairlines in `rgb(var(--eng-rgb)/0.38)` & `rgb(var(--cre-rgb)/0.38)` |

**Strict Honesty & Data Rules (`docs/ARCHITECTURE.md` §6):**
- Every bio paragraph, stat, internship, leadership role, achievement, and interest comes strictly from [`src/data/profile.ts`](src/data/profile.ts), [`src/data/engineeringProjects.ts`](src/data/engineeringProjects.ts), and [`src/data/creativeProjects.ts`](src/data/creativeProjects.ts).
- **Zero invented metrics or stock faces:** If no personal portrait photo is supplied in `public/`, the Creator Identity Strip renders a bespoke dual-ring geometric `KU` orbital sigil (never a random image or dataset face).

---

## 4. Complete Page Blueprint for `/about`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Fixed 2px Top Scroll Progress Bar: eng cyan ──► cre violet, scaleX(0..1)]   │
│ [Fixed 0.035 SVG Film Grain Overlay + AmbientBackground Drift Orb]           │
├──────────────────────────────────────────────────────────────────────────────┤
│ 00 · HERO STAGE (.about-hero-stage)                                          │
│  • Masked giant backdrop watermark ("KRITANSH" / "ABOUT") w/ scroll parallax │
│  • Left (7 cols): Eyebrow ("00 / Behind the screen" · status dot)            │
│                   Masked word-rise <h1> ("Hey, I’m Kritansh Uppal.")         │
│                   Two-tone statement (eng cyan + cre violet split)           │
│                   Intro bio + Magnetic primary CTA + Creative/Resume/Contact │
│  • Right (5 cols): Creator Identity Monolith (corner reticles + orbital KU   │
│                   crest or optional portrait + 3-row hairline stat stack +   │
│                   location + social chips)                                   │
│  • Bottom Utility Strip: Manifesto emblem (✳) · Scroll cue · PEC 2024–2028   │
├──────────────────────────────────────────────────────────────────────────────┤
│ [Sticky Desktop Section Rail (01–05) + Mobile Sticky Pill (mirrors /resume)] │
├──────────────────────────────────────────────────────────────────────────────┤
│ 01 · BEHIND THE FRAMES (Lead + 3-Column 1px-Hairline Studio Grid)            │
│  • Lead Row: KineticScrambleHeading (left) + Bio paragraphs 2 & 3 (right)    │
│  • .about-studio-grid (1.08fr | 1.15fr | 0.77fr):                            │
│    ├── Col 1: Education rows + Interactive Dual-Toolkit (All / Eng / Cre)    │
│    ├── Col 2: "From Idea to Shipped" 5-Step Process Spine (scroll-filled)    │
│    └── Col 3: Signature Quote Panel (gradient + 45deg sheen + sign-off + ✳)  │
├──────────────────────────────────────────────────────────────────────────────┤
│ 02 · PRACTICE IN MOTION (Dual-Discipline Craft + Collaborator Marquee)       │
│  • Campus & Technical Ecosystem Marquee (auto-scroll + Pause/Prev/Next/All)  │
│  • Interactive Split Showcase ("From Raw Input to Final Output")             │
├──────────────────────────────────────────────────────────────────────────────┤
│ 03 · THE JOURNEY (2-Column Asymmetric Split: 1.55fr | 1fr)                   │
│  • Left: Interactive Experience Accordion (TBRL DRDO, Zimo One)              │
│  • Right: "Campus Leadership" Clickable Rows (WOPI, PEC ACCS, PECFEST)       │
├──────────────────────────────────────────────────────────────────────────────┤
│ 04 · RECOGNITION ("The Work. The Recognition.")                              │
│  • Left: Laurel-flanked counter + Competition & Athletics summary            │
│  • Right: Numbered hairline rows (Amex, PECathon, State Gold, CP Ratings)    │
├──────────────────────────────────────────────────────────────────────────────┤
│ 05 · BEYOND THE SCREEN & LIGHT-FLOOD CLOSING STAGE                           │
│  • Left: Curated Interests (AI/Systems · Visual Craft · Athletics/Hardware)  │
│  • Right: 3D-Perspective Tilted Preview Card ("Explore 3D District / Reel")  │
│  • Footer Band: Scroll-scrubbed --p Light-Flood Bloom + Action CTAs          │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Section-by-Section Design & Effect Specification

#### 4.1 Section 00 — Cinematic Identity Hero (`.about-hero-stage`)
- **Backdrop Layers:**
  - Dual-tone radial horizon wash (`rgb(var(--eng-rgb) / 0.14)` left + `rgb(var(--cre-rgb) / 0.13)` right) masked cleanly downward.
  - Giant condensed `Unbounded` backdrop watermark (`"KRITANSH"` or `"ABOUT"`, `clamp(4.5rem, 16vw, 13.5rem)`, `opacity: 0.045` dark / `0.055` light) with `clipPath: inset(0 0 100% 0) -> inset(0 0 0% 0)` mount sweep and vertical scroll parallax (`0 -> +140px`).
- **Left Column (`lg:col-span-7`) — Scroll Parallax (`0 -> -36px`):**
  - **Slanted Micro-Opener:** `00 / Behind the screen` + subtle live status pulse dot (`Computer Science & Engineering · PEC Chandigarh`).
  - **Single `<h1>`:** `"Hey, I’m Kritansh Uppal."` (`font-display text-display-lg`, masked word-by-word rise `0.85s` `ease-out-expo`).
  - **Two-Tone Pull Statement:**
    > *"I build **real-time computer vision & ML systems** — and direct **films, interfaces & visual identities**."*
    *(Systems clause in `text-eng`, visual clause in `text-cre`.)*
  - **Lede Copy:** `profileData.bio[0]`.
  - **Magnetic Action Row:** Primary `Magnetic` button (`Engineering work →`, `tone="eng"`), Secondary (`Creative studio →`, `tone="cre"`), Ghost (`Resume`, `Contact`), plus optional subtle `"Replay assembly"` preview chip (see Section 6.2).
- **Right Column (`lg:col-span-5`) — Creator Monolith Card (`0 -> +56px`, `scale 1 -> 1.04`):**
  - Framed with `.about-reticle` architectural corner brackets (`eng` top-left, `cre` bottom-right).
  - **Creator Header Strip:** Circular `56×56px` crest (`profileData.portrait` if ever supplied, else animated/static concentric `KU` orbital sigil) + `THE BUILDER & STORYTELLER` + `Kritansh Uppal (Kirat)`.
  - **Vertical Hairline Stat Stack (100% Verified Facts):**
    1. **`8.82`** — `CGPA / 10 · B.Tech CSE (PEC)`
    2. **`{engCount}+{creCount}`** *(computed dynamically from `getProjects`, or **`10K+`** `PECFEST Attendees Served`)* — `Engineering builds & creative works`
    3. **`GOLD`** — `Chandigarh State Table Tennis · Governor Awardee`
    *(And/or `1612` LeetCode Contest Rating — all strictly sourced from `profileData`.)*
  - **Card Footer:** `Chandigarh, India` pin + compact `SocialLinks` pills.
- **Bottom Edge Strip:** Left circular `✳` manifesto badge (*"Precision in systems. Intent in every frame."*), center `"SCROLL TO DISCOVER ↓"`, right `"2024 – 2028 · PEC"`.

#### 4.2 Section 01 — `01 / Behind the Frames` (Lead + 3-Column `1px`-Hairline Studio Grid)
- **Asymmetric Lead Row:**
  - Left (`lg:col-span-7`): Eyebrow `01 / Behind the frames` + `KineticScrambleHeading` (*"Between precision algorithms and cinematic pacing."*).
  - Right (`lg:col-span-5`): `profileData.bio[1]` & `profileData.bio[2]` (TBRL DRDO, Zimo One, PEC visual media leadership, competitive programming, table tennis).
- **3-Column Hairline Studio Grid (`lg:grid-cols-[1.08fr_1.15fr_0.77fr]`):** Single unified bordered container (`rounded-panel border border-line-strong overflow-hidden`) divided internally by `1px` `border-line` rules:
  1. **Column 1 — Foundation & Dual Toolkit (`EDUCATION & PRACTICE`):**
     - `1fr auto` hairline education rows from `profileData.education` (`Punjab Engineering College, Chandigarh`, `2024 – 2028`, `CGPA: 8.82 / 10`, core coursework).
     - **Toolkit Filter Tabs with Sliding Indicator** (reusing `useSlidingIndicator` from [`useResumeChoreography.ts`](src/pages/resume/useResumeChoreography.ts)): `All` | `Engineering` (`eng`) | `Creative` (`cre`).
     - Renders skill tags from `profileData.skillGroups` plus a compact hover-lift icon strip (`-3px` translate + glow on hover) representing core tools (`Python / PyTorch`, `Go / FastAPI`, `React / TS`, `Docker`, `Film / Reels`, `UI & Print`).
  2. **Column 2 — Scroll-Linked Vertical Process Spine (`FROM IDEA TO SHIPPED`):**
     - Optional quick toggle between **Engineering Pipeline** (`eng` cyan) and **Creative Direction** (`cre` violet), or unified 5-stage spine:
       - `01` **The Frame / Problem** — Defining failure modes, real-world constraints, or narrative intent.
       - `02` **The Blueprint / Concept** — Designing data contracts, model topologies, storyboards, or layout grids.
       - `03` **The Craft / Build** — Writing services, training CV pipelines, cutting motion, or styling interfaces.
       - `04` **The Calibration / Polish** — Latency profiling, Platt calibration, color & pacing, WCAG & responsive QA.
       - `05` **The Release / Final Cut** — Air-gapped Windows bundles, CI suites, live web deploys, or fest premieres.
     - **Scroll Effect:** A `1px` vertical rail (`.about-process-track`) connects `14×14px` concentric dot nodes (`.about-process-node`). Its inner accent gradient bar fills downward (`scaleY(progress)`) scrubbed smoothly to viewport scroll, lighting each node sequentially as it enters the reading zone.
  3. **Column 3 — Signature Quote Panel (`.about-quote-panel`):**
     - Dual-tone dark glass gradient (`linear-gradient(145deg, rgb(var(--eng-rgb) / 0.16), rgb(var(--cre-rgb) / 0.22) 60%, var(--color-ink-900))`, light-theme balanced tint), `45deg` diagonal translucent light beam (`::before`), oversized `Unbounded` `“`, two-tone pull quote:
       > *"Build systems that hold up under **real constraints** — and craft visuals that **leave a feeling.**"*
     - Slanted sign-off (`— Kirat` rotated `-6deg`) + bottom anchor (`LET’S MAKE EVERY FRAME COUNT · ✳`).
     - **Tablet/Mobile Adaptation (`<=1023px`):** Spans full grid width as a compact 3-column horizontal banner (`“ | quote | sign-off`).

#### 4.3 Section 02 — Ecosystem Marquee & Dual-Practice Lens
- **Verified Campus & Industry Collaborator Strip (*"Where I’ve Built & Directed"*):**
  - Directly inspired by the reel’s `BEEN PART OF THE BIGGER PICTURE.` marquee (`useAnimationFrame` continuous rail with hover/focus pause, `Pause/Play`, `Prev/Next`, and `"View all"` grid toggle).
  - Populated **only** with verified organizations/initiatives from Kritansh’s own data (`TBRL · DRDO`, `Zimo One`, `PEC Chandigarh`, `PECFEST`, `WOPI`, `Lumière`, `TEDxPEC`, `E-Summit PEC`, `GTTA`, `PDC`) styled as crisp monochrome-to-accent typographic badges/wordmarks (never invented external company logos).
- **Optional Interactive Craft Preview (*"From Raw to Real"*):**
  - Showcases how Kritansh bridges raw inputs and finished deliverables using existing real assets (e.g., engineering system views or creative media frames, and natively supporting [`BeforeAfter.tsx`](src/components/creative/BeforeAfter.tsx) with scroll-linked `--cut` scrub if a real before/after pair is provided).

#### 4.4 Section 03 — `02 / The Journey` (Experience Accordion + Leadership Milestones)
- **Asymmetric Split (`lg:grid-cols-[1.55fr_1fr]`):**
  - **Left — Interactive Experience Accordion (`profileData.experience`):**
    - Hairline rows (`Research Intern · TBRL, DRDO` expanded by default; `Software Intern · Zimo One` collapsed).
    - `<button>` (`min-h-[80px]`, `aria-expanded`, `aria-controls`): date/location (`font-mono`), role + organisation, and `+ / −` morph icon.
    - Smooth CSS `grid-template-rows: 0fr -> 1fr` + opacity expand (`0.35s` `ease-out-expo`), illuminating the period stamp and icon in `text-eng` when open.
  - **Right — Campus Leadership & Creative Direction (`profileData.leadership`):**
    - Styled after `LITTLE WINS. BIG MEANING.` (`border-l` desktop / `border-t` mobile):
    - Numbered hairline rows (`01`–`03`) with `30%` left-anchored violet underline (`::after`), directional gradient wash on hover, and `↗` arrow launch (`translate(3px, -3px)`):
      - `01` **Creative Head · WOPI** → links to `/creative/wopi-2025-brochure`
      - `02` **Assistant Cultural Clubs Secretary (ACCS) · PEC** → links to `/creative/kritansh-orientation-2026-accs-id-card`
      - `03` **Joint-Head · PECFEST** (`10+ events · 30+ volunteers · 10,000+ attendees`) → links to `/creative/pecfest-2025-aftermovie`

#### 4.5 Section 04 — `03 / Recognition` (*"The Work. The Recognition."*)
- **2-Column Split (`lg:grid-cols-[0.9fr_1.5fr]`):**
  - **Left:** Eyebrow `03 / Recognition`, `KineticScrambleHeading` (*"Tested in competition."*), minimalist laurel-flanked verified badge (`Code · Product · Athletics`), concise narrative tying together engineering challenges, competitive programming, and state-level table tennis.
  - **Right:** Numbered hairline rows (`01`–`04`) with oversized right-aligned `font-display` stamps (`2026`, `2025`, `GOLD`, `1612`), collapsing neatly on small phones (`<=600px`) with an accessible `"Show more / Show less"` toggle if list grows:
    - `01` **Amex Campus Challenge 2026** — *1st at PEC & 7th overall in Round 1 (93.44%) with ProfitLens* → `/engineering/profitlens-amex-challenge` (`2026`)
    - `02` **Winner, PECathon 2025** — *1st among 50+ teams in PECFEST open hackathon* → `/engineering/intelligent-data-extraction-pecathon` (`2025`)
    - `03` **State Gold Medalist & Punjab Governor Award** — *Table Tennis (Chandigarh); awarded by Sh. Gulab Chand Kataria ji* (`GOLD`)
    - `04` **Competitive Programming** — *LeetCode 1612 · CodeChef 1568 · Codeforces 1329* (`1612`)

#### 4.6 Section 05 — `04 / Beyond the Screen` & Light-Flood Closing Stage
- **Curated Interests (`lg:col-span-7`):** Groups `profileData.interests` cleanly into three hairline rows (`AI & Systems` with `eng` dot, `Visual Craft` with `cre` dot, `Off-Screen & Hardware` with `fg-subtle` dot).
- **3D-Perspective Tilted Studio / District Card (`lg:col-span-5`):**
  - Inspired by the reel’s tilted `MAKE IT FEEL REAL.` showreel card (`perspective(1000px) rotate(4.5deg)`, flattening smoothly to `rotate(0deg) translateY(-6px)` with cyan/violet shadow glow on hover; flat `0deg` when `reducedMotion` is enabled).
  - Previews `<DistrictMap />` (or featured creative frame) and offers `"Enter the 3D World"` (`useViewStore().setMode('world')` when `webgl` is true) or `"Explore Featured Mix"` (`/featured`).
- **Scroll-Scrubbed Light-Flood Closing Band:** Mirrors `.resume-light-flood` (`--p: 0..1` radial bloom rising smoothly on scroll) with dual-tone CTA buttons (`Read the Resume`, `Explore Engineering`, `Visit Creative Studio`, `Get in Touch`).

---

## 5. Optional Companion Update: Homepage `AboutTeaser`

In [`src/components/home/ClassicHome.tsx`](src/components/home/ClassicHome.tsx#L262-L291), `AboutTeaser` can optionally adopt a compact preview of `/about`:
- Replace the plain heading with the two-tone dual-practice pull statement (`eng` + `cre`).
- Add a 3-chip inline mono metadata row (`PEC Chandigarh · 8.82 CGPA` · `TBRL (DRDO) & Zimo One` · `PECFEST Joint-Head · State Gold Medalist`) above the `"Full story & workflow →"` button linking to `/about`.

---

## 6. How to Capture the Reel’s "Live Assembly" Effects Without Compromising UX

The Instagram reel (`Video-2787.mp4`) combines **(1) the permanent interactive site effects** with **(2) a theatrical multi-cursor / wireframe reconstruction playback**. We specify both cleanly so the final product hits the exact visual standard:

### 6.1 Native "Blueprint-to-Render" Scroll Choreography (Always Active when Motion is On)
- **Architectural Registration Frames:** Sections and cards render subtle `.about-reticle` corner brackets that slide inward (`-4px -> 0px`) and lock into solid `border-line-strong` edges as they enter the viewport (`[data-about-enter]` bidirectional `above | in | below` state machine, mirroring [`useResumeChoreography.ts`](src/pages/resume/useResumeChoreography.ts)).
- **Dual-Pass Text & Surface Entrance:** Headings resolve via `KineticScrambleHeading` (alternating left/right glyph scatter → crisp `Unbounded`), while hairline grids stagger cell-by-cell (`--enter-i * 45ms`).
- **Continuous Scroll Feedback:** Top 2px spring progress bar + Hero 3-layer parallax + Process Spine `scaleY` rail fill + Light-Flood closing `--p` bloom keep the page alive on every scroll tick without hijacking native scroll velocity.

### 6.2 Optional "Replay Assembly" Showreel Mode (Direct Homage to `intro_fx.jpg` / `outro_fx.jpg`)
If you want the actual **particle swirl + wireframe crosshair + multi-cursor assembly effect** seen in `Video-2787.mp4` inside the live site:
- **Trigger:** An optional, non-blocking `"Replay build"` icon pill in the hero utility strip or bottom bar (or a one-time `sessionStorage`-gated intro animation with instant `Skip` / `Escape` dismissal), **never** blocking initial load, `<h1>` visibility, or Playwright accessibility checks.
- **3-Phase Sequence (`aria-hidden="true"`, `pointer-events: none` overlay):**
  1. **Monogram Vortex (`0.0s – 1.2s`):** Lightweight canvas/SVG particle pointers orbit a centered `K.` monogram and scatter into wireframe bounding boxes + `×` alignment ticks across the hero grid.
  2. **Blueprint Lock-On (`1.2s – 2.8s`):** Wireframe boxes sweep down into solid ink/glass surfaces via `clipPath` wipes while the `<h1>` and stat stack snap cleanly into focus.
  3. **Orbital Halo (`Closing / Outro`):** Particles coalesce briefly into a rotating orbital ring around the tilted 3D showcase card before fading out cleanly.
- **Safety:** Completely bypassed when `useReducedMotion()` is true, `data-motion='reduced'`, or on narrow touch devices if performance drops.

---

## 7. Implementation Structure, Accessibility & QA Checklist

### 7.1 Proposed File Architecture (Matching `/resume`)
```text
src/pages/AboutPage.tsx                # Page assembly, top progress bar, SectionNav + mobile pill
src/pages/about/
  aboutMotion.css                      # .about-scope vars, 0.035 grain, horizon wash, reticles, spine, quote sheen, light-flood
  useAboutChoreography.ts              # Scroll progress, parallax vars, process spine progress, bidirectional reveal observer
  AboutHero.tsx                        # Masked backdrop word, 3-layer parallax, two-tone opener, Magnetic CTA, Creator Monolith
  StudioGrid.tsx                       # Lead row + 3-col 1px-hairline grid (Education, Toolkit Filter, ProcessSpine, QuotePanel)
  ProcessSpine.tsx                     # 5-step vertical timeline with scroll-scrubbed scaleY progress track
  QuotePanel.tsx                       # Dual-tone gradient card with 45deg sheen & responsive horizontal collapse
  EcosystemMarquee.tsx                 # Continuous useAnimationFrame verified org strip + Pause/Prev/Next/Grid toggle
  JourneySection.tsx                   # Interactive Experience Accordion + Leadership clickable rows
  RecognitionSection.tsx               # Laurel-flanked counter + numbered Achievements rows
  BeyondSection.tsx                    # Grouped Interests + 3D-perspective tilted District/Studio card
  AssemblyReplay.tsx                   # (Optional) On-demand particle/wireframe assembly overlay inspired by the reel
```

*(Note: Shared helpers like `KineticScrambleHeading`, `useSlidingIndicator`, and `useScrollProgressVar` can either be promoted to `src/components/ui/` & `src/lib/` with Lead Architect contract alignment per [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §4, or reused cleanly.)*

### 7.2 Mandatory Verification Gates
1. **Accessibility (`e2e/routes.spec.ts`, `e2e/a11y.spec.ts`):** Exactly one `<h1>`, one `<main>`, valid `aria-expanded` / `aria-controls` on accordion and mobile award toggles, `>= 44px` hit areas on all interactive controls, `rel="me noopener noreferrer"` on external links, and all decorative layers `aria-hidden="true"`.
2. **Dual-Theme Contrast (`e2e/theme.spec.ts`):** Every custom surface, quote panel, hairline, reticle, and backdrop watermark verified at `>= 4.5:1` contrast in both `[data-theme='dark']` and `[data-theme='light']`.
3. **Responsive Overflow (`e2e/responsive.spec.ts`):** Zero horizontal overflow (`scrollWidth <= clientWidth`) at `1440×900`, `768×1024`, `390×844`, and `360px` widths.
4. **Reduced Motion (`html[data-motion='reduced']`):** Zero stuck `opacity: 0` elements, zero parallax/tilt offsets, instant accordion expand, static lit Process Spine and `--p: 0.85` Light-Flood glow.
5. **Checks:** `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run test:e2e`.

---

## 8. Open Decisions Before Writing Code

1. **Optional Portrait Photo:** Do you want to supply a portrait photo in `public/` for the Hero Creator Monolith, or ship with the bespoke dual-ring geometric `KU` orbital sigil?
2. **Reel "Assembly Replay" Effect:** Should we include **both** the native Blueprint-to-Render scroll choreography **and** the optional on-demand `"Replay build"` particle/wireframe cursor sequence (`AssemblyReplay.tsx` matching `intro_fx.jpg` / `outro_fx.jpg`), or keep only the native scroll/parallax/spine/tilt effects?
3. **Marquee & Craft Lens:** Should we include the verified campus/industry **Ecosystem Marquee** (`TBRL · DRDO`, `Zimo One`, `PEC`, `PECFEST`, `WOPI`, `Lumière`, `TEDxPEC`, etc.) and an interactive dual-discipline craft preview on `/about`?
4. **Homepage Sync:** Should `AboutTeaser` in [`src/components/home/ClassicHome.tsx`](src/components/home/ClassicHome.tsx) also be updated alongside `/about`?
