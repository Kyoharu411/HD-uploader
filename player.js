(() => {
  const v = document.getElementById('pv');
  const btn = document.getElementById('pBtn');
  const seek = document.getElementById('pSeek');
  const time = document.getElementById('pTime');
  const loopBtn = document.getElementById('pLoop');
  const muteBtn = document.getElementById('pMute');
  const muteX = document.getElementById('pMuteX');
  const icon = btn.querySelector('path');
  const PLAY = 'M8 5v14l11-7z';
  const PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';
  const WAVE = 'M16 8.5a5 5 0 0 1 0 7';
  const CROSS = 'M16 9l5 6M21 9l-5 6';
  const EDGE = 0.25;

  let userMuted = false;
  let loopOn = true;
  let dragging = false;
  let fresh = false;
  let restarting = false;
  v.loop = false;

  const fmt = s => {
    s = isFinite(s) ? Math.floor(s) : 0;
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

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

  function applyMute() {
    v.muted = userMuted;
    v.volume = 1;
    muteX.setAttribute('d', userMuted ? CROSS : WAVE);
    muteBtn.setAttribute('aria-pressed', userMuted);
  }

  async function restart() {
    const src = v.currentSrc;
    if (!src) return;
    restarting = true;
    v.pause();
    v.src = src;
    v.load();
    applyMute();
    try { await v.play(); } catch (e) { restarting = false; }
  }

  async function toggle() {
    if (!v.paused && !v.ended) { v.pause(); return; }
    applyMute();
    if (v.ended) { await restart(); return; }
    try { await v.play(); } catch (e) {}
  }

  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);

  loopBtn.addEventListener('click', () => {
    loopOn = !loopOn;
    loopBtn.setAttribute('aria-pressed', loopOn);
  });

  muteBtn.addEventListener('click', () => {
    userMuted = !userMuted;
    applyMute();
  });

  setInterval(() => {
    if (!loopOn || v.paused || dragging || !isFinite(v.duration) || v.duration < 1) return;
    if (v.currentTime >= v.duration - EDGE) v.currentTime = 0.05;
  }, 60);

  v.addEventListener('ended', () => {
    if (loopOn) restart();
  });

  v.addEventListener('loadstart', () => { fresh = !restarting; });

  ['loadstart', 'loadedmetadata', 'loadeddata', 'playing', 'volumechange'].forEach(e =>
    v.addEventListener(e, () => {
      if (v.muted !== userMuted || v.volume !== 1) applyMute();
    })
  );

  v.addEventListener('playing', () => {
    restarting = false;
    if (!fresh) return;
    fresh = false;
    const t = v.currentTime;
    v.pause();
    applyMute();
    v.currentTime = t;
    v.play().catch(() => {});
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    applyMute();
    if (!v.paused) v.currentTime = v.currentTime;
  });

  seek.addEventListener('pointerdown', () => { dragging = true; });
  seek.addEventListener('pointerup', () => { dragging = false; });
  seek.addEventListener('input', () => {
    if (v.duration) v.currentTime = (seek.value / 1000) * v.duration;
    paint();
  });

  document.addEventListener('play', e => {
    document.querySelectorAll('video').forEach(x => { if (x !== e.target) x.pause(); });
  }, true);

  const go = document.getElementById('go');
  if (go) go.addEventListener('click', () => v.pause());

  ['timeupdate', 'loadedmetadata', 'durationchange', 'emptied'].forEach(e => v.addEventListener(e, paint));
  ['play', 'pause', 'ended', 'emptied'].forEach(e => v.addEventListener(e, setIcon));
  applyMute();
  paint();
  setIcon();
})();
