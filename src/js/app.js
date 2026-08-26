// MINEINTEL — application entry point.
// Wires up the interactive chrome (nav, telemetry, scroll canvas) and
// populates the sections index.html marks as "populated dynamically by app.js".

const FRAME_COUNT = 140;
const frameSrc = (n) => `./frames/frame_${String(n).padStart(4, '0')}.jpg`;

function initTelemetryClock() {
  const el = document.getElementById('telemetry-clock');
  if (!el) return;

  const fmt = (timeZone) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

  const ist = fmt('Asia/Kolkata');
  const utc = fmt('UTC');

  const tick = () => {
    const now = new Date();
    el.textContent = `${ist.format(now)} IST | ${utc.format(now)} UTC`;
  };

  tick();
  setInterval(tick, 1000);
}

function initNavbar() {
  const navbar = document.getElementById('main-navbar');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');

  if (navbar) {
    const onScroll = () => {
      const scrolled = window.scrollY > 24;
      navbar.classList.toggle('bg-[#07090e]/80', scrolled);
      navbar.classList.toggle('backdrop-blur-md', scrolled);
      navbar.classList.toggle('border-b', scrolled);
      navbar.classList.toggle('border-white/10', scrolled);
      navbar.classList.toggle('bg-transparent', !scrolled);
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => menu.classList.toggle('hidden'));
    menu.querySelectorAll('a').forEach((link) =>
      link.addEventListener('click', () => menu.classList.add('hidden'))
    );
  }
}

// Scroll-scrubbed "digital twin" frame sequence on the fullscreen canvas.
// The frame set is produced separately by extract_frames.py from the source
// videos and is not guaranteed to be present in every environment, so this
// probes for frame 1 first and quietly hides the canvas if it's missing
// rather than spamming failed network requests.
function initScrollCanvas() {
  const canvas = document.getElementById('scroll-canvas');
  const hudText = document.getElementById('hud-frame-text');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const updateHud = (frameNumber, progress) => {
    if (!hudText) return;
    hudText.textContent = `FRAME ${String(frameNumber).padStart(3, '0')} / ${FRAME_COUNT} • ${(progress * 100).toFixed(1)}% PHYSICAL MINE`;
  };

  const draw = (img) => {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  };

  const probe = new Image();
  probe.onerror = () => canvas.classList.add('hidden');
  probe.onload = () => setupSequence(probe);
  probe.src = frameSrc(1);

  function setupSequence(firstImage) {
    const images = new Array(FRAME_COUNT);
    images[0] = firstImage;
    draw(firstImage);

    if (!window.gsap || !window.ScrollTrigger) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    const state = { frame: 0 };
    window.gsap.to(state, {
      frame: FRAME_COUNT - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
      },
      onUpdate: () => {
        const index = Math.round(state.frame);
        let img = images[index];
        if (!img) {
          img = new Image();
          img.src = frameSrc(index + 1);
          img.onload = () => draw(img);
          images[index] = img;
        } else {
          draw(img);
        }
        updateHud(index + 1, index / (FRAME_COUNT - 1));
      },
    });
  }
}

const PROBLEMS = [
  {
    icon: '🗂️',
    accent: '#00f0ff',
    title: 'Fragmented Source Systems',
    body: 'Borehole cores, seam maps, and weighbridge logs live across 8 subsidiaries with no shared index, so answering one question means opening a dozen archives.',
  },
  {
    icon: '⏱️',
    accent: '#0dd3ba',
    title: 'Manual Reporting Burden',
    body: 'Parliamentary responses and Board dossiers are still assembled by hand from scanned PDFs, consuming weeks of geologist and executive time per cycle.',
  },
  {
    icon: '⚖️',
    accent: '#f59e0b',
    title: 'Statutory & Compliance Risk',
    body: 'DGMS safety audits and environmental clearances require citation-level accuracy — a single transcription error can trigger regulatory exposure.',
  },
  {
    icon: '📉',
    accent: '#a78bfa',
    title: 'Delayed Executive Visibility',
    body: 'By the time fragmented data is reconciled, production and conflict signals are already weeks stale for Ministry-level decision making.',
  },
];

function renderProblemCards() {
  const container = document.getElementById('problem-cards-container');
  if (!container) return;
  container.innerHTML = PROBLEMS.map(
    (p) => `
    <div class="p-6 rounded-2xl glass-panel border border-white/10 hover:border-white/20 transition-all duration-300">
      <div class="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-4" style="background:${p.accent}1a;border:1px solid ${p.accent}4d;">
        ${p.icon}
      </div>
      <h3 class="font-space text-lg font-bold text-white mb-2">${p.title}</h3>
      <p class="text-sm text-slate-400 leading-relaxed">${p.body}</p>
    </div>`
  ).join('');
}

const PIPELINE_STAGES = [
  { step: '01', label: 'Ingest', detail: 'Multi-format intake: PDFs, scans, spreadsheets, drone orthophotos.' },
  { step: '02', label: 'Extract & OCR', detail: 'Layout-aware OCR and table extraction with page/bbox anchoring.' },
  { step: '03', label: 'Validate', detail: 'Deterministic rule checks against statutory templates and units.' },
  { step: '04', label: 'Cross-Reference', detail: 'Reconcile figures across subsidiaries and reporting periods.' },
  { step: '05', label: 'Synthesize', detail: 'Publish traceable reports, graphs, and executive summaries.' },
];

function renderPipelineStages() {
  const container = document.getElementById('pipeline-stages-container');
  if (!container) return;
  container.innerHTML = PIPELINE_STAGES.map(
    (s, i) => `
    <div class="flex-1 min-w-[220px] p-5 rounded-2xl glass-panel border border-white/10 relative">
      <div class="text-xs font-mono text-[#00f0ff] font-bold mb-3">STAGE ${s.step}</div>
      <h4 class="font-space text-white font-bold text-base mb-2">${s.label}</h4>
      <p class="text-xs text-slate-400 leading-relaxed">${s.detail}</p>
      ${i < PIPELINE_STAGES.length - 1 ? '<div class="hidden lg:block absolute top-1/2 -right-4 text-[#00f0ff]/50 text-lg">→</div>' : ''}
    </div>`
  ).join('');
}

function renderEvidenceInteractive() {
  const container = document.getElementById('evidence-interactive-container');
  if (!container) return;
  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="p-6 rounded-2xl glass-panel border border-white/10">
        <div class="text-xs font-mono text-slate-500 mb-3">SOURCE DOCUMENT — BORELOG_JHR_2024_017.pdf, p.12</div>
        <div class="rounded-lg border border-dashed border-[#0dd3ba]/40 bg-white/5 p-4 text-sm text-slate-300 leading-relaxed">
          "...seam thickness recorded at
          <span class="px-1 rounded bg-[#0dd3ba]/20 text-[#0dd3ba] font-mono font-bold">4.82m</span>
          across borehole JHR-017, consistent with the southern block extension plan..."
        </div>
      </div>
      <div class="p-6 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between">
        <div>
          <div class="text-xs font-mono text-slate-500 mb-3">RESOLVED INSIGHT</div>
          <div class="text-2xl font-space font-black text-white mb-1">4.82m</div>
          <div class="text-sm text-slate-400">Average seam thickness — Jharia Block South</div>
        </div>
        <div class="mt-4 flex items-center gap-2 text-xs font-mono text-[#0dd3ba]">
          <span>📎</span>
          <span>Cited: BORELOG_JHR_2024_017.pdf • Page 12 • Bounding Box #4</span>
        </div>
      </div>
    </div>`;
}

function renderConflictInteractive() {
  const container = document.getElementById('conflict-interactive-container');
  if (!container) return;
  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="p-6 rounded-2xl glass-panel border border-white/10">
        <div class="text-xs font-mono text-slate-500 mb-2">STATUTORY MINE PLAN</div>
        <div class="text-2xl font-space font-black text-white">18,420 <span class="text-sm text-slate-500">MT</span></div>
        <div class="text-xs text-slate-500 mt-1">FY24 dispatch estimate</div>
      </div>
      <div class="p-6 rounded-2xl glass-panel border border-[#f59e0b]/40 relative">
        <div class="text-xs font-mono text-[#f59e0b] mb-2">⚠ VARIANCE DETECTED</div>
        <div class="text-2xl font-space font-black text-[#f59e0b]">−6.1%</div>
        <div class="text-xs text-slate-400 mt-1">Routed to engineering review queue</div>
      </div>
      <div class="p-6 rounded-2xl glass-panel border border-white/10">
        <div class="text-xs font-mono text-slate-500 mb-2">AUTOMATED WEIGHBRIDGE</div>
        <div class="text-2xl font-space font-black text-white">17,300 <span class="text-sm text-slate-500">MT</span></div>
        <div class="text-xs text-slate-500 mt-1">FY24 recorded dispatch</div>
      </div>
    </div>`;
}

function renderReportGeneratorPanel() {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <p class="text-sm text-slate-400 leading-relaxed mb-4">Select a template and MINEINTEL assembles pre-verified tables, citations, and annexures from validated subsidiary data.</p>
        <div class="space-y-2">
          <div class="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 flex items-center justify-between">
            <span>Parliamentary Response — Coal Dispatch Q1</span><span class="text-[#00f0ff] text-xs font-mono">READY</span>
          </div>
          <div class="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 flex items-center justify-between">
            <span>DGMS Safety Audit — Jharia Block</span><span class="text-[#0dd3ba] text-xs font-mono">READY</span>
          </div>
          <div class="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 flex items-center justify-between">
            <span>Board Production Dossier — FY24</span><span class="text-slate-500 text-xs font-mono">DRAFTING</span>
          </div>
        </div>
      </div>
      <div class="p-5 rounded-2xl bg-white/5 border border-white/10 font-mono text-xs text-slate-400 leading-relaxed">
        <div class="text-[#00f0ff] mb-2">// GENERATED SECTION PREVIEW</div>
        <div>1. Executive Summary ...................... verified</div>
        <div>2. Production & Dispatch Tables ........... verified</div>
        <div>3. Statutory Clearance Annex .............. verified</div>
        <div>4. Source Citation Index .................. 214 refs</div>
      </div>
    </div>`;
}

function renderTopicGraphPanel() {
  const nodes = ['Seam Thickness', 'Lithology', 'Dragline Yield', 'Clearance Threshold', 'Rainfall Index'];
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <p class="text-sm text-slate-400 leading-relaxed">Topics are linked by co-occurrence and statistical correlation across every ingested subsidiary document, surfacing relationships an analyst would otherwise need weeks to find manually.</p>
      <div class="flex flex-wrap gap-3">
        ${nodes
          .map(
            (n, i) => `<span class="px-3 py-1.5 rounded-full text-xs font-mono border" style="border-color:${['#00f0ff', '#0dd3ba', '#f59e0b', '#a78bfa', '#34d399'][i % 5]}66;color:${['#00f0ff', '#0dd3ba', '#f59e0b', '#a78bfa', '#34d399'][i % 5]};">${n}</span>`
          )
          .join('')}
      </div>
    </div>`;
}

function renderAiQueryPanel() {
  return `
    <div class="space-y-3 max-w-2xl">
      <div class="flex justify-end">
        <div class="px-4 py-2 rounded-xl bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-sm text-slate-100">What was the average seam thickness reported for Jharia in FY24?</div>
      </div>
      <div class="flex justify-start">
        <div class="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300">
          4.82m, averaged across 6 boreholes.
          <span class="block mt-1 text-[10px] font-mono text-[#0dd3ba]">Source: BORELOG_JHR_2024_017.pdf, p.12</span>
        </div>
      </div>
    </div>`;
}

function renderConflictTriagePanel() {
  return `
    <p class="text-sm text-slate-400 leading-relaxed mb-4">Divergences between statutory filings and automated telemetry are queued here for human-in-the-loop resolution before they reach a published report.</p>
    <div id="cc-conflict-mount"></div>`;
}

function initCommandCenter() {
  const tabsEl = document.getElementById('command-center-tabs');
  const contentEl = document.getElementById('command-center-content');
  if (!tabsEl || !contentEl) return;

  const tabs = [
    { id: 'reports', label: 'Report Generator', render: renderReportGeneratorPanel },
    { id: 'graph', label: 'Topic Graph', render: renderTopicGraphPanel },
    { id: 'query', label: 'AI Query (RAG)', render: renderAiQueryPanel },
    { id: 'conflict', label: 'Conflict Triage', render: renderConflictTriagePanel },
  ];

  tabsEl.innerHTML = tabs
    .map((tab, i) => `<button type="button" class="cc-tab${i === 0 ? ' is-active' : ''}" data-tab="${tab.id}">${tab.label}</button>`)
    .join('');

  const setActive = (id) => {
    tabsEl.querySelectorAll('.cc-tab').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.tab === id));
    const tab = tabs.find((t) => t.id === id);
    if (!tab) return;
    contentEl.classList.remove('fade-up');
    contentEl.innerHTML = tab.render();
    if (tab.id === 'conflict') {
      const mount = document.getElementById('cc-conflict-mount');
      if (mount) {
        mount.innerHTML = document.getElementById('conflict-interactive-container')?.innerHTML || '';
      }
    }
    requestAnimationFrame(() => contentEl.classList.add('fade-up'));
  };

  tabsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.cc-tab');
    if (btn) setActive(btn.dataset.tab);
  });

  setActive(tabs[0].id);
}

const ARCHITECTURE_STEPS = [
  'Ingestion Layer',
  'OCR & Layout Parsing',
  'Constrained LLM Extraction',
  'Deterministic Validation Engine',
  'Structured Data Store',
  'Command Center API & UI',
];

function renderArchitectureDiagram() {
  const container = document.getElementById('architecture-diagram-container');
  if (!container) return;
  container.innerHTML = `
    <div class="flex flex-col lg:flex-row items-stretch gap-3">
      ${ARCHITECTURE_STEPS.map(
        (step, i) => `
        <div class="flex-1 flex items-center gap-3">
          <div class="flex-1 p-4 rounded-xl glass-panel border border-white/10 text-center">
            <div class="text-xs font-mono text-slate-500 mb-1">${String(i + 1).padStart(2, '0')}</div>
            <div class="text-sm font-space font-bold text-white">${step}</div>
          </div>
          ${i < ARCHITECTURE_STEPS.length - 1 ? '<div class="hidden lg:block text-[#0dd3ba]/60 text-lg">→</div>' : ''}
        </div>`
      ).join('')}
    </div>`;
}

const IMPACT_METRICS = [
  { value: '78%', label: 'Reporting Time Reduced', detail: 'Median cycle time for statutory report assembly.' },
  { value: '99.4%', label: 'Extraction Accuracy', detail: 'Validated against manually audited source documents.' },
  { value: '8 / 8', label: 'Subsidiaries Digitized', detail: 'Coverage across all CIL operating subsidiaries.' },
];

function renderImpactMetrics() {
  const container = document.getElementById('impact-metrics-container');
  if (!container) return;
  container.innerHTML = IMPACT_METRICS.map(
    (m) => `
    <div class="p-8 rounded-2xl glass-panel border border-white/10 text-center">
      <div class="text-4xl font-space font-black text-cyan-glow mb-2">${m.value}</div>
      <div class="text-sm font-bold text-white mb-1">${m.label}</div>
      <div class="text-xs text-slate-500">${m.detail}</div>
    </div>`
  ).join('');
}

function init() {
  initTelemetryClock();
  initNavbar();
  initScrollCanvas();
  renderProblemCards();
  renderPipelineStages();
  renderEvidenceInteractive();
  renderConflictInteractive();
  initCommandCenter();
  renderArchitectureDiagram();
  renderImpactMetrics();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
