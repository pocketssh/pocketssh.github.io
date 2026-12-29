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

// A fresh, in-memory demo account for each page load.
async function startAuthenticator() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const secret = crypto.getRandomValues(new Uint8Array(20));
  const bits = Array.from(secret, byte => byte.toString(2).padStart(8, '0')).join('');
  const base32 = bits.match(/.{5}/g).map(group => alphabet[parseInt(group, 2)]).join('');
  const key = await crypto.subtle.importKey('raw', secret, {name: 'HMAC', hash: 'SHA-1'}, false, ['sign']);
  const dialog = document.querySelector('dialog');
  const target = document.querySelector('#qr');
  document.querySelectorAll('.show-qr').forEach(button => button.addEventListener('click', () => {
    const qr = qrcode(0, 'M');
    qr.addData('otpauth://totp/PocketSSH:Demo?issuer=PocketSSH&secret=' + base32);
    qr.make();
    target.innerHTML = qr.createSvgTag(5, 20);
    dialog.showModal();
  }));
  dialog.addEventListener('close', () => target.replaceChildren());

  const chinese = document.documentElement.lang === 'zh-CN';
  let previous;
  async function updateCode() {
    const now = Math.floor(Date.now() / 1000);
    const counter = Math.floor(now / 30);
    const remaining = 30 - now % 30;
    document.querySelectorAll('.expiry').forEach(label => {
      label.textContent = chinese ? '演示账号 · 剩余 ' + remaining + ' 秒' : 'Demo account · ' + remaining + 's left';
    });
    document.querySelectorAll('meter').forEach(meter => meter.value = remaining);
    if (counter === previous) return;
    previous = counter;
    const message = new DataView(new ArrayBuffer(8));
    message.setBigUint64(0, BigInt(counter));
    const hash = new DataView(await crypto.subtle.sign('HMAC', key, message));
    const offset = hash.getUint8(19) & 15;
    const digits = String((hash.getUint32(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
    document.querySelectorAll('.otp').forEach(label => label.textContent = digits.slice(0, 3) + ' ' + digits.slice(3));
  }
  await updateCode();
  setInterval(updateCode, 1000);
  document.addEventListener('visibilitychange', updateCode);
}
startAuthenticator();

const screenshotButtons = document.querySelectorAll('#screenshots button');
screenshotButtons.forEach(button => button.addEventListener('click', () => {
  screenshotButtons.forEach(item => {
    const selected = item === button;
    item.setAttribute('aria-pressed', selected);
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}));
