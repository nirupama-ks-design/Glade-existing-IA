/**
 * Glade Tour Engine v2 — lightweight spotlight + trail bar panel.
 *
 * Highlights the target element with a dashed outline.
 * Description, prev/next controls live in the trail bar (managed by trail.js).
 *
 * Public API:
 *   window.startTour(steps)         — steps: [{ elementId, tooltip, overlayFn, stageNum, stageLabel }]
 *   window.stopTour()               — end tour, clean up
 *   window.tourJumpToStage(num)     — jump to the first step matching stageNum
 *   window._tourAdvance()           — go to next step  (called from trail bar panel)
 *   window._tourPrev()              — go to prev step  (called from trail bar panel)
 *   window._tourActive              — boolean flag
 */
(function () {
  var _steps, _current, _saved;

  /* ── cached trail bar nodes ── */
  var _trailNodes;

  /* ── helpers ── */
  function css(el, styles) {
    for (var k in styles) el.style[k] = styles[k];
  }

  var SAVE_PROPS = ['outline','outlineOffset','boxShadow','borderRadius','zIndex'];

  function saveStyles(el) {
    var s = {};
    SAVE_PROPS.forEach(function (k) { s[k] = el.style[k]; });
    return s;
  }

  function restoreStyles(el, s) {
    SAVE_PROPS.forEach(function (k) { el.style[k] = s[k]; });
  }

  /* ── highlight the matching trail-bar node ── */
  function activateTrailNode(stageNum) {
    if (!_trailNodes) _trailNodes = document.querySelectorAll('.trail-bar .trail-node');
    _trailNodes.forEach(function (n) { n.classList.remove('trail-active'); });
    _trailNodes.forEach(function (n) {
      var ds = n.getAttribute('data-stage');
      if (ds && parseInt(ds, 10) === stageNum) n.classList.add('trail-active');
    });
  }

  /* ── clear previous highlight ── */
  function clearPrevious() {
    if (_saved && _saved.el) {
      restoreStyles(_saved.el, _saved.styles);
      // restore modal's own backdrop if we hid it
      if (_saved.modalOverlay) _saved.modalOverlay.style.display = _saved.modalOverlayDisplay;
    }
    _saved = null;
  }

  /* ── render current step ── */
  function renderStep() {
    var step = _steps[_current];
    var el   = step.elementId ? document.getElementById(step.elementId) : null;

    clearPrevious();

    // update the inline panel in the trail bar
    var stageName = step.stageLabel || ('Stage ' + (step.stageNum || (_current + 1)));
    var hasPrev   = _current > 0;
    var hasNext   = _current < _steps.length - 1;
    if (typeof window._trailTourSetPanel === 'function') {
      window._trailTourSetPanel(stageName, step.tooltip, hasPrev, hasNext, _current, _steps.length);
    }

    // highlight trail bar node
    if (step.stageNum) activateTrailNode(step.stageNum);

    if (!el) {
      // no element to spotlight — panel is enough
      return;
    }

    // save current styles
    _saved = { el: el, styles: saveStyles(el) };

    // if this is a modal (position:fixed), hide its own backdrop so ours shows
    var modalOverlayId = el.id ? el.id.replace('-modal', '-overlay') : null;
    var modalOverlay   = modalOverlayId ? document.getElementById(modalOverlayId) : null;
    if (modalOverlay && modalOverlay !== el) {
      _saved.modalOverlay = modalOverlay;
      _saved.modalOverlayDisplay = modalOverlay.style.display;
      modalOverlay.style.display = 'none';
    }

    // apply highlight — just a dashed outline, no repositioning
    css(el, {
      outline:       '2.5px dashed #7C3AED',
      outlineOffset: '4px',
      borderRadius:  el.style.borderRadius || '8px',
      zIndex:        '1001'
    });

    // scroll into view if needed
    var rect = el.getBoundingClientRect();
    var viewTop = 100; // below trail bar + tour row
    if (rect.top < viewTop || rect.bottom > window.innerHeight - 20) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ── go to a specific step index ── */
  function goToStep(index) {
    if (index < 0 || index >= _steps.length) return;
    _current = index;
    var step = _steps[_current];
    if (step.overlayFn) {
      step.overlayFn();
      setTimeout(renderStep, 200);
    } else {
      renderStep();
    }
  }

  /* ── advance / prev ── */
  function advance() {
    if (_current < _steps.length - 1) {
      goToStep(_current + 1);
    } else {
      cleanup();
    }
  }

  function prev() {
    if (_current > 0) goToStep(_current - 1);
  }

  /* ── cleanup ── */
  function cleanup() {
    clearPrevious();

    // remove escape listener
    document.removeEventListener('keydown', onEscape);

    // clear cache
    _trailNodes = null;
    window._tourActive = false;

    // tell trail bar to deactivate (it handles closing modals)
    if (typeof window._trailTourDeactivate === 'function') {
      window._trailTourDeactivate();
    }
  }

  function onEscape(e) {
    if (e.key === 'Escape') cleanup();
  }

  /* ══════════════════════════════════════════
     PUBLIC API
     ══════════════════════════════════════════ */

  window.startTour = function (steps) {
    if (!steps || !steps.length) return;
    cleanup(); // clean up any prior tour

    _steps   = steps;
    _current = 0;
    _trailNodes = document.querySelectorAll('.trail-bar .trail-node');
    window._tourActive = true;

    document.addEventListener('keydown', onEscape);

    // tell trail bar to show the panel + swap button text
    if (typeof window._trailTourActivate === 'function') {
      window._trailTourActivate();
    }

    // render first step
    goToStep(0);
  };

  window.stopTour = function () {
    cleanup();
  };

  window.tourJumpToStage = function (stageNum) {
    if (!_steps || !window._tourActive) return;
    for (var i = 0; i < _steps.length; i++) {
      if (_steps[i].stageNum === stageNum) {
        goToStep(i);
        return;
      }
    }
  };

  window._tourAdvance = advance;
  window._tourPrev    = prev;
  window._tourActive  = false;
})();
