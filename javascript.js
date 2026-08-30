/* =========================================================
   1) LUKIS BENDERA JALUR GEMILANG (offscreen, resolusi tinggi)
   ========================================================= */
const FLAG_W = 1200;
const FLAG_H = 600;

const flagSource = document.createElement('canvas');
flagSource.width = FLAG_W;
flagSource.height = FLAG_H;
const srcCtx = flagSource.getContext('2d');

function drawStarPath(ctx, cx, cy, outerR, innerR, points) {
  ctx.beginPath();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawFlag() {
  const stripeH = FLAG_H / 14;

  for (let i = 0; i < 14; i++) {
    srcCtx.fillStyle = i % 2 === 0 ? '#cc0001' : '#ffffff';
    srcCtx.fillRect(0, i * stripeH, FLAG_W, stripeH);
  }

  const cantonW = FLAG_W / 2;
  const cantonH = stripeH * 8;
  srcCtx.fillStyle = '#010066';
  srcCtx.fillRect(0, 0, cantonW, cantonH);

  const cx = cantonW * 0.5;
  const cy = cantonH * 0.5;
  const R = cantonH * 0.34;

  srcCtx.fillStyle = '#ffcc01';
  srcCtx.beginPath();
  srcCtx.arc(cx - cantonW * 0.06, cy, R, 0, Math.PI * 2);
  srcCtx.fill();

  srcCtx.fillStyle = '#010066';
  srcCtx.beginPath();
  srcCtx.arc(cx - cantonW * 0.06 + R * 0.42, cy, R * 0.88, 0, Math.PI * 2);
  srcCtx.fill();

  srcCtx.fillStyle = '#ffcc01';
  drawStarPath(srcCtx, cx + cantonW * 0.28, cy, R * 1.05, R * 0.42, 14);
  srcCtx.fill();
}
drawFlag();

/* =========================================================
   2) RENDER BENDERA BERKIBAR (teknik gelombang lajur)
   ========================================================= */
const flagCanvas = document.getElementById('flagCanvas');
const flagCtx = flagCanvas.getContext('2d');

function sizeFlagCanvas() {
  const wrapper = document.querySelector('.flag-wrapper');
  const targetW = wrapper.clientWidth;
  flagCanvas.width = FLAG_W;
  flagCanvas.height = FLAG_H;
  flagCanvas.style.width = targetW + 'px';
  flagCanvas.style.height = (targetW / 2) + 'px';
}
sizeFlagCanvas();
window.addEventListener('resize', sizeFlagCanvas);

let flagTime = 0;

function renderFlag() {
  flagCtx.clearRect(0, 0, FLAG_W, FLAG_H);

  const colStep = 2;
  const maxAmplitude = 20;
  const frequency = 0.011;
  const speed = 0.055;

  for (let x = 0; x < FLAG_W; x += colStep) {
    const amp = (x / FLAG_W) * maxAmplitude;
    const offsetY = Math.sin(x * frequency + flagTime) * amp;
    const squeeze = 1 - (Math.abs(Math.sin(x * frequency + flagTime)) * 0.04);

    flagCtx.save();
    flagCtx.translate(x, FLAG_H / 2 + offsetY);
    flagCtx.scale(1, squeeze);
    flagCtx.drawImage(
      flagSource,
      x, 0, colStep, FLAG_H,
      0, -FLAG_H / 2, colStep + 1, FLAG_H
    );
    flagCtx.restore();
  }

  const shine = flagCtx.createLinearGradient(0, 0, FLAG_W, FLAG_H);
  shine.addColorStop(0, 'rgba(255,255,255,0.10)');
  shine.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  shine.addColorStop(1, 'rgba(0,0,0,0.12)');
  flagCtx.fillStyle = shine;
  flagCtx.fillRect(0, 0, FLAG_W, FLAG_H);

  flagTime += speed;
  requestAnimationFrame(renderFlag);
}
renderFlag();

/* =========================================================
   3) ANIMASI BUNGA API REALISTIK (streak + additive glow)
   ========================================================= */
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PALETTES = [
  ['#ffcc00', '#ffe27a', '#ffffff'],
  ['#ff3b1f', '#ff9900', '#ffffff'],
  ['#5ecbff', '#ffffff', '#a8e0ff'],
  ['#ff5ecb', '#ffffff', '#ffd1ec'],
  ['#ffffff', '#ffcc00', '#ff3b1f']
];
const GRAVITY = 0.045;

function rand(min, max) { return Math.random() * (max - min) + min; }

class Spark {
  constructor(x, y, color, opts = {}) {
    this.x = x;
    this.y = y;
    this.px = x; // kedudukan sebelum (untuk streak)
    this.py = y;
    this.color = color;
    const angle = opts.angle ?? Math.random() * Math.PI * 2;
    const speed = opts.speed ?? rand(1.5, 6);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.friction = opts.friction ?? 0.985;
    this.gravity = opts.gravity ?? GRAVITY;
    this.life = 1;
    this.decay = opts.decay ?? rand(0.008, 0.018);
    this.size = opts.size ?? rand(1, 2.2);
    this.flicker = opts.flicker ?? false;
  }

  update() {
    this.px = this.x;
    this.py = this.y;
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }

  get dead() { return this.life <= 0; }

  draw() {
    const alpha = this.flicker
      ? Math.max(this.life, 0) * (0.5 + Math.random() * 0.5)
      : Math.max(this.life, 0);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.px, this.py);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    ctx.restore();
  }
}

class Rocket {
  constructor(x, targetY) {
    this.x = x;
    this.y = canvas.height;
    this.px = x;
    this.py = canvas.height;
    this.targetY = targetY;
    this.vy = -(rand(9, 13));
    this.vx = rand(-0.4, 0.4);
    this.palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    this.color = this.palette[0];
    this.exploded = false;
    this.trail = [];
  }

  update() {
    this.px = this.x;
    this.py = this.y;
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.045;

    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 6) this.trail.shift();

    if (this.y <= this.targetY || this.vy >= -0.5) {
      this.explode();
    }
  }

  explode() {
    this.exploded = true;
    const type = Math.random();

    if (type < 0.55) {
      // Peony: bulatan pancaran sekata
      const count = 70 + Math.floor(Math.random() * 40);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.05, 0.05);
        const speed = rand(2.5, 6.5);
        const color = this.palette[Math.floor(Math.random() * this.palette.length)];
        particles.push(new Spark(this.x, this.y, color, { angle, speed, decay: rand(0.009, 0.016) }));
      }
    } else if (type < 0.8) {
      // Willow: jatuh perlahan dengan ekor panjang
      const count = 60 + Math.floor(Math.random() * 30);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.05, 0.05);
        const speed = rand(2, 4.5);
        const color = this.palette[Math.floor(Math.random() * this.palette.length)];
        particles.push(new Spark(this.x, this.y, color, {
          angle, speed, friction: 0.99, gravity: 0.06, decay: rand(0.006, 0.011), size: rand(1, 1.6)
        }));
      }
    } else {
      // Crackle: kilauan halus berkelip putih/emas
      const count = 90 + Math.floor(Math.random() * 50);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = rand(1.5, 5.5);
        const color = Math.random() < 0.5 ? '#ffffff' : '#ffcc00';
        particles.push(new Spark(this.x, this.y, color, {
          angle, speed, decay: rand(0.012, 0.02), size: rand(0.8, 1.6), flicker: true
        }));
      }
    }

    // Kilat pusat letupan (flash)
    flashes.push({ x: this.x, y: this.y, life: 1, r: rand(18, 30) });
  }

  draw() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      ctx.globalAlpha = i / this.trail.length;
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

let rockets = [];
let particles = [];
let flashes = [];

function launchRocket() {
  const x = rand(canvas.width * 0.1, canvas.width * 0.9);
  const targetY = rand(canvas.height * 0.15, canvas.height * 0.5);
  rockets.push(new Rocket(x, targetY));
}

setInterval(launchRocket, 950);
for (let i = 0; i < 3; i++) {
  setTimeout(launchRocket, i * 350);
}

function animate() {
  // Latar gelap pekat (bukan lut sinar) supaya streak nampak tajam, bukan berkabus
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(4, 5, 20, 0.32)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  rockets = rockets.filter(r => !r.exploded);
  rockets.forEach(r => {
    r.update();
    r.draw();
  });

  particles = particles.filter(p => !p.dead);
  particles.forEach(p => {
    p.update();
    p.draw();
  });

  flashes = flashes.filter(f => f.life > 0);
  flashes.forEach(f => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
    grad.addColorStop(0, `rgba(255,255,255,${f.life})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    f.life -= 0.08;
  });

  requestAnimationFrame(animate);
}
animate();
