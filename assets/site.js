(() => {
  'use strict';

  const EMAIL = 'vennachadsaikiran@gmail.com';
  const $ = (id) => document.getElementById(id);

  // Compass bezel: follows the cursor on mouse devices only, and not at all
  // when the visitor asks for reduced motion.
  (function initReticle() {
    const ticks = $('mini-bezel-ticks');
    const bezel = $('reticle-bezel-svg');
    const housing = $('reticle-housing');
    const readout = $('live-bearing-readout');
    if (!ticks || !bezel || !housing) return;

    const NS = 'http://www.w3.org/2000/svg';
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg - 90) * (Math.PI / 180);
      const cardinal = deg % 90 === 0;
      const rIn = cardinal ? 39 : 43;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', 50 + rIn * Math.cos(rad));
      line.setAttribute('y1', 50 + rIn * Math.sin(rad));
      line.setAttribute('x2', 50 + 47 * Math.cos(rad));
      line.setAttribute('y2', 50 + 47 * Math.sin(rad));
      line.setAttribute('stroke', cardinal ? '#E04F26' : '#E8E3D8');
      line.setAttribute('stroke-opacity', cardinal ? '0.95' : '0.45');
      line.setAttribute('stroke-width', cardinal ? '1.6' : '0.9');
      ticks.appendChild(line);
    }

    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reduceMotion.matches) return;

    if (readout) readout.textContent = 'AZM 000° • CURSOR SYNC';

    // Track an unwrapped angle so crossing north (359° -> 0°) doesn't make
    // the bezel spin back the long way.
    let last = null;
    let unwrapped = 0;
    let frame = 0;
    window.addEventListener('mousemove', (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = housing.getBoundingClientRect();
        const deg = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 450) % 360;
        if (last !== null) unwrapped += ((deg - last + 540) % 360) - 180;
        else unwrapped = deg;
        last = deg;
        bezel.style.transform = `rotate(${(unwrapped * 0.25).toFixed(1)}deg)`;
        if (readout) readout.textContent = `AZM ${String(Math.round(deg) % 360).padStart(3, '0')}° • CURSOR SYNC`;
      });
    }, { passive: true });
  })();

  // Project 01: input mask / overlay / output polygon.
  function setPolygonMode(mode) {
    const svg = $('poly-svg');
    if (!svg) return;
    svg.dataset.mode = mode;
    document.querySelectorAll('[data-poly-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.polyMode === mode));
    });
  }

  // Email copy: Clipboard API first, legacy fallback second, and the toast
  // tells the truth about which happened.
  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'fixed -left-[9999px] top-0 opacity-0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }

  async function copyEmail() {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (_) { ok = false; }
    }
    if (!ok) ok = legacyCopy(EMAIL);
    showToast(ok ? `Copied: ${EMAIL}` : `Couldn't copy. Email: ${EMAIL}`, ok);
  }

  let toastTimer = 0;
  function showToast(message, ok) {
    const toast = $('toast');
    $('toast-text').textContent = message;
    $('toast-dot').className = `h-2 w-2 rounded-full ${ok ? 'bg-emerald-400' : 'bg-[#E04F26]'}`;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, ok ? 2400 : 6000);
  }

  // Resume dialog. showModal() gives focus trapping, Esc to close, an inert
  // background and focus return for free.
  const dialog = $('resume-modal');
  function openResume() {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeResume() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  // Clicking the backdrop (the dialog box itself, outside its content) closes it.
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) closeResume();
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action], [data-poly-mode]');
    if (!el) return;
    if (el.dataset.polyMode) return setPolygonMode(el.dataset.polyMode);
    switch (el.dataset.action) {
      case 'open-resume': return openResume();
      case 'close-resume': return closeResume();
      case 'print': return window.print();
      case 'copy-email': return copyEmail();
    }
  });
})();
