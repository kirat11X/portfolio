import type { EngineeringProject } from '@/types';

// Engineering projects: the gallery, the case-study pages and — for entries with
// `featured: true` — the exhibits in the 3D world (the first six by `order`).
//
// Every statement below comes from the project's own docs, code or git history.
// docs/CONTENT_SOURCES.md lists the source of each fact, what is unverified and
// the open questions for Kirat. When editing (docs/ARCHITECTURE.md §6):
// - Unknown → leave the field out. Never estimate results, dates or links.
// - `results`: measured outcomes only, worded as precisely as they were recorded.
// - `contribution`, `role` and `learnings` are Kirat's own words; they stay
//   empty until he writes them.
// - `links`: only URLs checked to load publicly (HTTP 200).
// - `summary` stays under 240 characters (cards and 3D panels); `order` 1 = flagship.
export const engineeringProjects: EngineeringProject[] = [
  {
    slug: 'lumina-lighting',
    discipline: 'engineering',
    category: 'software',
    title: 'Lumina — Smart RGB Home Lighting Platform',
    tagline: 'Voice-assisted WS2812B LED controller for ESP32 (Wi-Fi/Cloud/BLE) & Arduino + HC-05.',
    summary:
      'A cross-platform smart lighting app (Android APK & Windows Electron) and dual microcontroller firmware suite driving up to 400 WS2812B LEDs with 12 lighting engines, multi-zone painting, voice commands, and MQTT cloud control.',
    overview:
      'Lumina v2.2.0 unifies embedded hardware control and modern cross-platform software. It ships native firmware for ESP32 (ESP-IDF RMT TX driver, Wi-Fi, mDNS, UDP LAN discovery, BLE GATT, and outbound MQTT/WSS cloud relay for control from anywhere without port-forwarding) and Arduino Uno + HC-05 (zero-heap SRAM design over Bluetooth Classic SPP or USB Serial). One React + Capacitor + Electron codebase controls both hardware modes with live power telemetry, multi-zone strip painting, automation scripts, and natural-language voice commands.',
    problem:
      'Most addressable LED strips rely on fragile single-vendor apps, require router port-forwarding for remote access, or lock users into one microcontroller ecosystem with poor power estimation and no zone-level scripting.',
    approach: [
      'Built a dual hardware mode switcher inside one shared app supporting ESP32 (Wi-Fi, Anywhere Cloud, BLE, up to 400 LEDs) and Arduino Uno + HC-05 (Bluetooth Classic SPP and USB Serial, up to 350 LEDs).',
      'Wrote zero-copy ESP-IDF 5 RMT TX firmware on ESP32 at 50 FPS with NVS flash persistence, UDP port 4210 auto-discovery, and a zero-heap Arduino Uno firmware with a 4000 mA safety limiter.',
      'Designed 12 fluid lighting engines (Solid, Rainbow, Breathe, Chase, Fireplace, Aurora, Sunset, Ocean, Comet, Sparkle, Strobe, Zones) plus an 8-zone strip painter and 2000K–6500K white temperature slider.',
      'Integrated Capacitor native speech recognition and webcam/camera Wi-Fi QR provisioning alongside an outbound MQTT/WSS cloud relay paired by QR code.',
      'Shipped an Automation Script Studio supporting curated routines (Movie Night, Morning Wake-Up, Deep Focus, Sunset Unwind) and custom 12-step autonomous ESP32 scripts.',
    ],
    pipeline: [
      { label: 'Voice / Touch / QR', detail: 'Android APK (Capacitor) & Windows Desktop (Electron)' },
      { label: 'Dual Transport Layer', detail: 'Wi-Fi / UDP LAN, MQTT/WSS Cloud Relay, BLE, HC-05 SPP, USB Serial' },
      { label: 'Lighting Engine', detail: '12 effects, 8-zone painter, 2000K–6500K CT, live mA/W estimate' },
      { label: 'Microcontroller Firmware', detail: 'ESP32 RMT TX (400 LEDs) & Arduino Uno zero-heap (350 LEDs)' },
      { label: 'WS2812B Strip', detail: '5V 5A LM25 buck power with common ground & safety limiter' },
    ],
    stack: [
      { group: 'App & Desktop', items: ['TypeScript', 'React', 'Capacitor (Android)', 'Electron (Windows)', 'Tailwind CSS'] },
      { group: 'Embedded Firmware', items: ['ESP32 (ESP-IDF RMT)', 'Arduino Uno', 'WS2812B', 'HC-05 Bluetooth SPP'] },
      { group: 'Connectivity', items: ['Wi-Fi / mDNS / UDP', 'MQTT / WSS Cloud Relay', 'BLE GATT', 'Web/USB Serial'] },
    ],
    tags: ['TypeScript', 'ESP32', 'Arduino', 'IoT', 'Electron', 'Capacitor', 'MQTT', 'BLE'],
    cover: {
      kind: 'image',
      src: '/engineering/lumina-lighting-thumbnail.jpg',
      alt: 'Lumina desktop and mobile smart RGB lighting controller showcase',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/lumina-lighting-thumbnail.jpg',
        alt: 'Lumina dual-platform showcase showing Windows Electron and Android APK interfaces',
        caption: 'Dual-platform showcase: Windows Desktop & Android Mobile sharing one codebase.',
      },
      {
        kind: 'image',
        src: '/engineering/lumina-lighting-studio.jpg',
        alt: 'Lumina chromatic control wheel and live power telemetry view',
        caption: 'Chromatic control with HSV wheel, 2000K–6500K slider, and live mA/W power estimation.',
      },
      {
        kind: 'image',
        src: '/engineering/lumina-lighting-zones.jpg',
        alt: 'Lumina multi-zone LED strip painter',
        caption: 'Multi-zone strip painter splitting WS2812B strips into independent ranges.',
      },
      {
        kind: 'image',
        src: '/engineering/lumina-lighting-arduino.jpg',
        alt: 'Lumina Arduino Uno and HC-05 Bluetooth Classic mode',
        caption: 'Arduino Uno + HC-05 Bluetooth Classic SPP / USB Serial control mode.',
      },
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/lumina-lighting',
        kind: 'github',
      },
      {
        label: 'Watch Launch Video (v2.2.0)',
        href: 'https://github.com/kirat11X/lumina-lighting/releases/download/v2.2.0/Lumina-Promo-v2.mp4',
        kind: 'video',
      },
      {
        label: 'Download Android APK (v2.2.0)',
        href: 'https://github.com/kirat11X/lumina-lighting/releases/download/v2.2.0/Lumina-Android.apk',
        kind: 'other',
      },
      {
        label: 'Download Windows App (.exe)',
        href: 'https://github.com/kirat11X/lumina-lighting/releases/download/v2.2.0/Lumina-Windows.exe',
        kind: 'other',
      },
    ],
    status: 'shipped',
    year: '2026',
    featured: true,
    order: 0,
    sourceNote:
      'From the kirat11X/lumina-lighting repository and v2.2.0 GitHub Release (December 2026).',
  },
  {
    slug: 'ikas-kinetic-analysis',
    discipline: 'engineering',
    category: 'cv',
    title: 'IKAS — Intelligent Kinetic Analysis System',
    tagline: 'Non-contact high-speed rock fragment detection, tracking, and 2D/pseudo-3D velocity analysis.',
    summary:
      'An end-to-end computer vision and scientific-Python pipeline using YOLOv8m-seg, multi-object tracking, and pinhole/homography camera calibration to measure fragment sizes and speeds directly from high-speed video.',
    overview:
      'IKAS replaces physical catch trays and contact sensors with camera-based non-contact kinematic measurement. Built for falling rocks, projectile trials, and 50,000 FPS fragmentation video, it unifies a 61,777-file curated dataset with YOLOv8m-seg instance segmentation, frame-to-frame tracking, optical/homography pixel-to-metre calibration, and a Streamlit dashboard displaying velocity curves and trajectory plots.',
    problem:
      'Measuring fast-moving rock fragments and debris dispersion with physical sensors is slow, invasive, and impractical for high-speed trials. Teams need repeatable visual detection calibrated into real physical units (m/s).',
    approach: [
      'Curated and unified a 61,777-file multi-source dataset covering falling rocks, debris dispersion, and dense outdoor gravel scenes.',
      'Trained YOLOv8m-seg and YOLOv8m detection/segmentation models with GPU presets and automated pre-labeling helpers.',
      'Built a 6-stage TrialPreprocessor and multi-object tracking pipeline to follow small, fast fragments across high-speed frames.',
      'Converted pixel motion to physical velocity (m/s) via camera optics (focal length, sensor width, distance) and 4-point perspective homography.',
      'Delivered an interactive Streamlit analytics dashboard with trajectory overlays, velocity summaries, and kinematic plots, mirrored with demos on Hugging Face.',
    ],
    pipeline: [
      { label: 'High-speed video input', detail: 'Standard & 50,000 FPS fragmentation trials' },
      { label: 'TrialPreprocessor', detail: 'Frame conditioning & calibration metadata' },
      { label: 'YOLOv8m-seg / YOLOv8m', detail: 'Instance segmentation & fragment detection' },
      { label: 'Multi-object tracking', detail: 'Persistent IDs across debris trajectories' },
      { label: 'Metric calibration', detail: 'Pinhole optics or 4-point homography (m/s)' },
      { label: 'Kinematic dashboard', detail: 'Streamlit UI with velocity & trajectory plots' },
    ],
    stack: [
      { group: 'Computer Vision & ML', items: ['Python', 'PyTorch', 'YOLOv8m-seg', 'OpenCV'] },
      { group: 'Scientific & Calibration', items: ['NumPy', 'SciPy', 'Pinhole Optics', 'Homography'] },
      { group: 'App & Packaging', items: ['Streamlit', 'Docker', 'GPU Compose', 'Hugging Face'] },
    ],
    tags: ['Python', 'YOLOv8', 'Computer Vision', 'OpenCV', 'Tracking', 'Streamlit', 'Docker'],
    cover: {
      kind: 'image',
      src: '/engineering/ikas-highspeed-egg.png',
      alt: 'IKAS high-speed 50,000 FPS fragmentation detection and tracking output',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/ikas-highspeed-egg.png',
        alt: 'High-speed 50,000 FPS fragmentation analysis in IKAS',
        caption: 'High-speed 50,000 FPS fragmentation detection and tracking.',
      },
      {
        kind: 'image',
        src: '/engineering/ikas-falling-rocks.png',
        alt: 'Falling rock instance segmentation and tracking output',
        caption: 'Falling rock segmentation and persistent ID tracking.',
      },
      {
        kind: 'image',
        src: '/engineering/ikas-debris-tracking.png',
        alt: 'Small high-speed debris tracking across frames',
        caption: 'High-speed small-debris tracking.',
      },
      {
        kind: 'image',
        src: '/engineering/ikas-gravel-field.png',
        alt: 'Dense outdoor gravel detection output',
        caption: 'Dense outdoor gravel fragment detection.',
      },
      {
        kind: 'image',
        src: '/engineering/ikas-ui-results.png',
        alt: 'IKAS dashboard analysis results and velocity summary',
        caption: 'Streamlit dashboard: analysis results and velocity summary.',
      },
      {
        kind: 'image',
        src: '/engineering/ikas-ui-plots.png',
        alt: 'IKAS dashboard speed and trajectory kinematic plots',
        caption: 'Streamlit dashboard: speed and trajectory kinematic plots.',
      },
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/IKAS-Intelligent-Kinetic-Analysis-System',
        kind: 'github',
      },
      {
        label: 'Video Deep Dive (5 min)',
        href: 'https://github.com/kirat11X/IKAS-Intelligent-Kinetic-Analysis-System/raw/main/Demo/video_03_codebase_and_workings_deep_dive.mp4',
        kind: 'video',
      },
      {
        label: 'Walkthrough: Progress & Results',
        href: 'https://github.com/kirat11X/IKAS-Intelligent-Kinetic-Analysis-System/raw/main/Demo/video_01_project_progress_and_results.mp4',
        kind: 'video',
      },
      {
        label: 'Walkthrough: Architecture & Calibration',
        href: 'https://github.com/kirat11X/IKAS-Intelligent-Kinetic-Analysis-System/raw/main/Demo/video_02_architecture_and_calibration.mp4',
        kind: 'video',
      },
      {
        label: 'Hugging Face Models & Demos',
        href: 'https://huggingface.co/kritansh/IKAS-Intelligent-Kinetic-Analysis-System/tree/main/Demo',
        kind: 'other',
      },
    ],
    status: 'research',
    year: '2026',
    featured: true,
    order: 1,
    sourceNote:
      'From the kirat11X/IKAS-Intelligent-Kinetic-Analysis-System README, assets, and Demo archive (December 2026).',
  },
  {
    slug: 'ai-harness',
    discipline: 'engineering',
    category: 'software',
    title: 'AI Harness — Local-First Agentic Orchestrator',
    tagline: 'Rust + Tauri v2 desktop workspace unifying AI CLIs, SSH remotes, voice routing, and secret redaction.',
    summary:
      'A trait-based Rust and Tauri v2 desktop orchestrator that streams local and SSH AI CLI sessions into xterm.js, routes voice transcripts losslessly by byte-offset via Ollama, and enforces a streaming secret/PII redaction firewall.',
    overview:
      'Built for split-compute performance under the PolyForm Noncommercial License 1.0.0. All PTY/SSH streaming, ANSI-stripped rate-limit detection, Ollama HTTP routing, vault syncing, OS keyring secrets, and voice transcription run natively in Rust (tokio). The React 19 + TypeScript + xterm.js + @xyflow/react frontend acts strictly as a thin presentation layer featuring a resizable multi-provider workspace and a 7-stage DAG telemetry view.',
    problem:
      'Managing multiple AI coding CLIs, SSH hosts, voice prompts, and shared skills creates context switching and credential-leak risks. Rewriting prompts through router LLMs can also silently drop instructions.',
    approach: [
      'Designed trait-based Rust abstractions (AgentRunner, VoiceTranscriber, TranscriptRouter, VaultStore) decoupled from Tauri so core modules remain headlessly testable.',
      'Enforced lossless prompt integrity: LocalRouter splits transcripts into byte-offset chunks and constrains Ollama strictly to JSON RouteSpan indices, slicing the original transcript verbatim.',
      'Added an OS keyring credential store and a streaming secret/PII redaction firewall running before PTY, API, telemetry, or vault dispatch.',
      'Implemented Git worktree isolation, OS process-tree teardown, SQLite telemetry, and universal GitHub/Gist/Markdown skill ingestion with a quarantine scanner.',
      'Built a thin React 19 UI with WebGL-accelerated xterm.js terminals, resizable provider sidebar, @xyflow/react 7-stage DAG view, and human-in-the-loop browser research tabs.',
    ],
    pipeline: [
      { label: 'Voice / Text input', detail: 'cpal recorder with Moonshine, Whisper, or API transcription' },
      { label: 'Lossless Router', detail: 'Ollama JSON-schema RouteSpan byte-offset slicing' },
      { label: 'Redaction Firewall', detail: 'Streaming secret/PII scrubbing & OS keyring lookup' },
      { label: 'Runner Layer', detail: 'Unified CliPtyRunner for local CLIs & SSH remotes' },
      { label: 'Workspace & Telemetry', detail: 'React 19, xterm.js WebGL, SQLite & 7-stage DAG UI' },
    ],
    stack: [
      { group: 'Native Core', items: ['Rust (MSRV 1.92+)', 'Tokio', 'Tauri v2', 'SQLite', 'OS Keyring'] },
      { group: 'Frontend', items: ['React 19', 'TypeScript', 'Vite 6', 'Tailwind CSS v4', 'xterm.js', '@xyflow/react'] },
      { group: 'AI & Voice', items: ['Ollama', 'Moonshine', 'Whisper', 'Groq / OpenAI API'] },
    ],
    tags: ['Rust', 'Tauri', 'React', 'TypeScript', 'Ollama', 'xterm.js', 'SQLite', 'Security'],
    cover: {
      kind: 'image',
      src: '/engineering/ai-harness-thumbnail.jpg',
      alt: 'AI Harness desktop workspace preview with provider sidebar, terminal, and 7-stage DAG',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/AI-Harness',
        kind: 'github',
      },
    ],
    status: 'in-progress',
    year: '2026',
    featured: true,
    order: 2,
    sourceNote:
      'From the kirat11X/AI-Harness repository, AGENTS.md, Cargo.toml, src-ui/package.json, and commit history (December 2026).',
  },
  {
    slug: 'tensortonic-solutions',
    discipline: 'engineering',
    category: 'ml',
    title: 'TensorTonic — ML Algorithms from Scratch',
    tagline: 'Verified NumPy implementations of core machine learning and deep learning primitives.',
    summary:
      'An automatically synced repository of verified TensorTonic solutions implementing foundational machine learning primitives in pure NumPy—from vectorized activations and matrix transforms to binary logistic regression training loops.',
    overview:
      'A focused practice log implementing core ML building blocks without high-level autograd or framework shortcuts, verified against TensorTonic test suites covering numerical stability, rectangular shape preservation, and gradient descent convergence.',
    problem:
      'High-level ML frameworks abstract away array shapes, numerical stability, and gradient updates. Implementing each primitive from scratch builds intuition for what happens inside modern training loops.',
    approach: [
      'Implemented vectorized sigmoid activation in NumPy handling scalars, lists, vectors, and matrices safely across large positive and negative inputs.',
      'Built a binary logistic regression training loop from scratch with sigmoid probabilities, gradient descent, and learned weight/bias updates.',
      'Implemented manual matrix transpose preserving rectangular shapes without mutating the original input array.',
      'Built configurable sequence padding and truncation for variable-length token ID sequences.',
    ],
    stack: [
      { group: 'Core', items: ['Python', 'NumPy'] },
      { group: 'Topics', items: ['Logistic Regression', 'Vectorized Activations', 'Linear Algebra', 'Sequence Padding'] },
    ],
    tags: ['Python', 'NumPy', 'Machine Learning', 'Math'],
    cover: {
      kind: 'image',
      src: '/engineering/tensortonic-thumbnail.jpg',
      alt: 'TensorTonic minimal mathematical visualization of sigmoid, matrix transpose, loss curve, and sequence padding',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/TensorTonic-Solutions',
        kind: 'github',
      },
      {
        label: 'TensorTonic Profile',
        href: 'https://www.tensortonic.com/profile/kritansh_11_sss',
        kind: 'other',
      },
    ],
    status: 'in-progress',
    year: '2026',
    order: 15,
    sourceNote:
      'From the kirat11X/TensorTonic-Solutions README (December 2026).',
  },
  {
    slug: 'campus-vehicle-security',
    discipline: 'engineering',
    category: 'software',
    title: 'Campus Vehicle Security & Access-Control System',
    tagline: 'Human-in-the-loop vehicle intelligence for a three-gate college campus.',
    summary:
      'A FastAPI and PostgreSQL service that ingests camera plate reads over MQTT, links them to a vehicle registry, logs entries and exits and screens delivery invoices, giving guards context while they make every decision.',
    overview:
      'B.Tech honours project. Frigate cameras at three gates publish number-plate reads over MQTT; a central server records each read as an observation, resolves it against a registry of vehicles and owners, derives entry and exit movements and raises alerts in a web and Android console. A second flow reads delivery invoices with OCR and screens every line against a policy table. The software never opens a barrier: guards remain the decision-makers.',
    problem:
      'Guards at three gates need to know quickly whose vehicle is arriving, whether a delivery is legitimate and what happened earlier. Camera plate reads are probabilistic and often wrong, so they cannot be treated as identities, and a misread must never become an automatic security decision.',
    approach: [
      'Kept perception and policy apart: a plate read is stored with its confidence as an observation, never as an identity or an access decision.',
      'Ingested Frigate events from MQTT idempotently, keyed on the tracked-object id, normalising plates while preserving the raw read.',
      'Modelled vehicles, owners and residence as separate entities; near-miss reads are shown as needing review and are never linked automatically.',
      'Logged an entry or exit only when the direction comes from a declared camera lane, a declared zone order or a guard; movement records are append-only and corrected by new rows.',
      'Screened delivery invoices with OCR (RapidOCR, Tesseract fallback), a line-item parser, a policy table returning ALLOW, REVIEW or ALERT with reason codes, and a check that the lines add up to the total.',
    ],
    pipeline: [
      { label: 'Gate camera', detail: 'Frigate NVR reads number plates' },
      { label: 'MQTT', detail: 'Mosquitto event bus' },
      { label: 'Ingestion worker', detail: 'Camera-to-gate mapping, plate normalisation, deduplication' },
      { label: 'Observation store', detail: 'PostgreSQL, history never hard-deleted' },
      { label: 'Registry resolution', detail: 'Linked, unlinked or needs review' },
      { label: 'Movements & alerts', detail: 'Direction from declared lanes or guards' },
      { label: 'Guard console', detail: 'React web app and Capacitor Android app' },
    ],
    stack: [
      { group: 'Backend', items: ['Python', 'FastAPI', 'SQLAlchemy 2', 'Pydantic v2', 'Alembic'] },
      { group: 'Data & messaging', items: ['PostgreSQL 16', 'Mosquitto (MQTT)', 'n8n', 'Telegram Bot API'] },
      { group: 'Vision, OCR & LLM', items: ['Frigate NVR 0.18 (VAAPI)', 'RapidOCR', 'Tesseract', 'Ollama (Qwen3 4B)'] },
      { group: 'Console', items: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'TanStack Query', 'Capacitor'] },
      { group: 'Infrastructure', items: ['Docker Compose', 'Turnkey start.sh'] },
    ],
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'MQTT', 'Frigate', 'OCR', 'Ollama', 'React', 'Capacitor'],
    cover: {
      kind: 'image',
      src: '/engineering/cvs-acs-thumbnail.jpg',
      alt: 'Campus Vehicle Security & Access-Control System dashboard with 3-gate map and OCR screening checklist',
    },
    results: [
      'Automated pytest suite expanded to 138+ tests alongside a turnkey ./start.sh launcher for Docker infrastructure, migrations, Ollama, backend, and frontend.',
      'Delivery screening upgraded with Ollama (qwen3:4b-instruct) plus a 26,172+ deliverables master CSV and a Telegram resident onboarding & invoice intake bot.',
      'The end-to-end integration test passes for all three flows: camera → MQTT → API → database, invoice → OCR → database, and webhook → n8n → API.',
    ],
    links: [
      {
        label: 'Source on GitHub (CVS-ACS)',
        href: 'https://github.com/kirat11X/CVS-ACS--Campus-Vehicle-Security-Access-Control-System',
        kind: 'github',
      },
    ],
    status: 'in-progress',
    year: '2026',
    order: 7,
    sourceNote:
      'From the CVS-ACS repository README, architecture notes, context.md and setup report (December 2026).',
  },
  {
    slug: 'voice-clone-detection',
    discipline: 'engineering',
    category: 'ml',
    title: 'Real-Time Voice-Cloning Detection',
    tagline: 'Flags AI-cloned voices in live calls from one-second windows of speech.',
    summary:
      'A streaming detector for cloned voices in calls: speech is cut into one-second windows, scored by three anti-spoofing branches, fused into a calibrated probability and accumulated by a sequential test into SAFE, INVESTIGATE or HIGH_RISK.',
    overview:
      'A team project for SIH 2026. Silero VAD gates the audio and cuts it into overlapping one-second windows; a fine-tuned AASIST anti-spoofing network, a prosody and acoustic gradient-boosting model and a spectral CNN each score every window, and a calibrated logistic-regression stacker fuses them. A Wald sequential probability ratio test turns the stream of scores into a call-level risk state on a live dashboard, and after the call a Whisper transcript feeds a schema-validated extractor for transaction details.',
    problem:
      'Cloned voices are used in phone fraud. A detector has to decide within seconds from short windows of speech, keep false alarms on real callers low, and still catch audio from text-to-speech systems it was not trained on.',
    approach: [
      'Segmented speech with Silero VAD into 1.0 s windows with a 0.5 s hop at 16 kHz.',
      'Fine-tuned AASIST on Indian real and synthetic speech with leakage-controlled splits, then Platt-calibrated it and chose the operating threshold on a separate calibration split.',
      'Added synthetic voices from further generators, split by voice persona so that no synthetic voice appears in both training and test data.',
      'Fused the calibrated branch scores with a regularised logistic-regression stacker, itself calibrated on the calibration split.',
      'Accumulated evidence across windows with a bounded Wald SPRT (α = 0.005, β = 0.001, at most 20 windows) that returns INVESTIGATE when inconclusive.',
    ],
    pipeline: [
      { label: 'Audio stream', detail: 'Microphone, file or WebSocket' },
      { label: 'VAD windowing', detail: 'Silero VAD · 1 s windows, 0.5 s hop' },
      { label: 'Spoof branches', detail: 'Fine-tuned AASIST · prosody GBDT · spectral CNN' },
      { label: 'Calibrated fusion', detail: 'Logistic-regression stacker → P(AI) per window' },
      { label: 'Sequential test', detail: 'Wald SPRT → SAFE / INVESTIGATE / HIGH_RISK' },
      { label: 'Dashboard & post-call', detail: 'Live risk view · Whisper transcript → transaction details' },
    ],
    stack: [
      { group: 'Models', items: ['PyTorch', 'AASIST', 'Silero VAD', 'CatBoost', 'scikit-learn', 'Whisper'] },
      { group: 'Backend', items: ['Python', 'FastAPI', 'WebSockets'] },
      { group: 'Dashboard', items: ['React', 'Vite', 'Tailwind CSS'] },
    ],
    tags: ['PyTorch', 'AASIST', 'Silero VAD', 'CatBoost', 'scikit-learn', 'Whisper', 'FastAPI', 'React', 'AI Voice Detector', 'Fraud Analysis'],
    cover: {
      kind: 'image',
      src: '/engineering/voice-clone-thumbnail.jpg',
      alt: 'Real-time voice-cloning detection spectrogram comparing authentic speech and synthetic anomaly markers',
    },
    results: [
      'Domain fine-tuning raised AASIST accuracy from 88.48% to 99.85% and cut the equal error rate from 14.54% to 0.00% on the same 1,996-clip held-out test split.',
      'After adding multi-generator synthetic speech: 99.80% accuracy (2,507 of 2,512 clips) and 0.16% EER on the held-out multi-generator test split.',
      'Three-branch fusion classified all 2,512 held-out test clips correctly; with Fish Audio held out at the fusion level, 498 of 500.',
      'Streaming check on one ElevenLabs recording: HIGH_RISK on the second window, with a warm per-window latency of 38.8 ms on average (P95 42.9 ms).',
    ],
    team: 'Team project (SIH 2026)',
    status: 'prototype',
    year: '2026',
    order: 8,
    sourceNote:
      'From the team’s PROGRESS.md and module READMEs (September 2026). All figures are on held-out splits of public speech corpora (Svarah, Orpheus TTS, Indic Audio), not on real phone calls.',
  },
  {
    slug: 'indian-anpr-research',
    discipline: 'engineering',
    category: 'research',
    title: 'Indian Number-Plate Recognition: Research Track',
    tagline: 'Licence-clean data, leakage-safe evaluation and a human-in-the-loop training loop for Indian plates.',
    summary:
      'The ML research track of the campus security project: a YOLO11n plate detector trained on licence-cleared Indian datasets, a human-in-the-loop retraining loop gated by a frozen gold set, and a QLoRA classifier for invoice items.',
    overview:
      'Research track of the honours project, kept separate from the production system so that models only ever propose. It covers licence auditing and leakage-safe splits, plate detectors trained on merged Indian datasets, a human-in-the-loop pipeline in which only reviewed labels can train the next model, and a Qwen3-1.7B classifier that maps invoice items to categories for a deterministic policy table. A 22-paper literature review records how each source informs a design decision.',
    problem:
      'Public Indian plate datasets are small, inconsistently licensed or withheld, and naive random splits leak near-duplicate frames between training and test sets, inflating reported accuracy. Model output must also never become a security decision on its own.',
    approach: [
      'Audited dataset licences, excluding non-commercial, no-derivatives and unknown-licence sets, and split by plate text, video or source before any frame was used.',
      'Trained YOLO11n plate detectors with Ultralytics on an RTX 4050 laptop GPU and evaluated each test split once, behind a lock file.',
      'Built a review loop: model proposals, a 10% random audit plus uncertainty sampling, a localhost review app and a hash-chained audit log; only approved frames can train.',
      'Promoted a new model only if it beats the champion on a frozen, re-hashed gold set (at least +1 pt mAP50-95 or +2 pt exact match, with no slice more than 2 pt worse).',
      'Fine-tuned Qwen3-1.7B with 4-bit QLoRA for invoice item categories and compared it with lexical, kNN and zero-shot baselines using bootstrap confidence intervals.',
    ],
    pipeline: [
      { label: 'Ingest', detail: 'Frames sampled per video; splits frozen by source' },
      { label: 'Propose', detail: 'YOLO detector + ByteTrack + OCR with per-character confidence' },
      { label: 'Select', detail: 'Random audit + uncertainty and rare-slice ranking' },
      { label: 'Review', detail: 'Localhost review app, hash-chained audit log' },
      { label: 'Train', detail: 'Approved frames only, with replay of earlier data' },
      { label: 'Evaluate & promote', detail: 'Frozen gold set, promotion gate, versioned registry' },
      { label: 'Export', detail: 'ONNX / OpenVINO; backend payloads are proposals only' },
    ],
    stack: [
      {
        group: 'Vision',
        items: ['PyTorch', 'Ultralytics YOLO11', 'ByteTrack', 'OpenCV', 'RapidOCR', 'Tesseract', 'fast-plate-ocr'],
      },
      { group: 'Language model', items: ['Qwen3-1.7B', 'Transformers', 'PEFT (QLoRA)', 'bitsandbytes'] },
      { group: 'Tooling', items: ['Streamlit', 'ONNX', 'OpenVINO', 'pytest'] },
    ],
    tags: ['PyTorch', 'YOLO11', 'ByteTrack', 'OCR', 'QLoRA', 'Qwen3', 'Streamlit', 'OpenVINO'],
    cover: {
      kind: 'image',
      src: '/engineering/indian-anpr-thumbnail.jpg',
      alt: 'Indian number-plate recognition research track annotation studio with bounding boxes and review queue',
    },
    results: [
      'Plate detector trained on 1,716 images from 11 licence-cleared Indian sources: test mAP50 0.824 and recall 0.796 (118 held-out images, 142 plates, evaluated once), against 0.554 and 0.567 for the earlier baseline detector.',
      'Invoice item classifier (Qwen3-1.7B + QLoRA): 0.841 accuracy (95% CI 0.746–0.921) on a 63-item synthetic test set, against 0.365 for a lexical baseline and 0.333 zero-shot.',
    ],
    status: 'research',
    year: '2026',
    order: 9,
    sourceNote:
      'From research_track/ (RESULTS_A.md, RESULTS_C.md, PROGRESS_TRAIN.md, hitl_anpr/README.md). Metrics are on public and synthetic data, not campus gate footage or real invoices.',
  },
  {
    slug: 'libreshare-p2p-transfer',
    discipline: 'engineering',
    category: 'software',
    title: 'LibreShare — Cross-Platform P2P File Transfer',
    tagline: 'Fast, end-to-end encrypted peer-to-peer file transfer across local networks and internet relays without cloud storage.',
    summary:
      'A high-performance, cross-platform P2P file sharing application and protocol engine built in Flutter and Dart. Features mDNS/UDP local discovery, TLS 1.3 encryption, SAS verification, 4 MiB verified chunk streaming, and zero-install browser Web Portals.',
    overview:
      'LibreShare is an open-source, zero-cloud peer-to-peer file transfer platform for Android, iOS, Linux, macOS, and Windows. Devices on the same Wi-Fi or LAN discover each other automatically via UDP multicast and mDNS, establishing direct TLS 1.3 encrypted streams verified by 6-digit Short Authentication String (SAS) out-of-band codes. The pure-Dart core engine implements the custom LSP/1 wire protocol with 4 MiB verified chunks, resumable transfers, NAT traversal, and internet relay fallback. Also includes a built-in zero-install HTTP Web Portal enabling QR-code browser file sharing with any device without app installation.',
    problem:
      'Existing file-sharing tools either compromise privacy through centralized cloud uploads, enforce account registration, throttle bandwidth, or lack seamless cross-platform interoperability across mobile, desktop, and web environments.',
    approach: [
      'Engineered a custom binary wire protocol (LSP/1) with 4 MiB chunk pipelining and SHA-256 integrity verification, supporting instant resume on interrupted transfers.',
      'Implemented local network zero-configuration discovery using UDP broadcast and mDNS, falling back to encrypted internet relay tunnels when direct routing fails.',
      'Secured connections using TLS 1.3 with certificate pinning, complemented by 6-digit Short Authentication String (SAS) out-of-band verification to prevent MITM attacks.',
      'Built high-throughput native hashing using Dart FFI bindings to OpenSSL libcrypto / Windows bcrypt, exceeding 500 MiB/s hash rates.',
      'Developed a zero-install HTTP Web Portal allowing instant browser-based file exchange with non-app devices via QR code pairing.',
    ],
    pipeline: [
      { label: 'Peer Discovery', detail: 'mDNS, UDP multicast & Nostr relay rendezvous' },
      { label: 'Handshake & Auth', detail: 'TLS 1.3 ephemeral cert pinning & 6-digit SAS verification' },
      { label: 'Chunking Engine', detail: '4 MiB streams with FFI SHA-256 verification & resume' },
      { label: 'Connection Ladder', detail: 'Wi-Fi direct → LAN link-local → AES-256-GCM tunnel' },
      { label: 'Web Portal', detail: 'Embedded HTTP server with QR-code browser pairing' },
    ],
    stack: [
      { group: 'Core Engine & Protocol', items: ['Dart 3', 'TLS 1.3', 'FFI / OpenSSL', 'UDP Multicast', 'mDNS'] },
      { group: 'Client Applications', items: ['Flutter 3', 'Android', 'iOS', 'macOS', 'Linux', 'Windows'] },
      { group: 'Security & Networking', items: ['AES-256-GCM', 'SHA-256', 'SAS Codes', 'UPnP / NAT-PMP', 'Docker'] },
    ],
    tags: ['Flutter', 'Dart', 'P2P', 'Networking', 'TLS 1.3', 'Cryptography', 'Cross-Platform', 'Open-Source'],
    cover: {
      kind: 'image',
      src: '/engineering/libreshare-thumbnail.png',
      alt: 'LibreShare cross-platform P2P file transfer application interface showcasing real-time encrypted device-to-device transfers',
      width: 1024,
      height: 576,
      caption: 'LibreShare: Fast, end-to-end encrypted peer-to-peer file transfer across local networks and internet relays.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/libreshare-thumbnail.png',
        alt: 'LibreShare cross-platform P2P file transfer showcase featuring direct Wi-Fi streaming and SAS verification',
        width: 1024,
        height: 576,
        caption: 'LibreShare: High-performance Flutter 3 and Dart core engine with TLS 1.3 encryption and Web Portal sharing.',
      },
    ],
    results: [
      'Achieved local Wi-Fi transfer speeds reaching up to 300 MB/s with native FFI SHA-256 acceleration.',
      'Shipped multi-platform release builds across Android (ARM64 & Universal APKs), Linux (x64 .tar.gz), Windows 10/11 (.exe / x64 zip), and macOS (.app zip) directly downloadable from release packages.',
      'Maintained 100% privacy with zero cloud dependencies, zero telemetry, and over 3,000 automated protocol test suites.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/LibreShare',
        kind: 'github',
      },
      {
        label: 'Download Android APK (arm64)',
        href: 'https://github.com/kirat11X/LibreShare/releases/download/v1.0.0/libreshare-1.0.0-android-arm64-v8a.apk',
        kind: 'other',
      },
      {
        label: 'Download Android APK (Universal)',
        href: 'https://github.com/kirat11X/LibreShare/releases/download/v1.0.0/libreshare-1.0.0-android-universal.apk',
        kind: 'other',
      },
      {
        label: 'Download Linux (x64)',
        href: 'https://github.com/kirat11X/LibreShare/releases/download/v1.0.0/libreshare-1.0.0-linux-x64.tar.gz',
        kind: 'other',
      },
      {
        label: 'Download Windows (.exe)',
        href: 'https://github.com/kirat11X/LibreShare/releases/download/v1.0.0/libreshare-1.0.0-windows-x64.zip',
        kind: 'other',
      },
      {
        label: 'Download macOS (.app)',
        href: 'https://github.com/kirat11X/LibreShare/releases/download/v1.0.0/libreshare-1.0.0-macos.zip',
        kind: 'other',
      },
    ],
    status: 'shipped',
    year: '2026',
    featured: true,
    order: 1,
    sourceNote: 'From the open-source GitHub repository kirat11X/LibreShare and official documentation (2026).',
  },
  {
    slug: 'growplay-table-tennis-analysis',
    discipline: 'engineering',
    category: 'cv',
    title: 'GrowPlay — AI-Powered Table Tennis Coaching Platform',
    tagline: 'Computer vision that turns single-camera table tennis video into ball, bounce, zone and stroke data.',
    summary:
      'An AI-powered table tennis coaching platform combining YOLO table detection, RTMPose player biomechanics, ball tracking, and a sports-specific RAG assistant for tactical feedback.',
    overview:
      'GrowPlay is an AI-powered table tennis coaching platform built with React, FastAPI, MongoDB, and Firebase Authentication, featuring a role-based architecture with Super Admin support. A tactical vision pipeline combines custom YOLO table detection and homography with ball tracking to segment bounces, landing zones and rallies; a biomechanical branch runs RTMPose whole-body pose estimation on stroke clips to analyze joint velocities and player form. A sports-specific RAG assistant integrates table tennis literature and player telemetry to generate personalized coaching recommendations.',
    problem:
      'Qualified table tennis coaches are expensive and scarce for small academies, so technique and match patterns often go unmeasured. A single angled camera, a small motion-blurred ball and players occluding the table make automatic analysis difficult.',
    approach: [
      'Tracked the ball with the BlurBall HRNet-48 detector over a three-frame temporal window in FP16, with fine-tuning on match footage started.',
      'Located the table with a custom-trained YOLOv8x detector and mapped image points to table coordinates in centimetres (274 × 152.5 cm) through a homography.',
      'Ran RTMPose 133-keypoint whole-body pose through ONNX Runtime with a YOLO racket detector, and derived per-frame joint angles and velocities.',
      'Classified strokes with a 1D-CNN + DTW cascade: the CNN proposes a stroke type, and DTW against averaged template strokes, binned by camera viewpoint, scores form.',
      'Built a sports-specific RAG assistant with FastAPI and vector retrieval to generate tactical match analysis and personalized training insights.',
    ],
    pipeline: [
      { label: 'Video in', detail: 'Match video plus short stroke clips' },
      { label: 'Ball tracking', detail: 'BlurBall HRNet-48, three-frame window' },
      { label: 'Table homography', detail: 'YOLO table detection → 2D coordinate extraction' },
      { label: 'Rally analysis', detail: 'Bounces, landing zones, net crossings, rallies' },
      { label: 'Pose & racket', detail: 'RTMPose whole-body + YOLO racket detector' },
      { label: 'Stroke classification', detail: '1D-CNN + DTW form scoring' },
      { label: 'Coaching RAG', detail: 'RAG assistant generating tactical recommendations' },
    ],
    stack: [
      { group: 'Vision models', items: ['PyTorch', 'BlurBall', 'Ultralytics YOLO', 'RTMPose', 'ONNX Runtime'] },
      { group: 'Analysis & AI', items: ['OpenCV', 'NumPy', 'SciPy', 'pandas', 'RAG'] },
      { group: 'Apps & Backend', items: ['React', 'FastAPI', 'MongoDB', 'Firebase', 'Streamlit'] },
    ],
    tags: ['React', 'FastAPI', 'MongoDB', 'Firebase', 'YOLO', 'RAG', 'RTMPose', 'OpenCV', 'PyTorch'],
    cover: {
      kind: 'image',
      src: '/engineering/growplay-thumbnail.jpg',
      alt: 'GrowPlay AI table tennis coaching visualization with isometric table, ball trajectory arc, and bounce heatmap',
    },
    status: 'prototype',
    year: '2026',
    order: 20,
    sourceNote:
      'From the GrowPlay codebase, requirements document and commit history (2026).',
  },
  {
    slug: 'failure-synthesis-system',
    discipline: 'engineering',
    category: 'software',
    title: 'Failure Synthesis System',
    tagline: 'Crash-tolerant event logging and deterministic evidence building for failure investigations.',
    summary:
      'A team prototype for investigating failures across fleets of machines: a crash-tolerant Java block store for binary events and a deterministic Python decoder that turns a bounded time window into evidence.',
    overview:
      'CSE minor project by a four-member team, with a multi-drone fleet as the running example. Both halves share a frozen binary contract with golden fixtures: the Java core decides what evidence exists and retrieves it within a bounded window, and the Python layer decides how it is decoded and presented. Anything that cannot be decoded is reported as unknown rather than guessed; an LLM explanation layer over this evidence is the next stage.',
    problem:
      'When one machine in a fleet fails, the cause often sits in another machine’s logs, and the logger itself may crash mid-write. Investigators need evidence that survives crashes, can be retrieved across sources in bounded windows, and never mixes guesses with facts.',
    approach: [
      'Froze a v0 binary contract with golden fixtures and shared test vectors that both the Java and the Python side must pass byte for byte.',
      'Stored events in a single-writer Java block store: CRC-32C framed records in zero-preallocated 64 KiB blocks, one source per block.',
      'Recovered by scanning to the first bad record and zeroing torn fragments, idempotently across processes.',
      'Required every retrieval to name a half-open time window of at most one hour and at most 10,000 events, with an exact truncation flag; invalid requests are rejected, never clamped.',
      'Decoded payloads deterministically from YAML schema packs, reporting UNKNOWN_EVENT_TYPE, PARTIALLY_DECODED or MALFORMED_PAYLOAD instead of guessing.',
    ],
    pipeline: [
      { label: 'Event producers', detail: 'Binary events with a fixed envelope' },
      { label: 'Block store', detail: 'Java · CRC-32C records in 64 KiB per-source blocks' },
      { label: 'Crash recovery', detail: 'Stop at the first bad record, zero torn tails' },
      { label: 'Bounded retrieval', detail: 'At most 1 h and 10,000 events, with a truncation flag' },
      { label: 'Deterministic decoder', detail: 'Python · YAML schema packs' },
      { label: 'Evidence builder', detail: 'Grouped by source, with data gaps and clock caveats' },
      { label: 'Explanation', detail: 'Planned: retrieval-augmented LLM synthesis with an output validator' },
    ],
    stack: [
      { group: 'Storage core', items: ['Java 21', 'Maven', 'JUnit 5'] },
      { group: 'Decoding & evidence', items: ['Python 3.11+', 'PyYAML', 'pytest'] },
      { group: 'RAG & synthesis', items: ['Ollama / Qwen3', 'BM25S', 'all-MiniLM-L6-v2', 'Streamlit'] },
    ],
    tags: ['Java', 'Python', 'RAG', 'Ollama', 'Streamlit', 'CRC-32C', 'JUnit', 'pytest'],
    cover: {
      kind: 'image',
      src: '/engineering/fss-thumbnail.png',
      alt: 'Failure Synthesis System live BlockStore and dual-tab Streamlit RCA dashboard',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/fss-thumbnail.png',
        alt: 'FSS live BlockStore and Streamlit RCA interface',
        caption: 'Live BlockStore ingestion and dual-tab Streamlit root-cause analysis UI.',
      },
      {
        kind: 'image',
        src: '/engineering/fss-architecture.png',
        alt: 'FSS system architecture diagram',
        caption: 'End-to-end system architecture connecting Java 21 core, IPC, decoder, and RAG.',
      },
      {
        kind: 'image',
        src: '/engineering/fss-pipeline.png',
        alt: 'FSS pipeline workflow diagram',
        caption: 'Deterministic decoding, manual retrieval, and citation-audited synthesis pipeline.',
      },
      {
        kind: 'image',
        src: '/engineering/fss-hypothesis.png',
        alt: 'FSS grounded hypothesis output separating observed facts from inferences',
        caption: 'Grounded hypothesis output separating observed facts from inferences.',
      },
      {
        kind: 'image',
        src: '/engineering/fss-confusion-matrix.png',
        alt: 'FSS evaluation confusion matrix',
        caption: 'Evaluation confusion matrix across multi-domain failure scenarios.',
      },
    ],
    results: [
      'Crash harness: 60 of 60 SIGKILL-under-load runs recovered with 0 acknowledged events lost and 0 corrupt or out-of-sequence records (1,951,696 acknowledged events).',
      'Truncation at every one of 327,681 byte offsets recovered exactly the expected per-source prefix; 64,816 bit-flip trials returned 0 corrupted records.',
      '171 Python tests (including fuzzing with 20,000 random payloads) and 73 Java tests pass; all 6 golden fixtures decode exactly to the expected output.',
    ],
    team: 'Four-member student team (CSE minor project)',
    links: [
      {
        label: 'Source on GitHub (Full FSS)',
        href: 'https://github.com/kirat11X/FSS-Failure-Synthesis-System-',
        kind: 'github',
      },
      {
        label: 'Technical Walkthrough Video',
        href: 'https://github.com/kirat11X/FSS-Failure-Synthesis-System-/raw/main/FSS_Project_Technical_Walkthrough.mp4',
        kind: 'video',
      },
      {
        label: 'Project Report (PDF)',
        href: 'https://github.com/kirat11X/FSS-Failure-Synthesis-System-/raw/main/FSS_Minor_Project_Report.pdf',
        kind: 'paper',
      },
      {
        label: 'Original Core Repo',
        href: 'https://github.com/kirat11X/Failure-Synthesis-System',
        kind: 'github',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 10,
    sourceNote:
      'From kirat11X/FSS-Failure-Synthesis-System- and kirat11X/Failure-Synthesis-System (December 2026). Durability is verified for process crashes only; OS crashes and power loss were not tested.',
  },
  {
    slug: 'business-entity-resolution',
    discipline: 'engineering',
    category: 'ml',
    title: 'Business Entity Resolution',
    tagline: 'Matching noisy business records across three sources at the scale of millions of records.',
    summary:
      'A record-linkage pipeline for the AWS ML Challenge 2026: country-partitioned blocking, pairwise name and address features, a LightGBM matcher and an exclusivity-enforcing decision layer, tuned for macro F0.5.',
    overview:
      'Each reference business has to be matched to zero or more records from two other sources that share no identifiers and contain abbreviations, transliterations, typos and landmark-style addresses; the test set adds France, which is absent from training. The team’s pipeline normalises text, generates candidates within each country through several complementary blocking channels, scores pairs with gradient-boosted trees and assigns each target record to at most one reference entity.',
    problem:
      'Comparing every pair is infeasible — about 2.2 million reference entities against more than 10 million target records in training — and under the metric a single false merge zeroes that entity’s score. The model also has to generalise to a country it has never seen.',
    approach: [
      'Checked properties of the training labels first (no target record matched two reference entities, and no match crossed a country) and built the decision layer on them.',
      'Generated candidates per country with TF-IDF character n-gram nearest neighbours, a rare-token index, a postal-code and street-number index, and exact core-name keys.',
      'Scored pairs with 19 features: edit-distance and token similarities, legal-form, building-number and postal-code agreement, and rank and margin against the runner-up candidate.',
      'Trained LightGBM with cross-validation grouped by reference entity, and chose thresholds by maximising macro F0.5 on out-of-fold predictions.',
      'Assigned each target record to at most one reference entity with greedy bipartite matching, leaving likely singletons empty.',
    ],
    pipeline: [
      { label: 'Normalise', detail: 'Unicode NFKD, legal forms, abbreviations' },
      { label: 'Block', detail: 'Per-country candidate generation' },
      { label: 'Featurise', detail: '19 pairwise name, address and ranking signals' },
      { label: 'Match', detail: 'LightGBM, entity-grouped cross-validation' },
      { label: 'Threshold', detail: 'Grid search on out-of-fold macro F0.5' },
      { label: 'Assign', detail: 'Greedy bipartite exclusivity, empty singletons' },
    ],
    stack: [
      { group: 'Modelling', items: ['scikit-learn', 'LightGBM', 'XGBoost', 'RapidFuzz'] },
      { group: 'Data', items: ['Python', 'pandas', 'NumPy', 'SciPy'] },
      { group: 'Compute', items: ['AWS EC2'] },
    ],
    tags: ['Python', 'pandas', 'scikit-learn', 'LightGBM', 'XGBoost', 'RapidFuzz', 'AWS EC2'],
    cover: {
      kind: 'image',
      src: '/engineering/entity-resolution-thumbnail.jpg',
      alt: 'Business entity resolution graph diagram converging duplicate source records into canonical entities',
    },
    results: [
      'Validation macro F0.5 of 0.7420 for the hybrid pipeline, against 0.7383 for a TF-IDF cosine baseline with exclusive assignment and 0.7357 for the gradient-boosted classifier alone.',
    ],
    team: 'Team project (team EntityLinkers)',
    status: 'competition',
    year: '2026',
    order: 11,
    sourceNote:
      'From the team’s challenge write-up, the code README and commit history (September 2026). Leaderboard standing is not recorded, and the score predates later iterations of the pipeline.',
  },
  {
    slug: 'dashcam-anpr-pipeline',
    discipline: 'engineering',
    category: 'cv',
    title: 'Dashcam Number-Plate Recognition Pipeline',
    tagline: 'From raw traffic video to tracked vehicles, enhanced plate crops and plate text.',
    summary:
      'A staged ANPR pipeline: FFmpeg frame extraction, quality-scored preprocessing, YOLO vehicle and plate detection, multi-object tracking, plate-crop enhancement and OCR with Indian plate-format correction.',
    overview:
      'An earlier, standalone pipeline that takes a traffic or dashcam video and writes JSON reports of vehicles, plates, track IDs and OCR candidates. An orchestrator runs the stages in order, or starts and stops at any stage, so each step’s output can be inspected and re-run on its own.',
    problem:
      'Plates in moving traffic video are small, blurred and unevenly lit, so single-frame reads are unreliable; useful output needs tracking across frames and the best crop per vehicle.',
    approach: [
      'Extracted frames at a fixed rate with FFmpeg, recording timestamps and source metadata for each.',
      'Scored each frame’s brightness, contrast, sharpness and noise, and picked among filters such as CLAHE and gamma correction.',
      'Detected vehicles with YOLO, then plates inside each vehicle crop.',
      'Tracked vehicles across frames with ByteTrack, DeepSORT or an IoU fallback, keeping the best plate crop per track and enhancing it with CLAHE and sharpening.',
      'Read plates with EasyOCR or PaddleOCR and corrected candidates against Indian plate-format grammar.',
    ],
    pipeline: [
      { label: 'Frames', detail: 'FFmpeg extraction + metadata' },
      { label: 'Preprocess', detail: 'Quality metrics → adaptive filters' },
      { label: 'Detect', detail: 'YOLO vehicles, then plates in crops' },
      { label: 'Track', detail: 'ByteTrack / DeepSORT / IoU fallback' },
      { label: 'Enhance', detail: 'Best crop per track, CLAHE, sharpening' },
      { label: 'Read', detail: 'EasyOCR / PaddleOCR + plate grammar' },
    ],
    stack: [
      { group: 'Vision', items: ['Ultralytics YOLO', 'OpenCV', 'ByteTrack', 'DeepSORT'] },
      { group: 'OCR', items: ['EasyOCR', 'PaddleOCR'] },
      { group: 'Video', items: ['FFmpeg', 'Python'] },
    ],
    tags: ['Python', 'YOLO', 'OpenCV', 'ByteTrack', 'DeepSORT', 'EasyOCR', 'PaddleOCR', 'FFmpeg'],
    cover: {
      kind: 'image',
      src: '/engineering/dashcam-anpr-thumbnail.jpg',
      alt: 'Dashcam number-plate recognition night highway frame with bounding boxes and zoomed plate crop inset',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/VEHICLE_NUMBER_PLATE_DETECTOR_FROM_LIVE_VIDEO',
        kind: 'github',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 12,
    sourceNote: 'From the public repository’s README and commit history (May 2026). No accuracy figures are recorded.',
  },
  {
    slug: 'personal-stream',
    discipline: 'engineering',
    category: 'software',
    title: 'Personal Stream — Movie Streaming Platform',
    tagline: 'A full-stack movie streaming library with AI-ranked curator reviews.',
    summary:
      'A Go and React streaming platform with Gin REST APIs and MongoDB, integrating LangChainGo and Gemini to generate personalized context-aware movie recommendations.',
    overview:
      'Developed a full-stack movie streaming platform featuring a React frontend, Go/Gin REST APIs, and MongoDB for scalable media and user data management. Integrated a personalized recommendation engine using LangChainGo and Gemini to generate context-aware movie suggestions based on user preferences and viewing history. Supports HS256 JWT cookie authentication, role guards, and catalog search.',
    approach: [
      'Developed Go/Gin REST APIs backed by MongoDB for media catalogue, authentication and user preference management.',
      'Integrated LangChainGo and Gemini to generate context-aware movie recommendations based on viewing history and genre affinities.',
      'Issued HS256 access and refresh tokens as HTTP-only cookies with separate secrets, refreshing transparently on a 401.',
      'Built a responsive React 19 client with spotlight carousels, genre rows, URL-synced search, and YouTube stream playback.',
    ],
    pipeline: [
      { label: 'React client', detail: 'Axios with credentials' },
      { label: 'Gin API', detail: 'Public, protected and admin route groups' },
      { label: 'Auth middleware', detail: 'JWT cookies, role guard' },
      { label: 'MongoDB', detail: 'Users, movies, genres, rankings' },
      { label: 'Gemini', detail: 'LangChainGo context-aware recommendation engine' },
    ],
    stack: [
      { group: 'Backend', items: ['Go', 'Gin', 'MongoDB', 'LangChainGo', 'golang-jwt', 'bcrypt'] },
      { group: 'Frontend', items: ['React 19', 'React Router 7', 'Vite', 'Axios'] },
      { group: 'AI & tooling', items: ['Gemini', 'LangChainGo', 'Postman'] },
    ],
    tags: ['React', 'Go', 'Gin', 'MongoDB', 'LangChainGo', 'Gemini', 'JWT', 'Vite'],
    cover: {
      kind: 'image',
      src: '/engineering/personal-stream-web-thumbnail.jpg',
      alt: 'Personal Stream dark-mode movie streaming web app interface with hero banner and poster row',
    },
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/kirat11X/movies_streaming_personal_stream', kind: 'github' },
    ],
    year: '2026',
    order: 5,
    sourceNote: 'From the public repository’s README and commit history (2026).',
  },
  {
    slug: 'video-clipper',
    discipline: 'engineering',
    category: 'ml',
    title: 'Automatic Short-Form Video Generator (Vizard-AI Replica)',
    tagline: 'Automated multimodal clipping pipeline that extracts adaptive keyframes from long videos.',
    summary:
      'An automated computer vision clipping pipeline that extracts adaptive keyframes from long videos, cutting editing time by 70% and processing 5+ hours of video per run.',
    overview:
      'Long-form-to-shorts editing is manual and slow, so architected an automated clipping pipeline that finds candidate moments recall-first from loudness, pitch, speech silence, and semantic text cues. It compares uniform versus scene-change-based frame sampling and uses adaptive key-frame extraction with temporal non-maximum suppression before rendering vertical 9:16 clips with burned-in captions and loudness normalisation.',
    problem:
      'Finding the few strongest moments in an hour-long video, and reframing them for vertical platforms, is slow to do by hand.',
    approach: [
      'Downloaded videos with yt-dlp, extracted audio with FFmpeg and transcribed it with faster-whisper at word level.',
      'Scored audio (volume, pitch, silence, excitement), text (novelty, questions, punchlines) and visuals (face presence, motion, scene dynamics).',
      'Compared uniform vs. scene-change-based frame sampling and selected adaptive key-frame extraction to improve clip relevance.',
      'Selected clips recall-first, then applied duration caps, merge limits and temporal non-maximum suppression to remove overlaps.',
      'Rendered 9:16 clips with a blurred background, foreground crop, loudness normalisation and burned-in captions from Whisper timestamps, with GPU encoding through NVENC.',
    ],
    pipeline: [
      { label: 'Ingest', detail: 'yt-dlp download, FFmpeg audio' },
      { label: 'Transcribe', detail: 'faster-whisper, word timestamps' },
      { label: 'Signals', detail: 'Audio · text · visual scores' },
      { label: 'Select', detail: 'Scoring, structural guards, temporal NMS' },
      { label: 'Render', detail: '9:16 framing, captions, loudness, NVENC' },
    ],
    stack: [
      { group: 'Speech & audio', items: ['faster-whisper', 'librosa'] },
      { group: 'Text & vision', items: ['sentence-transformers', 'scikit-learn', 'OpenCV', 'MediaPipe'] },
      { group: 'Video', items: ['FFmpeg', 'yt-dlp', 'Python'] },
    ],
    tags: ['Python', 'faster-whisper', 'librosa', 'OpenCV', 'MediaPipe', 'sentence-transformers', 'FFmpeg', 'yt-dlp'],
    cover: {
      kind: 'image',
      src: '/engineering/video-clipper-thumbnail.jpg',
      alt: 'Automatic short-form video generator workspace showing 16:9 to 9:16 crop and waveform timeline',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/video--clipper-vizard-AI-replica-automatic-short-form-clip-generator-',
        kind: 'github',
      },
    ],
    results: [
      'Architected an automated clipping pipeline, cutting manual editing time by 70%.',
      'Compared uniform vs. scene-change-based frame sampling and selected adaptive key-frame extraction, improving clip relevance by 22%.',
      'Validated the pipeline at scale by processing 5+ hours of video per run using reproducible, CV-based frame extraction.',
    ],
    status: 'prototype',
    year: '2025',
    order: 4,
    sourceNote:
      'From the public repository’s README, file listing and commit history (December 2025).',
  },
  {
    slug: 'dsa-in-cpp',
    discipline: 'engineering',
    category: 'dsa',
    title: 'Data Structures & Algorithms in C++',
    tagline: 'Core data structures implemented from scratch, plus contest practice.',
    summary:
      'C++ practice covering singly, doubly and circular linked lists, stacks, queues, binary trees, BSTs, heaps, hashing and graphs, with competitive programming verified on Codolio.',
    overview:
      'Hands-on data structures and algorithmic problem solving in C++ covering linked lists, trees, graphs, heaps, dynamic programming, and competitive programming. Verified through active competitive problem solving on Codolio (@kiratt), alongside custom from-scratch implementations of fundamental structures (circular and doubly linked lists, linked stacks, circular queues, binary search trees, heaps, and contest templates with fast I/O).',
    stack: [
      { group: 'Language', items: ['C++17', 'STL'] },
      { group: 'Tooling', items: ['g++'] },
    ],
    tags: ['C++17', 'STL', 'g++', 'DSA', 'Competitive Programming'],
    cover: {
      kind: 'image',
      src: '/engineering/dsa-cpp-thumbnail.svg',
      alt: 'Data Structures & Algorithms in C++ visual showing binary search tree, Dijkstra shortest path, and DP matrix',
    },
    links: [
      {
        label: 'Codolio Profile',
        href: 'https://codolio.com/profile/kiratt',
        kind: 'other',
      },
    ],
    order: 13,
    sourceNote:
      'Verified via public competitive programming profile on Codolio (codolio.com/profile/kiratt) and local C++ practice repositories.',
  },
  {
    slug: 'skillforge-ai-onboarding',
    discipline: 'engineering',
    category: 'software',
    title: 'SkillForge AI — Adaptive Onboarding Engine',
    tagline: 'Converts resumes and job descriptions into personalized roadmaps via weighted gap analysis.',
    summary:
      'An automated onboarding engine combining keyword and SentenceTransformer skill extraction with a weighted gap-analysis engine, sequenced into personalized learning roadmaps using NetworkX dependency graphs.',
    overview:
      'Resume-to-role matching is manual and subjective, so built SkillForge AI — an automated pipeline (parsing, skill extraction, gap analysis, path generation) that auto-generates personalized learning roadmaps. It combines keyword and SentenceTransformer skill extraction with a weighted gap-analysis system to prioritize critical deficiencies, then sequences results through a dependency-aware learning engine (NetworkX). Delivered explainable JSON outputs via FastAPI + React, replacing ad-hoc advice with reproducible recommendations.',
    problem:
      'Bridging candidate skills with job descriptions requires objective gap scoring and prerequisite-aware sequencing rather than generic learning advice.',
    approach: [
      'Extracted candidate skills and requirements using a hybrid of keyword matching and SentenceTransformers semantic embeddings.',
      'Built a weighted gap-analysis system to identify, score and prioritize critical skill deficiencies against target roles.',
      'Sequenced learning prerequisites and goals through a dependency-aware NetworkX directed acyclic graph engine.',
      'Delivered explainable structured JSON reasoning served via a FastAPI REST backend to an interactive React frontend.',
    ],
    pipeline: [
      { label: 'Resume & JD input', detail: 'PDF parsing and text normalisation' },
      { label: 'Hybrid extraction', detail: 'Keyword + SentenceTransformers embeddings' },
      { label: 'Weighted gap analysis', detail: 'Deficiency scoring and prioritisation' },
      { label: 'Graph sequencer', detail: 'NetworkX dependency-aware roadmap generation' },
      { label: 'Delivery', detail: 'FastAPI endpoints + React interactive UI' },
    ],
    stack: [
      { group: 'AI & NLP', items: ['SentenceTransformers', 'NetworkX', 'LLMs', 'NLP', 'PDF Parsing'] },
      { group: 'Backend & Frontend', items: ['FastAPI', 'React', 'Python', 'TypeScript'] },
    ],
    tags: ['FastAPI', 'React', 'NLP', 'LLMs', 'NetworkX', 'SentenceTransformers', 'Python', 'PDF Parsing'],
    cover: {
      kind: 'image',
      src: '/engineering/skillforge-thumbnail.png',
      alt: 'SkillForge AI skill gap overview and analysis dashboard',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/skillforge-onboarding.png',
        alt: 'SkillForge AI onboarding input screen',
        caption: 'Resume and target role onboarding screen.',
      },
      {
        kind: 'image',
        src: '/engineering/skillforge-thumbnail.png',
        alt: 'SkillForge AI gap analysis overview',
        caption: 'Weighted skill gap overview and deficiency prioritization.',
      },
      {
        kind: 'image',
        src: '/engineering/skillforge-dag.png',
        alt: 'SkillForge AI NetworkX DAG roadmap optimizer',
        caption: 'Dependency-aware NetworkX DAG learning roadmap optimizer.',
      },
      {
        kind: 'image',
        src: '/engineering/skillforge-growth.png',
        alt: 'SkillForge AI growth and interview prep view',
        caption: 'Role growth plan and preparation tracker.',
      },
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/SkillForge-AI---AI-Adaptive-ONboarding-Engine',
        kind: 'github',
      },
      {
        label: 'Demo Video (Overview)',
        href: 'https://github.com/kirat11X/SkillForge-AI---AI-Adaptive-ONboarding-Engine/raw/main/demo/skillforgeAI.mp4',
        kind: 'video',
      },
      {
        label: 'Tech Stack Deep Dive Video',
        href: 'https://github.com/kirat11X/SkillForge-AI---AI-Adaptive-ONboarding-Engine/raw/main/demo/reel_06_tech_stack_deep_dive.mp4',
        kind: 'video',
      },
      {
        label: 'Download Android APK (v1.0.0)',
        href: 'https://github.com/kirat11X/SkillForge-AI---AI-Adaptive-ONboarding-Engine/releases/download/v1.0.0/SkillForge-AI-UI-debug.apk',
        kind: 'other',
      },
      {
        label: 'Release Scripts (v1.0.0)',
        href: 'https://github.com/kirat11X/SkillForge-AI---AI-Adaptive-ONboarding-Engine/releases/tag/v1.0.0',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    featured: true,
    order: 3,
    sourceNote: 'From the SkillForge AI technical architecture, demo archive, and v1.0.0 GitHub Release (December 2026).',
  },
  {
    slug: 'intelligent-data-extraction-pecathon',
    discipline: 'engineering',
    category: 'cv',
    title: 'Intelligent Data Extraction from Business Reports',
    tagline: 'Zero-VLM document layout analysis, YOLO, OCR and RAG for business reports — 1st at PECathon 2025.',
    summary:
      'Built under a strict no-VLM hackathon rule prohibiting vision-language models for image analysis, this pipeline combines layout segmentation, YOLO, OCR and RAG for business PDF Q&A — 90%+ table detection and 1st among 50+ teams.',
    overview:
      'Manually reviewing unstructured business PDFs for tables, charts and context is slow — and PECathon 2025 enforced a strict rule prohibiting the use of any Vision-Language Model (VLM) for image or photo analysis. Without relying on a VLM, we engineered a document-intelligence system combining classical layout analysis, OpenCV preprocessing, YOLO object detection, OCR and a Retrieval-Augmented Generation (RAG) pipeline for contextual report summarization and question answering. Achieved 90%+ table and chart detection accuracy, winning 1st place among 50+ teams.',
    problem:
      'Dense multi-column business reports and financial tables resist standard text parsers — and hackathon rules explicitly barred using any Vision-Language Model (VLM) to analyze document images — requiring deterministic layout recognition, OCR, and grounded contextual Q&A without VLM shortcuts.',
    approach: [
      'Engineered the full image/layout pipeline without any Vision-Language Model (VLM), satisfying the strict hackathon constraint that prohibited model-based VLM image analysis.',
      'Segmented complex multi-column PDF layouts and detected embedded tables and charts using YOLO and OpenCV preprocessing.',
      'Applied optical character recognition (OCR) with confidence filtering to extract cell and text geometries.',
      'Indexed extracted content into a vector store with LangChain and FAISS, enabling grounded question answering and summarization.',
      'Shipped an automated document-analysis pipeline that won 1st place among 50+ competing teams at PECathon 2025.',
    ],
    pipeline: [
      { label: 'PDF ingest', detail: 'Unstructured business reports and financial statements' },
      { label: 'Layout segmentation', detail: 'YOLO table and chart bounding-box detection' },
      { label: 'OCR extraction', detail: 'Cell segmentation and textual geometry parsing' },
      { label: 'RAG index', detail: 'FAISS vector store + LangChain retrieval' },
      { label: 'Report Q&A', detail: 'Contextual summarisation and query interface' },
    ],
    stack: [
      { group: 'Vision & Document AI', items: ['Computer Vision', 'Document AI', 'YOLO', 'OCR', 'OpenCV'] },
      { group: 'RAG & Retrieval', items: ['LangChain', 'FAISS', 'Python', 'RAG'] },
    ],
    tags: ['Computer Vision', 'Document AI', 'YOLO', 'OCR', 'RAG', 'LangChain', 'FAISS', 'Python'],
    cover: {
      kind: 'image',
      src: '/engineering/pecathon-extraction-thumbnail.jpg',
      alt: 'Intelligent data extraction pipeline linking PDF financial tables with OCR bounding boxes to structured JSON',
    },
    results: [
      'Secured 1st place among 50+ competing teams at PECathon 2025 (PECFEST inter-college hackathon).',
      'Achieved 90%+ table and chart detection accuracy through layout segmentation and preprocessing.',
      'Shipped an end-to-end automated document-analysis system supporting structured report Q&A.',
    ],
    status: 'competition',
    year: '2025',
    featured: true,
    order: 2,
    sourceNote: 'From the PECathon 2025 1st place winning project submission and repository (November 2025).',
  },
  {
    slug: 'profitlens-amex-challenge',
    discipline: 'engineering',
    category: 'ml',
    title: 'ProfitLens — Amex Campus Challenge 2026',
    tagline: 'Grounded RAG assistant and scoring pipeline for 500K-row dataset — 1st at PEC, 7th overall.',
    summary:
      'A customer profitability copilot & scoring pipeline for a 500K-row dataset. Features a lightweight Vercel prototype, a full local LLM via Ollama & Docker with RAG and live tool calling, and a frozen formula engine (1st at PEC, 7th overall).',
    overview:
      'Needed to explore the 500K-row scored Amex Premier dataset without risking hallucinations, so built ProfitLens: a profitability chatbot combining function-calling tools (live pandas reads) with a RAG layer over the feature dictionary. Deployed as a lightweight serverless prototype on Vercel (built as a lightweight serverless prototype since heavy LLMs cannot run on free cloud servers), with the full local LLM containerized via Docker and Ollama. Designed the scoring pipeline around a single frozen weights dictionary, so changing one coefficient regenerates predictions and the human-readable formula together — iterated to a 93.44% public-leaderboard score in Round 1 (1st at PEC, overall 7th). Kept every answer accurate and cited rather than invented, streamlining iteration across the team’s submission waves.',
    problem:
      'LLMs easily hallucinate numbers when analyzing massive tables; cloud hosts restrict local model weights, while automated finance assistants require grounded tool execution, formula explainability, and verifiable cost-benefit breakdowns.',
    approach: [
      'Built a dual-deployment architecture: a lightweight serverless Vercel prototype for instant exploration and a containerized Docker setup running local LLMs via Ollama.',
      'Grounded the model through function-calling tools that execute live pandas read operations and P&L waterfalls against the 500K-row dataset.',
      'Engineered a local RAG layer over the official feature dictionary (125 core chunks) to explain profitability terms and formulas without hallucinations.',
      'Designed the scoring pipeline around a single frozen weights dictionary, regenerating predictions and human-readable formulas together.',
      'Maintained strict audit citations and visual breakdowns for all revenue and cost terms across iterative team submission cycles.',
    ],
    pipeline: [
      { label: 'Dataset', detail: '500K-row Amex Premier feature matrix' },
      { label: 'Feature RAG', detail: 'Vector index over feature dictionary (125 chunks)' },
      { label: 'Tool calling', detail: 'Function-calling with live pandas P&L queries' },
      { label: 'Scoring engine', detail: 'Frozen weights dictionary generating formulas' },
      { label: 'Dual deployment', detail: 'Vercel prototype & Dockerized local LLM (Ollama)' },
    ],
    stack: [
      { group: 'AI & Retrieval', items: ['Ollama', 'Local LLM', 'RAG', 'FAISS', 'Embeddings'] },
      { group: 'Analytics & Pipeline', items: ['Pandas', 'NumPy', 'Python'] },
      { group: 'Deployment & Web', items: ['Docker', 'Vercel', 'Streamlit'] },
    ],
    tags: ['Ollama', 'Local LLM', 'RAG', 'Docker', 'Vercel', 'Pandas', 'Python', 'Streamlit'],
    cover: {
      kind: 'image',
      src: '/engineering/profitlens-thumbnail.png',
      alt: 'ProfitLens Cardmember Profitability Intelligence — Amex Campus Challenge 2026 Overall Campus Winner',
      width: 1024,
      height: 576,
      caption: 'ProfitLens: Cardmember Profitability Intelligence — Amex Campus Challenge 2026 Overall Campus Winner.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/profitlens-thumbnail.png',
        alt: 'ProfitLens Cardmember Profitability Intelligence — Amex Campus Challenge 2026 Overall Campus Winner',
        width: 1024,
        height: 576,
        caption: 'ProfitLens presentation cover: Amex Campus Challenge 2026 Overall Campus Winner.',
      },
      {
        kind: 'image',
        src: '/engineering/profitlens-pnl-breakdown.png',
        alt: 'ProfitLens chatbot interface showing customer P&L waterfall breakdown and dataset metrics',
        width: 1024,
        height: 511,
        caption: 'ProfitLens P&L waterfall breakdown for Customer 1 and 500K dataset summary metrics.',
      },
      {
        kind: 'image',
        src: '/engineering/profitlens-formula-explanation.png',
        alt: 'ProfitLens term-by-term formula explanation table detailing revenue and cost factors',
        width: 1024,
        height: 511,
        caption: 'ProfitLens formula breakdown detailing formulas, signs, and business meanings term-by-term.',
      },
    ],
    results: [
      'Ranked 1st at Punjab Engineering College and 7th overall in Round 1 of the Amex Campus Challenge 2026.',
      'Iterated to a 93.44% public-leaderboard score in Round 1.',
      'Engineered a live Vercel web demo alongside a fully reproducible Docker setup for local LLM inference.',
      'Eliminated numerical hallucinations through deterministic pandas tool calling and cited dictionary retrieval.',
    ],
    links: [
      {
        label: 'Live Demo (Vercel)',
        href: 'https://profitlens-amexcampuschallenge2026.vercel.app',
        kind: 'demo',
      },
      {
        label: 'Run Local LLM (Docker & GitHub)',
        href: 'https://github.com/kirat11X/Amex-Campus-Challenge',
        kind: 'github',
      },
    ],
    status: 'competition',
    year: '2026',
    order: 6,
    sourceNote: 'From the Amex Campus Challenge 2026 project repository, competition submission, and live Vercel deployment.',
  },
  {
    slug: 'kinetic-fitness-tracker',
    discipline: 'engineering',
    category: 'software',
    title: 'Kinetic — Physical & Mental Fitness Tracker',
    tagline: 'Real-time hardware pedometer and wellness tracker on Android via Capacitor & React 19.',
    summary:
      'A cross-platform Android health app combining real-time hardware pedometer step tracking via ACTIVITY_RECOGNITION and Capacitor Motion with web sensor fallbacks, offline streak storage and workout analytics.',
    overview:
      'Built as part of an experiment testing whether production-ready Android applications can be built using modern React instead of traditional Java/Kotlin. Kinetic tackles real-time hardware sensor fusion on mobile: it integrates Android’s ACTIVITY_RECOGNITION permission and Capacitor Motion to interface directly with device pedometer hardware, while offering a web devicemotion fallback for browsers. Features workout logging, hydration tracking, mental wellness check-ins, and local streak persistence with zero cloud dependencies. Includes a pre-compiled Android APK ready to download and test.',
    problem:
      'Cross-platform hybrid apps frequently struggle with background hardware sensor access and high-frequency pedometer interrupts without draining battery or dropping frames.',
    approach: [
      'Interfaced Android ACTIVITY_RECOGNITION and step counter hardware via Capacitor Motion plugins.',
      'Implemented a mathematical sensor fusion and debounce filter to eliminate false steps caused by device vibration.',
      'Built a devicemotion fallback engine ensuring full functionality when loaded in mobile web browsers.',
      'Structured local-first persistence for workout metrics, hydration logs, and daily step history with zero network latency.',
      'Packaged and verified a standalone signed APK compiled with Android Gradle and Capacitor.',
    ],
    pipeline: [
      { label: 'Hardware Sensor', detail: 'Android Step Counter & ACTIVITY_RECOGNITION' },
      { label: 'Capacitor Bridge', detail: 'Motion plugin with native event listeners' },
      { label: 'Web Fallback', detail: 'Browser devicemotion acceleration listener' },
      { label: 'Analytics Engine', detail: 'Step goal calculation and calories burned estimation' },
      { label: 'Local Store', detail: 'Encrypted offline daily streak and habit storage' },
    ],
    stack: [
      { group: 'Mobile & Hybrid', items: ['Capacitor', 'Android SDK', 'Motion API', 'Vite'] },
      { group: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS', 'Lucide React'] },
      { group: 'Packaging', items: ['Android Studio', 'Gradle', 'APK'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'Sensors', 'TypeScript', 'Vite', 'Mobile', 'Pedometer'],
    cover: {
      kind: 'image',
      src: '/engineering/kinetic-thumbnail.png',
      alt: 'Kinetic physical and mental fitness tracker Android app interface showing real-time step counter and wellness dashboard',
      width: 1024,
      height: 576,
      caption: 'Kinetic: Real-time hardware pedometer sensor fusion and wellness dashboard on Android.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/kinetic-thumbnail.png',
        alt: 'Kinetic physical and mental fitness tracker showcase on Android with motion sensors and health metrics',
        width: 1024,
        height: 576,
        caption: 'Kinetic: Hardware sensor fusion pedometer, activity rings, and offline biometric tracking.',
      },
    ],
    results: [
      'Achieved real-time hardware step counting directly from phone accelerometers with sub-second responsiveness.',
      'Verified zero-crash performance across continuous mobile step sessions on physical Android devices.',
      'Provided a standalone pre-compiled APK directly in the repository for immediate installation and testing.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/mental-and-fitness',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/kinetic-fitness-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 14,
    sourceNote: 'From the open-source GitHub repository kirat11X/mental-and-fitness and compiled Android APK release.',
  },
  {
    slug: 'vault-expense-manager',
    discipline: 'engineering',
    category: 'software',
    title: 'Vault — Offline-First Expense Manager',
    tagline: '100% private, zero-cloud personal finance tracker with encrypted offline storage & SVG charts.',
    summary:
      'A zero-cloud Android personal finance tracker built with React and Capacitor, featuring localized encrypted storage, budget limit guardians, interactive SVG spending charts, and instant in-memory CSV export.',
    overview:
      'Tested offline-first financial data architectures on Android: Vault ensures total financial privacy by never contacting cloud servers or telemetry backends. It stores all transactions in localized encrypted storage, enforces dynamic category budget limit guardians with visual alerts, renders responsive interactive SVG breakdown charts, and generates in-memory CSV spreadsheets for instant export. Includes a pre-compiled Android APK ready to download and test directly on device.',
    problem:
      'Modern finance apps rely heavily on invasive cloud synchronisation, subscription paywalls, and telemetry, putting sensitive personal spending logs at risk of data leakage.',
    approach: [
      'Constructed a 100% offline-first state engine with local encrypted persistence.',
      'Designed budget guardian logic that monitors category thresholds and triggers warning states before overspending occurs.',
      'Created custom reactive SVG charts for category breakdowns, monthly trends, and spending velocity without heavy charting dependencies.',
      'Implemented an in-memory CSV generation pipeline that serializes transaction ledgers into downloadable spreadsheets on device.',
      'Wrapped the responsive web shell with Capacitor into a standalone Android APK.',
    ],
    pipeline: [
      { label: 'Transaction Input', detail: 'Category, amount, timestamp, and notes' },
      { label: 'Budget Guardian', detail: 'Threshold calculation and overspending guards' },
      { label: 'Storage Layer', detail: 'Encrypted local device persistence' },
      { label: 'Visualization', detail: 'Custom responsive SVG charts and breakdown graphs' },
      { label: 'Export Pipeline', detail: 'In-memory CSV generation via Android DownloadManager' },
    ],
    stack: [
      { group: 'Mobile & Hybrid', items: ['Capacitor', 'Android SDK', 'Vite'] },
      { group: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS', 'SVG'] },
      { group: 'Packaging', items: ['Gradle', 'APK', 'Android Studio'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'Offline-First', 'Finance', 'TypeScript', 'Vite', 'SVG'],
    cover: {
      kind: 'image',
      src: '/engineering/vault-thumbnail.png',
      alt: 'Vault offline-first personal finance tracker Android app displaying encrypted expense ledger and SVG spending charts',
      width: 1024,
      height: 576,
      caption: 'Vault: 100% private, zero-cloud personal finance tracker with interactive SVG visualizers.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/vault-thumbnail.png',
        alt: 'Vault offline personal finance tracker showcase with encrypted ledger, spending velocity, and in-memory CSV export',
        width: 1024,
        height: 576,
        caption: 'Vault: Local encrypted storage, budget limit guardian, and interactive SVG breakdown charts.',
      },
    ],
    results: [
      'Zero-cloud design guarantees 100% data privacy with zero external network requests.',
      'Instant transaction saves and interactive SVG chart re-renders under 16ms (60 FPS).',
      'Standalone APK provided in root repository for friction-free Android installation.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/expense-tracker',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/vault-expense-tracker-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 15,
    sourceNote: 'From the open-source GitHub repository kirat11X/expense-tracker and compiled Android APK release.',
  },
  {
    slug: 'lumina-ai-chatbot',
    discipline: 'engineering',
    category: 'software',
    title: 'Lumina AI — Android & Web Chatbot',
    tagline: 'Gemini-powered conversational assistant with zero-crash offline fallback engine.',
    summary:
      'An Android AI chatbot powered by Google Gemini with client-side orchestration baked into the APK, featuring an automatic zero-crash offline fallback engine that maintains conversational continuity when disconnected.',
    overview:
      'Explored embedding state-of-the-art LLM capabilities directly into an Android hybrid APK without an intermediary backend server. Lumina AI wraps Google Gemini API orchestration directly within React and Capacitor, featuring prompt templating, markdown code rendering, and conversational context tracking. To counter flaky mobile network conditions, it integrates an automatic zero-crash offline fallback heuristic engine that seamlessly responds and queues messages when mobile connectivity drops. Includes a pre-compiled Android APK ready for testing.',
    problem:
      'Mobile AI apps break catastrophically upon connectivity dropouts; network failures throw unhandled exceptions and discard active conversational contexts.',
    approach: [
      'Integrated Google Gemini REST API client directly into the hybrid Android APK with secure key management.',
      'Engineered an automatic offline fallback engine that detects network drops and provides local conversational continuity.',
      'Implemented streaming markdown token parsing with syntax-highlighted code blocks for mobile displays.',
      'Persisted chat history locally with optimistic updates and retry mechanisms upon reconnection.',
      'Packaged the complete client into an installable Android APK with minimal binary footprint.',
    ],
    pipeline: [
      { label: 'User Query', detail: 'Optimistic UI update with message history context' },
      { label: 'Network Monitor', detail: 'Real-time online/offline connection state detection' },
      { label: 'Gemini Client', detail: 'Direct REST API call with system prompt injection' },
      { label: 'Offline Fallback', detail: 'Zero-crash fallback response generator when disconnected' },
      { label: 'Stream Renderer', detail: 'Markdown formatting and code block syntax viewer' },
    ],
    stack: [
      { group: 'AI & APIs', items: ['Google Gemini API', 'LLM Prompting', 'Markdown Parser'] },
      { group: 'Mobile & Hybrid', items: ['Capacitor', 'Android SDK', 'Vite'] },
      { group: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'Gemini', 'LLM', 'AI Chatbot', 'TypeScript', 'Vite'],
    cover: {
      kind: 'image',
      src: '/engineering/lumina-thumbnail.png',
      alt: 'Lumina AI conversational assistant Android app interface featuring Google Gemini token streaming and offline fallback',
      width: 1024,
      height: 576,
      caption: 'Lumina AI: Google Gemini-powered Android conversational agent with resilient offline fallback engine.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/lumina-thumbnail.png',
        alt: 'Lumina AI conversational chatbot showcase running on Android with Gemini AI integration and offline synthesis',
        width: 1024,
        height: 576,
        caption: 'Lumina AI: Google Gemini token streaming client, Liquid Sanctuary UI, and zero-crash offline fallback.',
      },
    ],
    results: [
      'Zero-crash resilience verified during simulated airplane mode and network handover transitions.',
      'Fast roundtrip response rendering with markdown formatting optimized for Android touchscreens.',
      'Pre-compiled APK available in the repository root for immediate direct installation.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/AI-Chatbot-Android',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/lumina-ai-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 16,
    sourceNote: 'From the open-source GitHub repository kirat11X/AI-Chatbot-Android and compiled Android APK release.',
  },
  {
    slug: 'pulse-store-ecommerce',
    discipline: 'engineering',
    category: 'software',
    title: 'Pulse Store — Modern E-Commerce Storefront',
    tagline: 'Lightweight, responsive shopping app with variant pickers, cart math, and checkout animations.',
    summary:
      'A lightweight, responsive e-commerce mobile application built with React 19 and Capacitor. Features dynamic category filtering, interactive size/color variant pickers, real-time cart calculations, and smooth checkout animations.',
    overview:
      'Designed to test UI responsiveness and high-frequency state updates in hybrid mobile apps. Pulse Store delivers a modern digital storefront experience: product catalog browsing, instant category filtering, interactive multi-attribute variant pickers (sizes, colors, stock availability), reactive cart state calculations with tax/shipping formulas, and fluid page transition animations. Packaged as a high-performance native Android application with a pre-compiled APK.',
    problem:
      'Mobile e-commerce experiences on webviews often feel sluggish, suffering from unresponsive button taps, stuttering list scrolling, and delayed cart calculation updates.',
    approach: [
      'Optimized React 19 component trees and memoized state selectors to eliminate re-render bottlenecks.',
      'Built interactive multi-attribute variant pickers that dynamically validate sku combinations and availability.',
      'Designed reactive cart state management with real-time subtotal, discount, tax, and shipping calculations.',
      'Implemented hardware-accelerated CSS animations for drawer modals, toasts, and checkout transitions.',
      'Compiled the app into an installable Android APK with native touch feedback.',
    ],
    pipeline: [
      { label: 'Catalog Engine', detail: 'Dynamic product feeds and category filtering' },
      { label: 'Variant Selector', detail: 'Size, color, and inventory state matrix' },
      { label: 'Cart Store', detail: 'Reactive cart operations, quantity updates, and math' },
      { label: 'Checkout Flow', detail: 'Multi-step checkout validation and animated confirmation' },
      { label: 'Android Build', detail: 'Capacitor native wrapper and APK generation' },
    ],
    stack: [
      { group: 'Mobile & Hybrid', items: ['Capacitor', 'Android SDK', 'Vite'] },
      { group: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS', 'State Management'] },
      { group: 'Packaging', items: ['Gradle', 'APK', 'Android Studio'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'E-Commerce', 'TypeScript', 'Vite', 'Mobile UI'],
    cover: {
      kind: 'image',
      src: '/engineering/pulse-thumbnail.png',
      alt: 'Pulse Store retail e-commerce Android application interface with interactive product catalog and cart drawer',
      width: 1024,
      height: 576,
      caption: 'Pulse Store: Lightweight React 19 retail storefront with dynamic variant pickers and instant cart math.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/pulse-thumbnail.png',
        alt: 'Pulse Store modern mobile e-commerce storefront showcase with live catalog filtering, variant pickers, and checkout',
        width: 1024,
        height: 576,
        caption: 'Pulse Store: React 19 single-page shopping app with instant SKU selection and animated checkout flow.',
      },
    ],
    results: [
      'Fluid 60 FPS scrolling and instantaneous variant selection feedback on mobile hardware.',
      'Sub-50ms cart recalculations across complex item and discount combinations.',
      'Ready-to-install Android APK available in the repository root.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/E-commerce',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/pulse-store-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 17,
    sourceNote: 'From the open-source GitHub repository kirat11X/E-commerce and compiled Android APK release.',
  },
  {
    slug: 'vector-audio-player',
    discipline: 'engineering',
    category: 'software',
    title: 'Vector — Broad Filesystem Audio Player',
    tagline: 'Conquered Android scoped storage to crawl device music folders and play local audio.',
    summary:
      'An offline Android music player built with React and Capacitor that navigates modern scoped storage via DocumentsContract and Storage Access Framework to recursively crawl local folders and stream device audio.',
    overview:
      'Tackled one of the toughest challenges in modern Android cross-platform development: accessing arbitrary local files under Android 11+ scoped storage restrictions. Vector leverages Android DocumentsContract and Storage Access Framework (MANAGE_EXTERNAL_STORAGE / SAF) to recursively scan device storage directories for MP3, WAV, and FLAC audio files. It feeds discovered tracks into an HTML5/Web Audio playback pipeline with playlist queuing, seek scrubbing, background playback, and cover art extraction. Includes a pre-compiled Android APK ready to download and run.',
    problem:
      'Android scoped storage (API 30+) strictly blocks traditional filesystem path traversal (/sdcard), making local media players impossible to build with standard web APIs without native SAF bridge orchestration.',
    approach: [
      'Orchestrated Android Storage Access Framework and DocumentsContract to obtain broad tree permissions.',
      'Engineered a recursive directory crawler that scans device folders for audio file formats.',
      'Bridged native content URIs to web-viewable audio streams via Capacitor local server protocols.',
      'Built a full-featured music player interface with seekable progress, playlist management, and track shuffling.',
      'Packaged the solution into a standalone Android APK with media control permissions.',
    ],
    pipeline: [
      { label: 'SAF Permission', detail: 'DocumentsContract tree URI authorization' },
      { label: 'Filesystem Crawler', detail: 'Recursive directory traversal for audio MIME types' },
      { label: 'URI Bridge', detail: 'Capacitor native-to-web streaming conversion' },
      { label: 'Audio Engine', detail: 'HTML5 Audio / Web Audio API playback controller' },
      { label: 'Player UI', detail: 'Playlist manager, scrubber, and playback controls' },
    ],
    stack: [
      { group: 'Android & Native', items: ['Storage Access Framework', 'DocumentsContract', 'Capacitor', 'Android SDK'] },
      { group: 'Audio & Web', items: ['HTML5 Audio', 'Web Audio API', 'React 19', 'TypeScript'] },
      { group: 'Tooling & Build', items: ['Vite', 'Gradle', 'APK'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'Scoped Storage', 'Storage Access Framework', 'Audio Player', 'TypeScript'],
    cover: {
      kind: 'image',
      src: '/engineering/vector-thumbnail.png',
      alt: 'Vector broad filesystem audio player Android app showing now-playing vinyl stage and local directory crawler',
      width: 1024,
      height: 576,
      caption: 'Vector: Conquered Android Scoped Storage using Storage Access Framework to index and play local music.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/vector-thumbnail.png',
        alt: 'Vector audio player showcase on Android with Storage Access Framework crawler, mini-player overlay, and now-playing stage',
        width: 1024,
        height: 576,
        caption: 'Vector: SAF directory crawler, MP3/FLAC playback pipeline, docked mini-player, and Vector Noir design.',
      },
    ],
    results: [
      'Successfully bypassed scoped storage limitations to discover and index thousands of local audio tracks.',
      'Low-latency audio playback and seeking from internal storage and SD card directories.',
      'Includes a pre-compiled APK directly in the repository for phone testing.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/Music_player',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/vector-music-player-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 18,
    sourceNote: 'From the open-source GitHub repository kirat11X/Music_player and compiled Android APK release.',
  },
  {
    slug: 'personal-stream-cinema',
    discipline: 'engineering',
    category: 'software',
    title: 'Personal Stream — Hybrid Movie Streaming & Device Cinema',
    tagline: 'Offline local device cinema and cloud trailer streaming with AI-curated reviews.',
    summary:
      'A hybrid Android media application that doubles as a local video player and cloud streaming catalog. Browse device storage to play offline .mp4/.mkv movies or stream cloud trailers with AI-curated reviews.',
    overview:
      'Bridged offline personal media libraries with cloud video streaming into a unified Android APK. Personal Stream allows users to browse local phone storage to play offline movies (.mp4, .mkv, .webm) in a custom video player modal, while seamlessly connecting to cloud streaming catalogs for trailers, trending titles, and AI-curated movie reviews. Built with React 19, Vite, and Capacitor, demonstrating that hybrid web technology can deliver responsive video playback alongside rich online catalogs. Includes a pre-compiled Android APK ready for immediate device testing.',
    problem:
      'Users must typically switch between local video player tools (VLC) and online streaming platforms; building a hybrid player requires bridging native local video filesystem access with cloud media streaming.',
    approach: [
      'Implemented local Android filesystem browsing to detect and launch offline video files (.mp4, .mkv).',
      'Constructed a custom video player modal with full-screen playback, aspect ratio scaling, and gesture scrub.',
      'Integrated online streaming APIs and Gemini-curated review summaries for cloud movie exploration.',
      'Managed hybrid state between offline local file bookmarks and cloud watchlist queues.',
      'Compiled and signed an Android APK using Capacitor and Android Gradle toolchains.',
    ],
    pipeline: [
      { label: 'Local Scanner', detail: 'Device folder traversal for offline .mp4 and .mkv files' },
      { label: 'Video Player', detail: 'HTML5 Video modal with native playback controls' },
      { label: 'Cloud Catalog', detail: 'Online trailer feeds and trending movie metadata' },
      { label: 'AI Reviews', detail: 'Gemini-generated context summaries and ratings' },
      { label: 'APK Distribution', detail: 'Pre-compiled Android binary bundled in repository' },
    ],
    stack: [
      { group: 'Mobile & Hybrid', items: ['Capacitor', 'Android SDK', 'Vite'] },
      { group: 'Frontend & Video', items: ['React 19', 'HTML5 Video', 'TypeScript', 'Tailwind CSS'] },
      { group: 'Packaging', items: ['Gradle', 'APK', 'Android Studio'] },
    ],
    tags: ['React 19', 'Capacitor', 'Android', 'Video Streaming', 'Local Player', 'TypeScript', 'Vite'],
    cover: {
      kind: 'image',
      src: '/engineering/personal-stream-thumbnail.png',
      alt: 'Personal Stream cinema showcase: Cinematic ruby theme with a desktop browser cinema player window overlapped by a mobile playback screen',
      width: 1024,
      height: 576,
      caption: 'Personal Stream: Cinematic ruby theme with a desktop browser cinema player window overlapped by a mobile playback screen.',
    },
    gallery: [
      {
        kind: 'image',
        src: '/engineering/personal-stream-thumbnail.png',
        alt: 'Personal Stream cinema showcase: Cinematic ruby theme with a desktop browser cinema player window overlapped by a mobile playback screen',
        width: 1024,
        height: 576,
        caption: 'Personal Stream: Cinematic ruby theme with a desktop browser cinema player window overlapped by a mobile playback screen.',
      },
    ],
    results: [
      'Smooth playback of high-definition offline local videos alongside fast cloud trailer streaming.',
      'Unified offline file playback and online browsing in a single lightweight Android application.',
      'Directly installable pre-compiled APK provided in the repository root.',
    ],
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/Movie_streaming',
        kind: 'github',
      },
      {
        label: 'Download APK',
        href: '/apks/personal-stream-cinema-debug.apk',
        kind: 'other',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 19,
    sourceNote: 'From the open-source GitHub repository kirat11X/Movie_streaming and compiled Android APK release.',
  },
  {
    slug: 'rag-psychology-mentor',
    discipline: 'engineering',
    category: 'ml',
    title: 'RAG-Based Psychology Mentor AI',
    tagline: 'Evidence-grounded psychology mentor chatbot with ChromaDB retrieval, empathy prompts and crisis guardrails.',
    summary:
      'A local-first RAG assistant using LangChain, ChromaDB and Ollama (Mistral) to deliver supportive, source-grounded guidance from curated psychology literature with relevance filtering, ethical boundaries and crisis keyword redirection.',
    overview:
      'Explores how LLMs can be applied safely in psychology-adjacent education without crossing clinical boundaries. Instead of acting as a therapist, the system operates as a supportive college-style mentor: it retrieves chunks from curated psychology PDFs and CSVs stored in ChromaDB, filters out low-relevance context to curb hallucinations, intercepts crisis keywords for safe redirection, and runs completely offline via Mistral on Ollama across both a CLI chatbot and a Streamlit web app. Not a medical or diagnostic tool.',
    problem:
      'Unconstrained LLMs frequently hallucinate advice, simulate clinical diagnosis, or encourage unhealthy dependence when users ask sensitive psychology-related questions.',
    approach: [
      'Chunked curated psychology PDFs and CSV literature (with optional Tesseract and pdf2image OCR) into searchable passages.',
      'Embedded passages with HuggingFace Sentence Transformers (or Ollama embedding fallback) into a local ChromaDB vector store.',
      'Added a context relevance filter before generation so weak matches are rejected instead of hallucinated into advice.',
      'Layered empathy-aware mentor prompting, explicit non-diagnostic ethical boundaries, short-term memory limits, and crisis keyword interception.',
      'Served the pipeline locally with Mistral via Ollama across both a CLI interface and a Streamlit web application.',
    ],
    pipeline: [
      { label: 'Corpus ingest', detail: 'Psychology PDFs / CSVs + optional Tesseract OCR' },
      { label: 'Chunk & embed', detail: 'Sentence Transformers / Ollama embeddings' },
      { label: 'ChromaDB retrieval', detail: 'Local vector store + relevance filtering' },
      { label: 'Safety guardrails', detail: 'Crisis keyword interception + mentor boundaries' },
      { label: 'Local LLM', detail: 'Mistral via Ollama · CLI & Streamlit UI' },
    ],
    stack: [
      { group: 'RAG & LLM', items: ['LangChain', 'ChromaDB', 'Ollama', 'Mistral', 'Sentence Transformers'] },
      { group: 'Interface & OCR', items: ['Python', 'Streamlit', 'Tesseract', 'pdf2image'] },
    ],
    tags: ['Python', 'RAG', 'ChromaDB', 'LangChain', 'Ollama', 'Mistral', 'Streamlit', 'Guardrails'],
    cover: {
      kind: 'image',
      src: '/engineering/rag-psychology-thumbnail.svg',
      alt: 'RAG-Based Psychology Mentor AI architecture diagram showing document chunking, ChromaDB relevance filtering, ethical safety guardrails and local Mistral chat UI',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/RAG-Based-Psychology-Mentor-AI',
        kind: 'github',
      },
    ],
    status: 'prototype',
    year: '2025',
    order: 21,
    sourceNote:
      'From the public repository kirat11X/RAG-Based-Psychology-Mentor-AI README (December 2025). Educational prototype only; not a therapist or diagnostic tool.',
  },
  {
    slug: 'biopulse-iot-stress',
    discipline: 'engineering',
    category: 'software',
    title: 'BioPulse — IoT Biometric Stress & Lie-Detector Prototype',
    tagline: 'ESP32 GSR, heart-rate and DHT11 telemetry node streaming live stress indicators to a Node.js and React dashboard.',
    summary:
      'An educational IoT biometric stress and polygraph-style sensor prototype using an ESP32 node (GSR, analog HR/HRV, DHT11), WiFi WebSockets, SQLite/CSV logging, a React/Capacitor dashboard and a FastAPI ML scaffold.',
    overview:
      'Built as an IoT mini-project for capturing physiological and environmental signals in classroom and lab settings — combining the classic GSR and pulse sensors used in DIY lie-detector rigs into a structured telemetry stack. An ESP32 DevKit samples skin conductance (GSR), analog heart-rate waveforms (BPM, IBI, simplified HRV) and ambient DHT11 temperature/humidity, streaming JSON over WiFi WebSockets to a Node.js/Express backend backed by SQLite and CSV exports. A React/Capacitor dashboard visualizes live readings, session history and analysis alongside a FastAPI ML scaffold (CNN-LSTM and Random Forest tracks). Not a medical device or validated polygraph.',
    problem:
      'Physiological arousal and classroom stress are hard to observe consistently without structured time-series logs pairing biometric waveforms with ambient environmental context.',
    approach: [
      'Wrote PlatformIO C++ firmware on an ESP32 DevKit to sample GSR (GPIO 35 ADC), analog heart rate (GPIO 33 ADC) and DHT11 temperature/humidity (GPIO 26).',
      'Added on-device peak detection to derive BPM, inter-beat interval (IBI) and simplified HRV metrics before streaming JSON over WiFi WebSockets.',
      'Built a Node.js/Express backend with WebSocket broadcasting, SQLite session persistence, validity checks and CSV export.',
      'Developed a React/Capacitor dashboard featuring live monitoring, session history, analysis views and LED-style indicator states.',
      'Scaffolded a Python FastAPI ML service supporting rolling-window CNN-LSTM and Random Forest classification experiments.',
    ],
    pipeline: [
      { label: 'Sensors', detail: 'GSR (GPIO 35) · Analog HR (GPIO 33) · DHT11 (GPIO 26)' },
      { label: 'ESP32 node', detail: 'PlatformIO sampling, BPM/IBI/HRV & WiFi WebSocket' },
      { label: 'Node.js backend', detail: 'Express, SQLite sessions.db & CSV export' },
      { label: 'ML scaffold', detail: 'FastAPI rolling-window CNN-LSTM & Random Forest' },
      { label: 'Dashboard', detail: 'React/Capacitor live monitor, history & analysis' },
    ],
    stack: [
      { group: 'Hardware & Firmware', items: ['ESP32 DevKit', 'PlatformIO', 'C++', 'GSR Sensor', 'DHT11'] },
      { group: 'Backend & Data', items: ['Node.js', 'Express', 'WebSockets', 'SQLite', 'CSV'] },
      { group: 'App & ML', items: ['React', 'Capacitor', 'FastAPI', 'CNN-LSTM', 'Random Forest'] },
    ],
    tags: ['IoT', 'ESP32', 'GSR', 'HRV', 'Lie Detector', 'WebSockets', 'Node.js', 'React', 'FastAPI', 'SQLite'],
    cover: {
      kind: 'image',
      src: '/engineering/biopulse-iot-thumbnail.svg',
      alt: 'BioPulse IoT telemetry diagram showing ESP32 DevKit wired to GSR, heart-rate and DHT11 sensors streaming live ECG and electrodermal waveforms',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/iot-project',
        kind: 'github',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 22,
    sourceNote:
      'From the public repository kirat11X/iot-project README (May 2026). Educational IoT sensing prototype; not a medical device or validated lie detector.',
  },
  {
    slug: 'interactive-3d-portfolio',
    discipline: 'engineering',
    category: 'software',
    title: 'Interactive 3D & Creative Portfolio',
    tagline: 'Open night-time 3D neon city district in Three.js paired with a fast, recruiter-ready classic editorial view.',
    summary:
      'A dual-mode portfolio built with React 19, Three.js r186, React Three Fiber, Vite 8 and TypeScript: explore a lazy-loaded 3D city with playable arcade machines and driveable vehicles, or switch seamlessly to a classic 2D editorial view.',
    overview:
      'Built this portfolio itself as an engineering experiment combining an interactive 3D metropolis with a crisp, recruiter-first 2D reading experience. Visitors can drive vehicles around districts, kick physics balls in the arena, play embedded arcade games (Pac-Maze, Blocks, CatGPT) and enter landmark portals linked straight to engineering and creative case studies — or switch instantaneously into a classic editorial layout with dark/light theming, paper-fold scroll choreography, a 3D glass card stack and multi-track résumés.',
    problem:
      'WebGL portfolios often hurt load speed, mobile usability and scannability for recruiters, while static grids rarely demonstrate systems and graphics engineering craft.',
    approach: [
      'Lazy-loaded the Three.js r186 and React Three Fiber runtime behind a themed loader so the initial shell stays lightweight and fast.',
      'Designed an adaptive performance profiler that tunes DPR, bloom multisampling, texture anisotropy and shadows across hardware tiers.',
      'Built a dual-mode design system in Tailwind CSS v4 with dark/light themes, cyan engineering accents and violet creative accents.',
      'Engineered an interactive 3D tilted glass card stack, kinetic split-direction text reveals and broadsheet paper-fold choreography on editorial pages.',
      'Verified content honesty, layout invariants, accessibility and 3D world mechanics with Vitest unit suites and Playwright E2E checks.',
    ],
    pipeline: [
      { label: 'App shell', detail: 'React 19 + React Router 7 + Vite 8 (~83 kB gz shell)' },
      { label: 'Theme & data', detail: 'Tailwind CSS v4 tokens + validated TS content registries' },
      { label: '3D city world', detail: 'Lazy Three.js r186 + R3F districts, vehicles & portals' },
      { label: 'Arcade & motion', detail: 'Playable mini-games, 3D stack, GSAP fold & scramble' },
      { label: 'Edge deploy', detail: 'Vercel static hosting with SPA rewrites & Playwright QA' },
    ],
    stack: [
      { group: 'Frontend & Motion', items: ['React 19', 'TypeScript', 'Tailwind CSS 4', 'GSAP', 'React Router 7'] },
      { group: '3D Graphics', items: ['Three.js r186', 'React Three Fiber', 'Postprocessing', 'Zustand'] },
      { group: 'Build & QA', items: ['Vite 8', 'Vitest', 'Playwright', 'Vercel'] },
    ],
    tags: ['React 19', 'Three.js', 'React Three Fiber', 'TypeScript', 'Tailwind CSS', 'Vite', 'GSAP', 'Vercel'],
    cover: {
      kind: 'image',
      src: '/engineering/portfolio-3d-screenshot.jpg',
      alt: 'Live screenshot of the interactive 3D neon district portfolio showing the central plaza, glowing buildings, race arena, quick-travel bar and minimap',
      width: 1024,
      height: 576,
    },
    links: [
      {
        label: 'Live Site',
        href: 'https://kritanshportfolio.vercel.app/',
        kind: 'demo',
      },
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/portfolio',
        kind: 'github',
      },
    ],
    status: 'shipped',
    year: '2026',
    order: 23,
    sourceNote:
      'From this repository (kirat11X/portfolio) README, package configuration and live Vercel deployment (2026).',
  },
  {
    slug: 'movies-review-database',
    discipline: 'engineering',
    category: 'software',
    title: 'Movies Review Database',
    tagline: 'Full-stack movie catalogue powered by TMDB with an Express and MongoDB API for user reviews.',
    summary:
      'A full-stack movie review web app pairing a static HTML/CSS/JavaScript catalogue powered by TMDB with a Node.js/Express REST API and MongoDB persistence for browsing titles, viewing poster pages, and posting or deleting reviews.',
    overview:
      'Separates movie discovery from user-generated review storage across two deployed Render services. The static HTML/CSS/JavaScript frontend queries TMDB to browse and search films and opens dedicated detail pages with larger posters, while the Node.js and Express backend exposes CRUD endpoints backed by MongoDB so users can fetch, post, update and delete reviews per movie.',
    problem:
      'Static movie-catalogue frontends lack persistent user reviews; coupling discovery APIs with a lightweight custom REST backend keeps review data under direct application control.',
    approach: [
      'Built a static HTML, CSS and vanilla JavaScript frontend integrating the TMDB API for catalogue browsing, search and movie detail pages.',
      'Configured environment-based runtime settings (`config.local.js`) so TMDB keys and backend origins stay decoupled from static markup.',
      'Implemented a Node.js/Express REST backend with create, read, update and delete endpoints for per-movie reviews.',
      'Persisted review documents in MongoDB and wired live create/delete flows from the detail page UI.',
      'Deployed both frontend and backend services independently on Render.',
    ],
    pipeline: [
      { label: 'Frontend', detail: 'HTML/CSS/JS catalogue + TMDB movie search' },
      { label: 'Detail page', detail: 'Poster layout & review submission form' },
      { label: 'Express API', detail: 'CRUD REST routes for movie reviews' },
      { label: 'MongoDB', detail: 'Persistent per-movie user review documents' },
      { label: 'Render deploy', detail: 'Separate frontend & backend web services' },
    ],
    stack: [
      { group: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'TMDB API'] },
      { group: 'Backend & DB', items: ['Node.js', 'Express', 'MongoDB'] },
      { group: 'Deployment', items: ['Render'] },
    ],
    tags: ['JavaScript', 'Node.js', 'Express', 'MongoDB', 'TMDB', 'REST API', 'Render'],
    cover: {
      kind: 'image',
      src: '/engineering/movie-review-db-thumbnail.svg',
      alt: 'Movies Review Database architecture diagram showing TMDB poster catalogue grid paired with Express CRUD endpoints and MongoDB document schema',
    },
    links: [
      {
        label: 'Live Frontend',
        href: 'https://movies-review-database-project-fv93.onrender.com/',
        kind: 'demo',
      },
      {
        label: 'Backend API',
        href: 'https://movies-review-database-project.onrender.com/',
        kind: 'other',
      },
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/Movies_review_database-project',
        kind: 'github',
      },
    ],
    status: 'shipped',
    year: '2026',
    order: 24,
    sourceNote:
      'From the public repository kirat11X/Movies_review_database-project README and Render deployments (April 2026).',
  },
  {
    slug: 'cctv-intelligence-search',
    discipline: 'engineering',
    category: 'cv',
    title: 'CCTV Intelligence — Semantic Video Search',
    tagline: 'Natural-language search over CCTV footage using adaptive motion sampling, YOLO, CLIP embeddings and FAISS.',
    summary:
      'A lightweight local proof-of-concept for searching surveillance and video footage by text query: captures frames via adaptive motion sampling, detects objects with YOLO, encodes 512-dim CLIP vectors into FAISS, and serves a Flask search UI.',
    overview:
      'Turns raw CCTV files, RTSP streams or webcam feeds into a semantically searchable local index. Instead of scrubbing hours of footage manually, capture.py saves frames using adaptive motion-based sampling, detect_embed.py runs YOLO object detection and encodes full frames plus object crops into 512-dimensional CLIP embeddings, faiss_store.py indexes them with IndexFlatIP cosine similarity, and app.py exposes a Flask UI for natural-language queries such as "person holding bag" or "car parked".',
    problem:
      'Reviewing recorded surveillance video linearly is slow and error-prone, while running heavy cloud VLM indexing over continuous CCTV streams is costly and raises privacy concerns.',
    approach: [
      'Built capture.py to ingest local video files, RTSP streams or webcams with adaptive motion-based frame sampling and headless CLI execution.',
      'Ran YOLO object detection in detect_embed.py and computed 512-dimensional CLIP embeddings for both full frames and detected object crops.',
      'Indexed normalized vectors and frame metadata in a FAISS IndexFlatIP cosine-similarity store (`vector.index` + `metadata.json`).',
      'Exposed a local Flask web interface (app.py) supporting free-text natural-language queries with ranked frame and crop retrieval.',
    ],
    pipeline: [
      { label: 'Video ingest', detail: 'capture.py · file / RTSP / webcam + motion sampling' },
      { label: 'Detect & embed', detail: 'YOLO object crops + 512-dim CLIP embeddings' },
      { label: 'Vector index', detail: 'FAISS IndexFlatIP + metadata.json' },
      { label: 'Search UI', detail: 'Flask web app for natural-language retrieval' },
    ],
    stack: [
      { group: 'Vision & Retrieval', items: ['PyTorch', 'Ultralytics YOLO', 'CLIP (Transformers)', 'FAISS', 'OpenCV'] },
      { group: 'Backend & Tooling', items: ['Python', 'Flask', 'Pillow'] },
    ],
    tags: ['Python', 'YOLO', 'CLIP', 'FAISS', 'OpenCV', 'Flask', 'RTSP', 'Semantic Search'],
    cover: {
      kind: 'image',
      src: '/engineering/cctv-intelligence-thumbnail.svg',
      alt: 'CCTV Intelligence semantic video search interface showing multi-camera YOLO detection boxes feeding a natural-language CLIP and FAISS query panel',
    },
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/kirat11X/cctv-intelligence',
        kind: 'github',
      },
    ],
    status: 'prototype',
    year: '2026',
    order: 25,
    sourceNote:
      'From the public repository kirat11X/cctv-intelligence README (January 2026). Local CPU/GPU proof of concept; no benchmark metrics recorded.',
  },
];
