const buttons = document.querySelectorAll('[data-tab]');
const panels = document.querySelectorAll('.pane');
const descriptions = document.querySelectorAll('.hint p');
buttons.forEach(button => button.addEventListener('click', () => {
  const selected = Number(button.dataset.tab);
  buttons.forEach(item => item.setAttribute('aria-pressed', Number(item.dataset.tab) === selected));
  panels.forEach((panel, i) => {
    panel.hidden = i !== selected;
    descriptions[i].hidden = i !== selected;
  });
}));

// Draw fine contour lines at the device pixel density.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function landscape() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 85; i++) {
      const t = i / 85;
      ctx.beginPath();
      for (let x = 0; x <= w + 3; x += 3) {
        const u = x / w;
        const y = h * (.52 + .13 * layer + .32 * t +
          .15 * Math.sin(6 * u - 1.6 + layer * .6 + t) +
          .05 * Math.sin(14 * u + layer * 2 - 3 * t));
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ['#3577ff38','#2361d85e','#ffffffa8'][layer];
      ctx.lineWidth = .85;
      ctx.stroke();
    }
  }
}
new ResizeObserver(landscape).observe(canvas);

const providers = document.querySelectorAll('[data-provider]');
const setupNotes = document.querySelectorAll('.setup p');
const cloudName = document.querySelector('.bridge strong');
providers.forEach((provider, index) => {
  provider.addEventListener('click', () => {
    providers.forEach(item => item.setAttribute('aria-pressed', item === provider));
    setupNotes.forEach((note, i) => { note.hidden = i !== index; });
    cloudName.textContent = provider.textContent;
  });
});
