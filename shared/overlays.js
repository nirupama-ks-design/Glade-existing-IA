// ══════════════════════════════════════════
// SHARED OVERLAY / DROPDOWN HELPERS
// ══════════════════════════════════════════

function toggle(id, rowEl) {
  const panel = document.getElementById(id);
  const isOpen = panel.classList.contains('show');
  panel.classList.toggle('show', !isOpen);
  if (rowEl) rowEl.classList.toggle('open', !isOpen);
}

function toggleDetail(dropdownId, rowEl, detailId, groupIds, emptyId) {
  const panel = document.getElementById(dropdownId);
  const isOpen = panel.classList.contains('show');
  panel.classList.toggle('show', !isOpen);
  if (rowEl) rowEl.classList.toggle('open', !isOpen);
  groupIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const empty = emptyId ? document.getElementById(emptyId) : null;
  if (!isOpen) {
    const target = document.getElementById(detailId);
    if (target) target.style.display = 'block';
    if (empty) empty.style.display = 'none';
  } else {
    if (empty) empty.style.display = 'block';
  }
}

function closeAllDropdowns() {
  document.querySelectorAll('.dropdown-panel').forEach(p => p.classList.remove('show'));
  document.querySelectorAll('.row.open').forEach(r => r.classList.remove('open'));
  // Re-open table panels that should always be visible
  document.querySelectorAll('.dropdown-panel[data-open="true"]').forEach(p => p.classList.add('show'));
}
