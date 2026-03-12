/**
 * Persona Trail — shared bar injected on every page via document.write().
 * Single source of truth for stages, pages, overlays, and tour steps.
 *
 * Usage: place right after <body> —
 *   <script src="../shared/trail.js"></script>
 */

/* ── Stage config (single source of truth) ── */
var _trailStages = [
  { num: 1, label: 'Intake',               page: 'home.html',      overlay: null },
  { num: 2, label: 'Retaining',            page: 'workflows.html', overlay: 'e-sign' },
  { num: 3, label: 'Document Collection',  page: 'workflows.html', overlay: 'doc-upload' },
  { num: 4, label: 'Form Filling',         page: 'workflows.html', overlay: 'glade-native' },
  { num: 5, label: 'Bankruptcy Schedules', page: 'workflows.html', overlay: 'bankruptcy' },
  { num: 6, label: 'Filing',              page: 'workflows.html', overlay: null }
];

/* ── Tour steps per page (detailed sub-steps) ── */
var _trailTourSteps = {

  /* ────────────────────────────────────────
     HOME.HTML — Intake (Stage 1)
     Full initiate-case modal walkthrough
     ──────────────────────────────────────── */
  'home.html': [
    { stageNum: 1, stageLabel: 'Intake',
      elementId: 'initiate-case-btn',
      tooltip: 'Start here — click the Initiate Case button to open the case creation modal.' },

    { stageNum: 1, stageLabel: 'Intake · Select Workflow',
      elementId: 'ic-modal',
      tooltip: 'Choose a workflow template. The product dropdown shows all available workflow types.',
      overlayFn: function () { if (typeof openInitiateCaseModal === 'function') openInitiateCaseModal(); if (typeof icGoStep === 'function') icGoStep(1); } },

    { stageNum: 1, stageLabel: 'Intake · Select Customer',
      elementId: 'ic-modal',
      tooltip: 'Search and select the customer for this case.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(2); } },

    { stageNum: 1, stageLabel: 'Intake · Add Context',
      elementId: 'ic-modal',
      tooltip: 'Add case context — fields change based on workflow type (immigration vs. bankruptcy).',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(3); } },

    { stageNum: 1, stageLabel: 'Intake · Review Invoice',
      elementId: 'ic-modal',
      tooltip: 'Review the invoice for this case. Select a template and confirm fees.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(4); } },

    { stageNum: 1, stageLabel: 'Intake · Payment Method',
      elementId: 'ic-modal',
      tooltip: 'Set up the payment method and create a payment plan if needed.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(5); } },

    { stageNum: 1, stageLabel: 'Intake · Select Attorney',
      elementId: 'ic-modal',
      tooltip: 'Choose the attorney who will handle this case.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(6); } },

    { stageNum: 1, stageLabel: 'Intake · Assign Owners',
      elementId: 'ic-modal',
      tooltip: 'Assign team members — document specialists, paralegals, and attorneys.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(7); } },

    { stageNum: 1, stageLabel: 'Intake · Review',
      elementId: 'ic-modal',
      tooltip: 'Final review — confirm all details and click "Initiate the case" to submit.',
      overlayFn: function () { if (typeof icGoStep === 'function') icGoStep(8); } }
  ],

  /* ────────────────────────────────────────
     WORKFLOWS.HTML — Stages 2–6
     ──────────────────────────────────────── */
  'workflows.html': [
    { stageNum: 2, stageLabel: 'Retaining',
      elementId: 'task-overlay',
      tooltip: 'Send retainer agreements for e-signature.',
      overlayFn: function () { if (typeof openTaskOverlay === 'function') openTaskOverlay('e-sign'); } },

    { stageNum: 3, stageLabel: 'Document Collection',
      elementId: 'task-overlay',
      tooltip: 'Collect and upload required documents from the client.',
      overlayFn: function () { if (typeof openTaskOverlay === 'function') openTaskOverlay('doc-upload'); } },

    { stageNum: 4, stageLabel: 'Form Filling',
      elementId: 'task-overlay',
      tooltip: 'Auto-fill official forms using the Glade AI engine.',
      overlayFn: function () { if (typeof openTaskOverlay === 'function') openTaskOverlay('glade-native'); } },

    { stageNum: 5, stageLabel: 'Bankruptcy Schedules',
      elementId: 'task-overlay',
      tooltip: 'Generate and review bankruptcy schedule documents.',
      overlayFn: function () { if (typeof openTaskOverlay === 'function') openTaskOverlay('bankruptcy'); } },

    { stageNum: 6, stageLabel: 'Filing',
      elementId: null,
      tooltip: 'Submit the completed filing to the court.' }
  ]
};


(function () {
  var STAGES = _trailStages;

  /* ── Detect current page ── */
  var path = window.location.pathname;
  var currentPage = path.substring(path.lastIndexOf('/') + 1) || 'index.html';

  /* ── Default active stage per page ── */
  var DEFAULT_STAGE = { 'home.html': 1, 'workflows.html': 3 };
  var defaultStage = DEFAULT_STAGE[currentPage] || 0;

  /* ── Read URL params ── */
  var params = new URLSearchParams(window.location.search);
  var urlStage = parseInt(params.get('stage'), 10);
  if (urlStage >= 1 && urlStage <= 6) defaultStage = urlStage;

  /* ══════════════════════════════════════════
     BUILD HTML — trail bar + tour row + spacer
     ══════════════════════════════════════════ */

  var html = '';

  /* ── 1. Trail bar (always visible) ── */
  html += '<div class="trail-bar">';

  /* Flow selector dropdown (replaces static label) */
  html += '<div class="trail-flow-selector">';
  html +=   '<div class="trail-flow-trigger" id="_trail-flow-trigger">';
  html +=     '<span id="_trail-flow-label">PETITION PREP</span>';
  html +=     '<span class="trail-flow-arrow">▼</span>';
  html +=   '</div>';
  html +=   '<div class="trail-flow-menu" id="_trail-flow-menu">';
  html +=     '<div class="trail-flow-option disabled" data-flow="onboarding">Onboarding</div>';
  html +=     '<div class="trail-flow-option active" data-flow="petition-prep">Petition Prep</div>';
  html +=     '<div class="trail-flow-option disabled" data-flow="client-portal">Client Portal</div>';
  html +=   '</div>';
  html += '</div>';

  STAGES.forEach(function (s, i) {
    if (i > 0) html += '<div class="trail-connector"></div>';
    var isSamePage = (s.page === currentPage);
    var cls = 'trail-node';
    if (!isSamePage) cls += ' trail-link';
    if (s.num === defaultStage) cls += ' trail-active';
    html += '<div class="' + cls + '"';
    if (isSamePage) {
      html += ' data-stage="' + s.num + '"';
    } else {
      var href = s.page + '?stage=' + s.num;
      if (s.overlay) href += '&open=' + s.overlay;
      html += ' onclick="window.location.href=\'' + href + '\'" style="cursor:pointer"';
    }
    html += '><span class="trail-node-num">' + s.num + '</span> ' + s.label + '</div>';
  });

  /* Tour toggle button — pushed to the right end with spacing */
  html += '<div style="flex:0 0 20px;"></div>'; /* gap before button */
  html += '<div id="_trail-tour-btn" style="font-size:11px;color:#6D28D9;border:1px solid #C4B5FD;background:#F5F3FF;border-radius:20px;padding:4px 12px;cursor:pointer;margin-left:auto;white-space:nowrap;font-family:\'DM Sans\',sans-serif;font-weight:500;flex-shrink:0;">';
  html +=   '\u25B6 View persona trail';
  html += '</div>';
  html += '</div>'; // close .trail-bar

  /* ── 2. Tour description row (HIDDEN by default, full-width, fixed height) ── */
  html += '<div id="_trail-tour-row" style="display:none;align-items:center;padding:8px 24px;position:fixed;top:46px;left:0;width:100%;z-index:250;background:white;border-bottom:1px solid #E8E5DF;box-sizing:border-box;min-height:44px;">';
  html +=   '<div id="_trail-tour-stage" style="font-family:\'DM Mono\',monospace;font-size:9px;color:#999;text-transform:uppercase;letter-spacing:0.5px;flex-shrink:0;min-width:100px;"></div>';
  html +=   '<div id="_trail-tour-desc" style="font-family:\'DM Sans\',sans-serif;font-size:12px;color:#333;line-height:1.4;flex:1;padding:0 16px;"></div>';
  html +=   '<div style="display:flex;gap:12px;flex-shrink:0;align-items:center;">';
  html +=     '<span id="_trail-tour-prev" style="display:none;font-size:11px;color:#6D28D9;cursor:pointer;font-weight:600;font-family:\'DM Sans\',sans-serif;white-space:nowrap;">\u2190 Prev</span>';
  html +=     '<span id="_trail-tour-next" style="font-size:11px;color:#6D28D9;cursor:pointer;font-weight:600;font-family:\'DM Sans\',sans-serif;white-space:nowrap;">Next \u2192</span>';
  html +=     '<span id="_trail-tour-counter" style="font-family:\'DM Mono\',monospace;font-size:9px;color:#999;white-space:nowrap;margin-left:8px;"></span>';
  html +=   '</div>';
  html += '</div>'; // close #_trail-tour-row

  /* ── 3. Spacer ── */
  html += '<div class="trail-bar-spacer"></div>';

  document.write(html);

  /* ══════════════════════════════════════════
     DOM-READY: wire up interactions
     ══════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', function () {

    /* ── Page-specific overlay openers ── */
    var OVERLAY_FN = {
      'home.html': function (overlay) {
        if (overlay === 'initiate-case' && typeof openInitiateCaseModal === 'function') openInitiateCaseModal();
      },
      'workflows.html': function (overlay) {
        if (overlay && typeof openTaskOverlay === 'function') openTaskOverlay(overlay);
      }
    };

    /* ── Flow selector dropdown ── */
    var flowTrigger = document.getElementById('_trail-flow-trigger');
    var flowMenu    = document.getElementById('_trail-flow-menu');

    if (flowTrigger && flowMenu) {
      flowTrigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = flowMenu.classList.toggle('open');
        flowTrigger.classList.toggle('open', isOpen);
      });

      /* Close dropdown on outside click */
      document.addEventListener('click', function () {
        flowMenu.classList.remove('open');
        flowTrigger.classList.remove('open');
      });

      /* Option selection (only active options respond) */
      flowMenu.querySelectorAll('.trail-flow-option:not(.disabled)').forEach(function (opt) {
        opt.addEventListener('click', function (e) {
          e.stopPropagation();
          var flow = opt.getAttribute('data-flow');
          /* Mark selected */
          flowMenu.querySelectorAll('.trail-flow-option').forEach(function (o) { o.classList.remove('active'); });
          opt.classList.add('active');
          /* Update label */
          var labelEl = document.getElementById('_trail-flow-label');
          if (labelEl) labelEl.textContent = opt.textContent.toUpperCase();
          /* Close menu */
          flowMenu.classList.remove('open');
          flowTrigger.classList.remove('open');
          /* TODO: future — swap _trailStages and re-render nodes for different flows */
        });
      });
    }

    /* ── Cache DOM refs ── */
    var nodes      = document.querySelectorAll('.trail-bar .trail-node');
    var trailBar   = document.querySelector('.trail-bar');
    var tourRow    = document.getElementById('_trail-tour-row');
    var tourBtn    = document.getElementById('_trail-tour-btn');
    var tourStageEl  = document.getElementById('_trail-tour-stage');
    var tourDescEl   = document.getElementById('_trail-tour-desc');
    var tourPrev     = document.getElementById('_trail-tour-prev');
    var tourNext     = document.getElementById('_trail-tour-next');
    var tourCounter  = document.getElementById('_trail-tour-counter');

    function activate(nd) {
      nodes.forEach(function (n) { n.classList.remove('trail-active'); });
      nd.classList.add('trail-active');
    }

    /* ── Get tour steps for this page ── */
    function getSteps() {
      return _trailTourSteps[currentPage] || [];
    }

    /* ── Tour button click ── */
    if (tourBtn) {
      tourBtn.addEventListener('click', function () {
        if (window._tourActive) {
          if (typeof window.stopTour === 'function') window.stopTour();
        } else {
          var steps = getSteps();
          if (steps.length > 0 && typeof window.startTour === 'function') {
            window.startTour(steps);
          }
        }
      });
    }

    /* ── Stage node clicks ── */
    nodes.forEach(function (n) {
      if (n.hasAttribute('data-stage')) {
        n.addEventListener('click', function () {
          var stage = parseInt(n.getAttribute('data-stage'), 10);
          if (window._tourActive && typeof window.tourJumpToStage === 'function') {
            window.tourJumpToStage(stage);
          } else {
            activate(n);
            var cfg = STAGES[stage - 1];
            if (cfg && cfg.overlay && OVERLAY_FN[currentPage]) {
              OVERLAY_FN[currentPage](cfg.overlay);
            } else {
              // No overlay for this stage — close any open task overlays
              document.querySelectorAll('[id^="task-overlay-"]').forEach(function (el) {
                el.style.display = 'none';
              });
              if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
            }
          }
        });
      }
    });

    /* ══════════════════════════════════════════
       TRAIL ↔ TOUR INTERFACE
       ══════════════════════════════════════════ */

    window._trailTourActivate = function () {
      if (tourRow)  tourRow.style.display = 'flex';
      if (tourBtn)  tourBtn.innerHTML = '\u2715 Exit trail';
      if (tourBtn)  { tourBtn.style.background = '#FEF2F2'; tourBtn.style.color = '#DC2626'; tourBtn.style.borderColor = '#FECACA'; }
      // raise above modals (z-index 201) so tour panel stays visible
      if (trailBar) trailBar.style.zIndex = '1002';
      if (tourRow)  tourRow.style.zIndex = '1002';
    };

    window._trailTourDeactivate = function () {
      if (tourRow)  tourRow.style.display = 'none';
      if (tourBtn)  tourBtn.innerHTML = '\u25B6 View persona trail';
      if (tourBtn)  { tourBtn.style.background = '#F5F3FF'; tourBtn.style.color = '#6D28D9'; tourBtn.style.borderColor = '#C4B5FD'; }
      if (trailBar) trailBar.style.zIndex = '250';
      if (tourRow)  tourRow.style.zIndex = '250';
      // close any open modals/overlays
      if (typeof closeInitiateCaseModal === 'function') closeInitiateCaseModal();
      if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
    };

    window._trailTourSetPanel = function (stageName, desc, hasPrev, hasNext, stepIndex, totalSteps) {
      if (tourStageEl) tourStageEl.textContent = stageName;
      if (tourDescEl)  tourDescEl.textContent = desc;
      if (tourCounter) tourCounter.textContent = (stepIndex + 1) + ' / ' + totalSteps;
      if (tourPrev) {
        tourPrev.style.display = hasPrev ? 'inline' : 'none';
        tourPrev.onclick = function () {
          if (typeof window._tourPrev === 'function') window._tourPrev();
        };
      }
      if (tourNext) {
        tourNext.textContent = hasNext ? 'Next \u2192' : 'Done';
        tourNext.onclick = function () {
          if (hasNext) {
            if (typeof window._tourAdvance === 'function') window._tourAdvance();
          } else {
            if (typeof window.stopTour === 'function') window.stopTour();
          }
        };
      }
    };

    /* ── Auto-open overlay from ?open= param ── */
    var openParam = params.get('open');
    if (openParam && OVERLAY_FN[currentPage]) {
      OVERLAY_FN[currentPage](openParam);
    }

    /* ── Auto-start tour from ?tour=1 param ── */
    var tourParam = params.get('tour');
    if (tourParam === '1' && typeof window.startTour === 'function') {
      setTimeout(function () {
        var steps = getSteps();
        if (steps.length > 0) window.startTour(steps);
      }, 300);
    }
  });
})();
