// Permissions explained: scroll engine and the two interactive parts.
//
// Each <section class="scene" data-steps="N"> gets, as you scroll through it:
//   --p        progress 0–1 (drives the parallax layers in styles.css)
//   s1 … sN    classes for every step reached so far (styles.css reveals things)
//   .beats li  the matching caption lines light up
// On big screens the stage pins while its scene plays. On phones it scrolls
// normally. With prefers-reduced-motion every scene shows its end state.

const scenes = [...document.querySelectorAll('.scene')];
const navLinks = [...document.querySelectorAll('.scene-index a')];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const onStep = {}; // scene id → function(step), for scenes with their own logic

const isPinned = () => !reduce.matches && window.innerWidth >= 900 && window.innerHeight >= 780;

function setStep(scene, step) {
  if (scene._step === step) return;
  scene._step = step;
  const n = Number(scene.dataset.steps);
  for (let i = 1; i <= n; i++) scene.classList.toggle(`s${i}`, i <= step);
  scene.querySelectorAll('.beats li').forEach((li, i) => li.classList.toggle('on', i < step));
  onStep[scene.id]?.(step);
}

function update() {
  const vh = window.innerHeight;
  const pinned = isPinned();
  document.body.classList.toggle('pinned', pinned);
  let current = 0;
  for (const [i, scene] of scenes.entries()) {
    const n = Number(scene.dataset.steps);
    const r = scene.getBoundingClientRect();
    let p;
    if (reduce.matches) p = 1;
    else if (pinned) p = -r.top / Math.max(1, r.height - vh);
    else {
      // Unpinned: play the steps while the visual moves from the bottom of the screen to the top third.
      const v = scene.querySelector('.visual').getBoundingClientRect();
      p = (vh * 0.9 - v.top) / Math.max(1, vh * 0.55 + v.height * 0.4);
    }
    p = Math.min(1, Math.max(0, p));
    scene.style.setProperty('--p', p.toFixed(3));
    // Steps finish a little before the end, so the last state holds for a moment.
    setStep(scene, reduce.matches ? n : Math.min(n, Math.floor(p * (n + 0.6))));
    if (r.top < vh * 0.5) current = i;
  }
  const doc = document.documentElement;
  document.querySelector('.progress').style.setProperty('--read', (doc.scrollTop / Math.max(1, doc.scrollHeight - vh)).toFixed(4));
  navLinks.forEach((a, i) => a.setAttribute('aria-current', String(i === current && window.scrollY > vh * 0.5)));
}

let queued = false;
function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    update();
  });
}
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
reduce.addEventListener?.('change', queue);

// ---- Scene index ----------------------------------------------------------
const toggle = document.querySelector('.index-toggle');
const index = document.querySelector('.scene-index');
toggle.addEventListener('click', () => {
  const open = index.hidden;
  index.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
});
index.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    index.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !index.hidden) {
    index.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});

// ---- Copy buttons ---------------------------------------------------------
document.querySelectorAll('.cmd').forEach((cmd) => {
  const pre = cmd.querySelector('pre');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-btn';
  btn.textContent = 'Copy';
  btn.setAttribute('aria-label', `Copy command: ${pre.textContent}`);
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      btn.textContent = 'Copied';
    } catch {
      // No clipboard access (file://, old browser): select the text instead.
      const range = document.createRange();
      range.selectNodeContents(pre);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      btn.textContent = 'Selected';
    }
    setTimeout(() => (btn.textContent = 'Copy'), 1400);
  });
  cmd.append(btn);
});

// ---- Permission maths (shared by scenes 7 and 9) -------------------------
const CLASSES = ['owner', 'group', 'others'];
const LETTERS = ['r', 'w', 'x'];
const bitOf = (c, l) => (4 >> LETTERS.indexOf(l)) << (3 * (2 - CLASSES.indexOf(c)));
const letters = (mode) => CLASSES.flatMap((c) => LETTERS.map((l) => (mode & bitOf(c, l) ? l : '-'))).join('');
const octal = (mode) => mode.toString(8).padStart(3, '0');

// ---- Scene 7: nine switches ----------------------------------------------
{
  const scene = document.getElementById('scene-7');
  const buttons = [...scene.querySelectorAll('.sw')];
  const digits = [...scene.querySelectorAll('.digit')];
  const outOct = scene.querySelector('[data-out="octal"]');
  const outStr = scene.querySelector('[data-out="letters"]');
  const outCmd = scene.querySelector('[data-out="cmd"]');
  let mode = 0;
  let touched = false; // once the reader clicks, scrolling stops changing the switches

  function render() {
    for (const b of buttons) b.setAttribute('aria-pressed', String(Boolean(mode & bitOf(b.dataset.c, b.dataset.l))));
    for (const b of buttons) b.textContent = mode & bitOf(b.dataset.c, b.dataset.l) ? b.dataset.l : '-';
    CLASSES.forEach((c, i) => (digits[i].textContent = (mode >> (3 * (2 - i))) & 7));
    outOct.textContent = octal(mode);
    outStr.textContent = `-${letters(mode)}`;
    outCmd.textContent = `chmod ${octal(mode)} file`;
  }
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      touched = true;
      mode ^= bitOf(b.dataset.c, b.dataset.l);
      render();
    }),
  );
  // Step by step: owner rwx = 7, group rw- = 6, others r-- = 4 → 764, then the folder's 770.
  const story = [0o000, 0o700, 0o760, 0o764, 0o770];
  onStep['scene-7'] = (step) => {
    if (touched) return;
    mode = story[Math.min(step, story.length - 1)];
    render();
  };
  render();
}

// ---- Scene 9: umask picker -----------------------------------------------
{
  const scene = document.getElementById('scene-9');
  const pick = [...scene.querySelectorAll('.mask-picker button')];
  const rows = {
    fileReq: scene.querySelector('[data-row="file-req"]'),
    fileOut: scene.querySelector('[data-row="file-out"]'),
    dirReq: scene.querySelector('[data-row="dir-req"]'),
    dirOut: scene.querySelector('[data-row="dir-out"]'),
  };
  const label = scene.querySelector('[data-out="umask"]');
  let mask = 0o002;
  let touched = false;

  function fill(row, mode, masked, result) {
    const cells = row.querySelectorAll('.bit');
    const ls = letters(mode);
    cells.forEach((cell, i) => {
      const bitVal = 1 << (8 - i);
      cell.textContent = ls[i];
      cell.classList.toggle('tape', masked && Boolean(mask & bitVal) && ls[i] !== '-');
      cell.classList.toggle('result-on', result && ls[i] !== '-');
    });
  }
  function render() {
    fill(rows.fileReq, 0o666, true, false);
    fill(rows.dirReq, 0o777, true, false);
    fill(rows.fileOut, 0o666 & ~mask, false, true);
    fill(rows.dirOut, 0o777 & ~mask, false, true);
    label.textContent = `umask ${octal(mask)} → files ${octal(0o666 & ~mask)}, folders ${octal(0o777 & ~mask)}`;
    pick.forEach((b) => b.setAttribute('aria-pressed', String(parseInt(b.dataset.mask, 8) === mask)));
  }
  pick.forEach((b) =>
    b.addEventListener('click', () => {
      touched = true;
      mask = parseInt(b.dataset.mask, 8);
      render();
    }),
  );
  // Scroll walks through the course's values, ending on Kali's 002.
  const story = [0o002, 0o002, 0o002, 0o022, 0o077, 0o002];
  onStep['scene-9'] = (step) => {
    if (touched) return;
    mask = story[Math.min(step, story.length - 1)];
    render();
  };
  render();
}

update();
