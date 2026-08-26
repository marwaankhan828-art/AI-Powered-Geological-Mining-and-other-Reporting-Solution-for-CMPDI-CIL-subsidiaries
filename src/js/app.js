/**
 * MINEINTEL — master application script.
 * Drives the cinematic scroll canvas, HUD telemetry, and populates every
 * section that index.html marks as "populated dynamically by app.js".
 */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/* -------------------------------------------------------------------------- */
/* Mobile navigation                                                          */
/* -------------------------------------------------------------------------- */
function initMobileMenu() {
  const btn = $('#mobile-menu-btn');
  const menu = $('#mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  $$('a', menu).forEach((link) => {
    link.addEventListener('click', () => menu.classList.add('hidden'));
  });
}

/* -------------------------------------------------------------------------- */
/* Navbar background on scroll                                                */
/* -------------------------------------------------------------------------- */
function initNavShrink() {
  const navbar = $('#main-navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('glass-panel', 'shadow-lg');
    } else {
      navbar.classList.remove('glass-panel', 'shadow-lg');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* -------------------------------------------------------------------------- */
/* Live telemetry clock (IST + UTC)                                           */
/* -------------------------------------------------------------------------- */
function initTelemetryClock() {
  const clockEl = $('#telemetry-clock');
  if (!clockEl) return;

  const fmt = (date, timeZone) =>
    date.toLocaleTimeString('en-GB', { timeZone, hour12: false });

  const tick = () => {
    const now = new Date();
    clockEl.textContent = `${fmt(now, 'Asia/Kolkata')} IST | ${fmt(now, 'UTC')} UTC`;
  };

  tick();
  setInterval(tick, 1000);
}

/* -------------------------------------------------------------------------- */
/* Scroll-scrubbed digital twin canvas + HUD frame indicator                  */
/* -------------------------------------------------------------------------- */
const TOTAL_HUD_FRAMES = 140;

function initScrollCanvas() {
  const canvas = $('#scroll-canvas');
  const hudText = $('#hud-frame-text');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const video = document.createElement('video');
  video.src = encodeURI('./Open-pit_mine_digital_twin_trans…_202608251955.mp4');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';

  let videoReady = false;
  let latestProgress = 0;
  let seeking = false;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
    canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
  };

  const drawFrame = () => {
    if (!videoReady) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;

    const canvasRatio = canvas.width / canvas.height;
    const videoRatio = vw / vh;
    let drawW = canvas.width;
    let drawH = canvas.height;

    if (videoRatio > canvasRatio) {
      drawH = canvas.height;
      drawW = drawH * videoRatio;
    } else {
      drawW = canvas.width;
      drawH = drawW / videoRatio;
    }

    const x = (canvas.width - drawW) / 2;
    const y = (canvas.height - drawH) / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, x, y, drawW, drawH);
  };

  const updateHud = (progress) => {
    if (!hudText) return;
    const frame = Math.min(TOTAL_HUD_FRAMES, Math.max(1, Math.round(progress * (TOTAL_HUD_FRAMES - 1)) + 1));
    const pct = (progress * 100).toFixed(1);
    hudText.textContent = `FRAME ${String(frame).padStart(3, '0')} / ${TOTAL_HUD_FRAMES} • ${pct}% DIGITAL TWIN SYNC`;
  };

  const seekToProgress = () => {
    if (!videoReady || seeking) return;
    const target = latestProgress * video.duration;
    if (Math.abs(video.currentTime - target) < 0.03) return;
    seeking = true;
    video.currentTime = target;
  };

  video.addEventListener('seeked', () => {
    seeking = false;
    drawFrame();
    seekToProgress();
  });

  video.addEventListener('loadedmetadata', () => {
    videoReady = true;
    resizeCanvas();
    drawFrame();
    seekToProgress();
  });

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    latestProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    updateHud(latestProgress);
    seekToProgress();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    drawFrame();
  });

  resizeCanvas();
  updateHud(0);
}

/* -------------------------------------------------------------------------- */
/* Scroll reveal animation                                                    */
/* -------------------------------------------------------------------------- */
function initRevealAnimations() {
  const targets = $$('.reveal-up');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------------------------- */
/* Chapter 01 — Problem cards                                                 */
/* -------------------------------------------------------------------------- */
const PROBLEM_CARDS = [
  {
    icon: '🪨',
    accent: '#00f0ff',
    title: 'Geological Borelogs & Core Data',
    body: 'Decades of exploratory drilling records exist as scanned PDFs with inconsistent seam nomenclature across subsidiaries.',
  },
  {
    icon: '🗺️',
    accent: '#0dd3ba',
    title: 'Mine Plans & Scanned Seam Maps',
    body: 'Statutory mine plans and lease boundary maps are locked inside raster scans, unreadable by standard text search.',
  },
  {
    icon: '📊',
    accent: '#f59e0b',
    title: 'Production & Weighbridge Ledgers',
    body: 'Daily dispatch registers and automated weighbridge feeds live in disconnected spreadsheets with no shared schema.',
  },
  {
    icon: '📑',
    accent: '#a78bfa',
    title: 'Statutory & Compliance Filings',
    body: 'DGMS safety returns, environmental clearances and Parliamentary responses are drafted manually from scratch each cycle.',
  },
];

function renderProblemCards() {
  const container = $('#problem-cards-container');
  if (!container) return;

  container.innerHTML = PROBLEM_CARDS.map(
    (card) => `
    <div class="reveal-up p-8 rounded-2xl glass-panel border border-white/10 hover:border-white/20 transition-all duration-500">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-5" style="background:${card.accent}1a;border:1px solid ${card.accent}4d;">
        ${card.icon}
      </div>
      <h3 class="font-space text-xl font-bold text-white mb-2">${card.title}</h3>
      <p class="text-sm text-slate-400 leading-relaxed">${card.body}</p>
    </div>`
  ).join('');
}

/* -------------------------------------------------------------------------- */
/* Chapter 02 — Pipeline stages                                               */
/* -------------------------------------------------------------------------- */
const PIPELINE_STAGES = [
  { step: '01', title: 'Ingestion & OCR', body: 'Multi-format documents, scans and drone TIFFs enter a unified ingestion queue with layout-aware OCR.' },
  { step: '02', title: 'Structured Extraction', body: 'Entities, tables and figures are extracted into a normalized schema with confidence scoring per field.' },
  { step: '03', title: 'Cross-Validation', body: 'Extracted figures are checked against related documents and historical baselines for statistical consistency.' },
  { step: '04', title: 'Statutory Mapping', body: 'Validated data is mapped to DGMS, MoC and Board reporting templates with clause-level traceability.' },
  { step: '05', title: 'Report Synthesis', body: 'Final reports and dashboards are generated with every figure linked back to its source page and bounding box.' },
];

function renderPipelineStages() {
  const container = $('#pipeline-stages-container');
  if (!container) return;

  container.innerHTML = PIPELINE_STAGES.map(
    (stage, i) => `
    <div class="reveal-up flex-1 min-w-[220px] p-6 rounded-2xl glass-panel border border-white/10 relative">
      <div class="text-[#00f0ff] font-mono text-xs font-bold mb-3">STAGE ${stage.step}</div>
      <h3 class="font-space text-lg font-bold text-white mb-2">${stage.title}</h3>
      <p class="text-xs text-slate-400 leading-relaxed">${stage.body}</p>
      ${i < PIPELINE_STAGES.length - 1 ? '<div class="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 text-[#00f0ff]/60 text-lg">→</div>' : ''}
    </div>`
  ).join('');
}

/* -------------------------------------------------------------------------- */
/* Chapter 03 — Evidence traceability                                         */
/* -------------------------------------------------------------------------- */
function renderEvidenceSection() {
  const container = $('#evidence-interactive-container');
  if (!container) return;

  container.innerHTML = `
    <div class="reveal-up grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-6 rounded-2xl glass-panel border border-white/10">
        <div class="text-xs font-mono text-slate-500 mb-3">SOURCE DOCUMENT — PAGE 14</div>
        <p class="text-sm text-slate-300 leading-relaxed">
          "...the seam thickness in Block C averages
          <span class="px-1.5 py-0.5 rounded bg-[#0dd3ba]/20 text-[#0dd3ba] font-mono font-bold">4.2m</span>
          across the surveyed panel, consistent with the 2019 borelog series..."
        </p>
      </div>
      <div class="p-6 rounded-2xl glass-panel-glow border border-[#0dd3ba]/30">
        <div class="text-xs font-mono text-[#0dd3ba] mb-3 font-bold">TRACEABILITY ANCHOR</div>
        <dl class="space-y-2 text-sm font-mono text-slate-300">
          <div class="flex justify-between"><dt class="text-slate-500">Document</dt><dd>Borelog_Block-C_2019.pdf</dd></div>
          <div class="flex justify-between"><dt class="text-slate-500">Page</dt><dd>14</dd></div>
          <div class="flex justify-between"><dt class="text-slate-500">Bounding Box</dt><dd>[212, 880, 640, 912]</dd></div>
          <div class="flex justify-between"><dt class="text-slate-500">Confidence</dt><dd class="text-[#0dd3ba]">99.1%</dd></div>
        </dl>
      </div>
    </div>`;
}

/* -------------------------------------------------------------------------- */
/* Chapter 04 — Conflict detection                                            */
/* -------------------------------------------------------------------------- */
function renderConflictSection() {
  const container = $('#conflict-interactive-container');
  if (!container) return;

  container.innerHTML = `
    <div class="reveal-up p-6 rounded-2xl glass-panel border border-[#f59e0b]/30">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <span class="text-xs font-mono font-bold text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/30 px-3 py-1 rounded-full">
          ⚠ VARIANCE FLAGGED — HUMAN REVIEW REQUIRED
        </span>
        <span class="text-xs font-mono text-slate-500">CASE #MI-2291</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-4 rounded-xl bg-white/5 border border-white/10">
          <div class="text-xs font-mono text-slate-500 mb-2">STATUTORY MINE PLAN</div>
          <div class="text-2xl font-space font-bold text-white">18,420 <span class="text-sm text-slate-400">tonnes/day</span></div>
        </div>
        <div class="p-4 rounded-xl bg-white/5 border border-white/10">
          <div class="text-xs font-mono text-slate-500 mb-2">AUTOMATED WEIGHBRIDGE</div>
          <div class="text-2xl font-space font-bold text-[#f59e0b]">15,980 <span class="text-sm text-slate-400">tonnes/day</span></div>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-4 leading-relaxed">
        A 13.3% variance between statutory records and telemetry has been routed to the subsidiary engineering desk for review before inclusion in any downstream report.
      </p>
    </div>`;
}

/* -------------------------------------------------------------------------- */
/* Command Center — tabs                                                      */
/* -------------------------------------------------------------------------- */
const COMMAND_CENTER_TABS = [
  {
    id: 'report-studio',
    label: 'REPORT STUDIO',
    render: () => `
      <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
        <h4 class="font-space font-bold text-white mb-2">Automated Report Studio</h4>
        <p class="text-sm text-slate-400 leading-relaxed">Assemble Parliamentary responses and Board dossiers from pre-verified, source-linked data blocks in minutes instead of days.</p>
      </div>`,
  },
  {
    id: 'topic-graph',
    label: 'TOPIC GRAPH',
    render: () => `
      <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
        <h4 class="font-space font-bold text-white mb-2">Topic Intelligence Graph</h4>
        <p class="text-sm text-slate-400 leading-relaxed">Traverse relationships between seam thickness, lithology, dragline yield and clearance thresholds as an interactive knowledge graph.</p>
      </div>`,
  },
  {
    id: 'ai-assistant',
    label: 'AI ASSISTANT',
    render: () => `
      <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
        <h4 class="font-space font-bold text-white mb-2">Verified RAG Assistant</h4>
        <p class="text-sm text-slate-400 leading-relaxed">Ask natural-language questions across multi-year archives and receive answers with inline page-level citations.</p>
      </div>`,
  },
  {
    id: 'conflict-queue',
    label: 'CONFLICT QUEUE',
    render: () => `
      <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
        <h4 class="font-space font-bold text-white mb-2">Conflict Review Queue</h4>
        <p class="text-sm text-slate-400 leading-relaxed">Every flagged variance between statutory and telemetry data waits here for engineering sign-off before it reaches a report.</p>
      </div>`,
  },
];

function renderCommandCenter() {
  const tabsContainer = $('#command-center-tabs');
  const contentContainer = $('#command-center-content');
  if (!tabsContainer || !contentContainer) return;

  tabsContainer.innerHTML = COMMAND_CENTER_TABS.map(
    (tab, i) => `<button type="button" class="cc-tab${i === 0 ? ' is-active' : ''}" data-tab-id="${tab.id}">${tab.label}</button>`
  ).join('');

  const showTab = (id) => {
    const tab = COMMAND_CENTER_TABS.find((t) => t.id === id) || COMMAND_CENTER_TABS[0];
    contentContainer.innerHTML = tab.render();
    $$('.cc-tab', tabsContainer).forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tabId === tab.id);
    });
  };

  tabsContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('.cc-tab');
    if (btn) showTab(btn.dataset.tabId);
  });

  showTab(COMMAND_CENTER_TABS[0].id);
}

/* -------------------------------------------------------------------------- */
/* Architecture diagram                                                       */
/* -------------------------------------------------------------------------- */
const ARCHITECTURE_STAGES = [
  'Multi-Format Ingestion',
  'OCR / Layout Parsing',
  'Deterministic Validation Engine',
  'Traceable Knowledge Graph',
  'Reports, API & Command Center',
];

function renderArchitectureDiagram() {
  const container = $('#architecture-diagram-container');
  if (!container) return;

  container.innerHTML = `
    <div class="reveal-up flex flex-col lg:flex-row items-stretch gap-3">
      ${ARCHITECTURE_STAGES.map(
        (stage, i) => `
        <div class="flex-1 flex items-center gap-3">
          <div class="flex-1 p-4 rounded-xl glass-panel border border-white/10 text-center">
            <span class="text-sm font-mono text-slate-200">${stage}</span>
          </div>
          ${i < ARCHITECTURE_STAGES.length - 1 ? '<span class="text-[#0dd3ba] text-lg hidden lg:inline">→</span>' : ''}
        </div>`
      ).join('')}
    </div>`;
}

/* -------------------------------------------------------------------------- */
/* Impact metrics                                                             */
/* -------------------------------------------------------------------------- */
const IMPACT_METRICS = [
  { value: '82%', label: 'Faster Report Turnaround', accent: '#00f0ff' },
  { value: '99.4%', label: 'Extraction Accuracy', accent: '#0dd3ba' },
  { value: '3,200+', label: 'Engineering Hours Saved / Year', accent: '#f59e0b' },
];

function renderImpactMetrics() {
  const container = $('#impact-metrics-container');
  if (!container) return;

  container.innerHTML = IMPACT_METRICS.map(
    (metric) => `
    <div class="reveal-up p-8 rounded-2xl glass-panel border border-white/10 text-center">
      <div class="text-4xl font-space font-black mb-2" style="color:${metric.accent}">${metric.value}</div>
      <div class="text-xs font-mono text-slate-400 tracking-wide uppercase">${metric.label}</div>
    </div>`
  ).join('');
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */
function init() {
  initMobileMenu();
  initNavShrink();
  initTelemetryClock();
  initScrollCanvas();

  renderProblemCards();
  renderPipelineStages();
  renderEvidenceSection();
  renderConflictSection();
  renderCommandCenter();
  renderArchitectureDiagram();
  renderImpactMetrics();

  initRevealAnimations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
