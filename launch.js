// Fullscreen + landscape for the game page when it runs in Chrome (Custom Tab started by the APK,
// or a normal browser tab). Chrome only allows fullscreen / orientation lock after a user gesture,
// so the first tap (or any tap while not in fullscreen) switches both on. Gamepad presses are tried
// too (Chrome may count them as a gesture). Inside the APK's WebView (window.AndroidPad) the activity
// is already fullscreen landscape and nothing is shown.
(function () {
  if (window.AndroidPad) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  if (!touch) return; // desktop: nothing to do

  const hint = document.createElement('div');
  hint.id = 'fs-hint';
  hint.textContent = 'Tippen für Vollbild (Querformat)';
  hint.style.cssText = 'position:fixed;inset:0;display:none;place-items:center;z-index:20;background:rgba(10,14,22,.55);' +
    'color:#fff;font:600 22px system-ui;letter-spacing:.3px;text-align:center;padding:24px';

  const isFs = () => !!document.fullscreenElement;
  const update = () => { hint.style.display = isFs() ? 'none' : 'grid'; };

  async function goFullscreen() {
    try {
      if (!isFs()) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch (e) { console.warn('fullscreen:', e); }
    try { await screen.orientation.lock('landscape'); } catch (e) { console.warn('orientation lock:', e); }
    update();
  }

  window.addEventListener('DOMContentLoaded', () => { document.body.appendChild(hint); update(); });
  hint.addEventListener('pointerup', (e) => { e.preventDefault(); goFullscreen(); });
  document.addEventListener('fullscreenchange', update);

  // a gamepad press counts as a user gesture in recent Chrome versions: try once per press
  let prev = false;
  (function poll() {
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    const down = !!p && p.buttons.some((b) => b.pressed);
    if (down && !prev && !isFs()) goFullscreen();
    prev = down;
    requestAnimationFrame(poll);
  })();
})();
