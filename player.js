(() => {
  const v = document.getElementById('pv');
  const btn = document.getElementById('pBtn');
  const seek = document.getElementById('pSeek');
  const time = document.getElementById('pTime');
  const icon = btn.querySelector('path');
  const PLAY = 'M8 5v14l11-7z';
  const PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';

  const fmt = s => {
    s = isFinite(s) ? Math.floor(s) : 0;
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  let dragging = false;

  function paint() {
    const d = v.duration;
    const pct = d ? (v.currentTime / d) * 100 : 0;
    if (!dragging) seek.value = pct * 10;
    seek.style.setProperty('--p', pct + '%');
    time.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
  }

  function setIcon() {
    const playing = !v.paused && !v.ended;
    icon.setAttribute('d', playing ? PAUSE : PLAY);
    btn.setAttribute('aria-pressed', playing);
  }

  async function toggle() {
    if (!v.paused && !v.ended) { v.pause(); return; }
    v.muted = false;
    v.volume = 1;
    if (v.ended) v.currentTime = 0;
    try { await v.play(); } catch (e) {}
  }

  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);

  seek.addEventListener('pointerdown', () => { dragging = true; });
  seek.addEventListener('pointerup', () => { dragging = false; });
  seek.addEventListener('input', () => {
    if (v.duration) v.currentTime = (seek.value / 1000) * v.duration;
    paint();
  });

  ['timeupdate', 'loadedmetadata', 'durationchange', 'emptied'].forEach(e => v.addEventListener(e, paint));
  ['play', 'pause', 'ended', 'emptied'].forEach(e => v.addEventListener(e, setIcon));
  paint();
  setIcon();
})();
