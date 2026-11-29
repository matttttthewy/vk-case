let dockHideTimer;
function syncDock() {
  const input = $('volumeDock').querySelector('input');
  input.value = muted ? 0 : Math.round(100 * volume);
  input.style.setProperty('--fill', input.value + '%');
}
function hideDock() {
  clearTimeout(dockHideTimer);
  $('volumeDock').hidden = true;
}
function installVolumeDock() {
  const dock = $('volumeDock'), input = dock.querySelector('input');
  const desktop = matchMedia('(hover:hover) and (min-width: 761px)');
  let dragging = false;
  function show(button) {
    if (!desktop.matches || opened || auto) return;
    clearTimeout(dockHideTimer);
    const rect = button.getBoundingClientRect(), phone = $('phone').getBoundingClientRect();
    dock.style.top = Math.round(rect.top - phone.top - 6) + 'px';
    dock.hidden = false;
    syncDock();
  }
  function later() {
    clearTimeout(dockHideTimer);
    dockHideTimer = setTimeout(() => {
      if (!dragging && !dock.matches(':hover, :has(:focus-visible)')) hideDock();
    }, 300);
  }
  $('reels').addEventListener('pointerover', event => {
    const button = event.target.closest('[data-sound]');
    if (button && event.pointerType === 'mouse') show(button);
  });
  $('reels').addEventListener('focusin', event => {
    const button = event.target.closest('[data-sound]:focus-visible');
    if (button) show(button);
  });
  for (const type of ['pointerout', 'focusout']) {
    $('reels').addEventListener(type, event => {
      const button = event.target.closest('[data-sound]');
      if (button && !button.contains(event.relatedTarget)) later();
    });
  }
  dock.onpointerenter = () => clearTimeout(dockHideTimer);
  dock.onpointerleave = dock.onfocusout = later;
  input.onpointerdown = () => { dragging = true; };
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, () => {
      if (dragging) { dragging = false; later(); }
    });
  }
  input.oninput = () => {
    volume = Number(input.value) / 100;
    muted = volume === 0;
    playState();
  };
}
