// ═══════════════════════════════════════════════════════════════
//
//   GAME.JS — Platformer égyptien
//
//   ✏️  POUR CHANGER LES ASSETS : modifie uniquement le bloc
//       "CONFIGURATION DES ASSETS" ci-dessous.
//       Le reste du code n'a pas besoin d'être touché.
//
// ═══════════════════════════════════════════════════════════════


// ╔═══════════════════════════════════════════════════════════════╗
// ║            ✏️  CONFIGURATION DES ASSETS                      ║
// ╚═══════════════════════════════════════════════════════════════╝

const ASSETS_CONFIG = {

  // ── Utiliser des images ? (true) ou des formes CSS de remplacement ? (false) ──
  // Mets false pendant que tu dessines, true quand tes images sont prêtes.
  useImages: true,

  // ─────────────────────────────────────────────
  //  JOUEUR
  //  Fournir une image par état, ou null pour garder le dessin CSS.
  // ─────────────────────────────────────────────
  player: {
    idle:   'assets/game_sprites/idle.webp',   // ex: 'assets/images/game/player-idle.png'
    run:    'assets/game_sprites/run.webp',   // ex: 'assets/images/game/player-run.png'  (spritesheet)
    jump:   'assets/game_sprites/jump.webp',   // ex: 'assets/images/game/player-jump.png'
    dead:   'assets/game_sprites/dead.webp',   // ex: 'assets/images/game/player-dead.png'

    // Paramètres du spritesheet pour l'animation de course
    spritesheet: {
      frameWidth:  20,   // largeur d'une frame en px
      frameHeight: 32,   // hauteur d'une frame en px
      frameCount:   1,   // nombre de frames
      fps:          1,   // vitesse d'animation
    },

    // Taille affichée dans le jeu (indépendante de la taille de l'image source)
    displayWidth:  22,
    displayHeight: 30,
  },

  // ─────────────────────────────────────────────
//  PERSONNAGES (portraits pour les dialogues)
// ─────────────────────────────────────────────
characters: {
  tintin: 'assets/game_sprites/char_tintin.webp',  // ← ton image
  sunny:  'assets/game_sprites/char_sunny.webp',   // ← ton image
  // ajoute autant de personnages que tu veux
},


  // ─────────────────────────────────────────────
  //  PLATEFORMES
  // ─────────────────────────────────────────────
  platform: {
    texture:   null,        // ex: 'assets/images/game/platform.png' (répétée en tuile)
    colorMain: '#9a7340',   // couleur principale si pas d'image
    colorTop:  '#b8893c',   // couleur du bord supérieur
  },

  // ─────────────────────────────────────────────
  //  SOL
  // ─────────────────────────────────────────────
  ground: {
    texture:   null,        // ex: 'assets/images/game/ground.png'
    colorMain: '#8a5c2a',
    colorTop:  '#a06830',
  },

  // ─────────────────────────────────────────────
  //  PIÈCES / COLLECTIBLES
  // ─────────────────────────────────────────────
  coin: {
    image:      null,       // ex: 'assets/images/game/coin.png'
    color:      '#c8a050',
    colorShine: '#ffe080',
    symbol:     '☥',        // symbole affiché si pas d'image
    radius:     8,
  },

  // ─────────────────────────────────────────────
  //  PIQUES
  // ─────────────────────────────────────────────
  spike: {
    image: null,            // ex: 'assets/images/game/spike.png'
    color: '#5a3010',
  },

  // ─────────────────────────────────────────────
  //  BUT / OBJECTIF FINAL
  // ─────────────────────────────────────────────
  goal: {
    image:      'assets/game_sprites/tintin.webp',       // ex: 'assets/images/game/goal.png'
    color:      '#c8a050',
    colorShine: '#ffe080',
    symbol:     '𓂀',
  },

  // ─────────────────────────────────────────────
  //  FOND
  // ─────────────────────────────────────────────
  background: {
    image:           null,      // ex: 'assets/images/game/background.png'
    color:           '#e8d09a', // couleur parchemin si pas d'image
    showDecorGlyphs: true,      // hiéroglyphes flottants en décor
    decorColor:      '#8a5c2a',
    decorSymbol:     '𓂀',
  },

  // ─────────────────────────────────────────────
  //  UI
  // ─────────────────────────────────────────────
  ui: {
    font:        '"Cinzel", serif',
    color:       '#6b3f10',
    scoreSymbol: '☥',
    coinSymbol:  '🪙',
  },

  // ─────────────────────────────────────────────
  //  SONS (laisser null pour désactiver)
  // ─────────────────────────────────────────────
  sounds: {
    jump: 'assets/game_audio/jump.mpeg',   // ex: 'assets/sounds/jump.mp3'
    coin: 'assets/game_audio/coin.ogg',   // ex: 'assets/sounds/coin.mp3'
    die:  'assets/game_audio/die.mpeg',   // ex: 'assets/sounds/die.mp3'
    win:  'assets/game_audio/win.mpeg',   // ex: 'assets/sounds/win.mp3'
  },
};

// ╔═══════════════════════════════════════════════════════════════╗
// ║   FIN DE LA CONFIGURATION — ne pas modifier en dessous       ║
// ║   sauf pour changer la disposition des niveaux               ║
// ╚═══════════════════════════════════════════════════════════════╝


// ══════════════════════════════
//  CANVAS
// ══════════════════════════════
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  const content = document.getElementById('content');
  if (content) {
    canvas.width  = content.clientWidth;
    canvas.height = content.clientHeight;
  }
}
window.addEventListener('resize', resizeCanvas);

// ══════════════════════════════
//  CHARGEMENT DES IMAGES
// ══════════════════════════════
const IMAGES = {};

function loadImage(key, src) {
  return new Promise(resolve => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload  = () => { IMAGES[key] = img; resolve(img); };
    img.onerror = () => { console.warn(`Image non trouvée : ${src}`); resolve(null); };
    img.src = src;
  });
}

async function loadAllAssets() {
  const A = ASSETS_CONFIG;
  await Promise.all([
    loadImage('player_idle', A.player.idle),
    loadImage('player_run',  A.player.run),
    loadImage('player_jump', A.player.jump),
    loadImage('player_dead', A.player.dead),
    loadImage('platform',    A.platform.texture),
    loadImage('ground',      A.ground.texture),
    loadImage('coin',        A.coin.image),
    loadImage('spike',       A.spike.image),
    loadImage('goal',        A.goal.image),
    loadImage('background',  A.background.image),
    Object.entries(A.characters).map(([key, src]) => 
      loadImage(`char_${key}`, src)
    ),
  ]);
  if (IMAGES['platform']) IMAGES['platform_pattern'] = ctx.createPattern(IMAGES['platform'], 'repeat-x');
  if (IMAGES['ground'])   IMAGES['ground_pattern']   = ctx.createPattern(IMAGES['ground'],   'repeat-x');
}

// ══════════════════════════════
//  SONS
// ══════════════════════════════
const SOUNDS = {};

function loadSound(key, src) {
  if (!src) return;
  const audio = new Audio(src);
  audio.preload = 'auto';
  SOUNDS[key] = audio;
}

function playSound(key) {
  if (!SOUNDS[key]) return;
  const s = SOUNDS[key].cloneNode();
  s.volume = 0.4;
  s.play().catch(() => {});
}

function loadAllSounds() {
  const S = ASSETS_CONFIG.sounds;
  loadSound('jump', S.jump);
  loadSound('coin', S.coin);
  loadSound('die',  S.die);
  loadSound('win',  S.win);
}

// ══════════════════════════════
//  ÉTAT DU JEU
// ══════════════════════════════
let state      = 'playing';
let score      = 0;
let frameCount = 0;

const player = {
  x: 60, y: 0,
  w: ASSETS_CONFIG.player.displayWidth,
  h: ASSETS_CONFIG.player.displayHeight,
  vx: 0, vy: 0,
  onGround:    false,
  facingRight: true,
  jumpCount:   0,
  animFrame:   0,
  currentAnim: 'idle',
};

const cam = { x: 0 };

// ══════════════════════════════
//  ✏️  NIVEAU
//  Modifie les coordonnées ici pour changer la disposition du niveau.
//  x, y = position   w = largeur   h = hauteur
// ══════════════════════════════
const GROUND_Y = () => canvas.height - 50;

const platforms = [
  { x: 0,    y: () => GROUND_Y(), w: 9999, h: 50, isGround: true },
  { x: 250,  y: () => GROUND_Y() - 80,  w: 100, h: 14 },
  { x: 420,  y: () => GROUND_Y() - 150, w: 90,  h: 14 },
  { x: 580,  y: () => GROUND_Y() - 80,  w: 110, h: 14 },
  { x: 750,  y: () => GROUND_Y() - 170, w: 80,  h: 14 },
  { x: 900,  y: () => GROUND_Y() - 100, w: 100, h: 14 },
  { x: 1060, y: () => GROUND_Y() - 180, w: 90,  h: 14 },
  { x: 1220, y: () => GROUND_Y() - 80,  w: 120, h: 14 },
  { x: 1420, y: () => GROUND_Y() - 160, w: 100, h: 14 },
  { x: 1600, y: () => GROUND_Y() - 95,  w: 200, h: 14 },
];

const coins = [
  { x: 275,  y: () => GROUND_Y() - 115, collected: false },
  { x: 450,  y: () => GROUND_Y() - 185, collected: false },
  { x: 610,  y: () => GROUND_Y() - 115, collected: false },
  { x: 780,  y: () => GROUND_Y() - 205, collected: false },
  { x: 930,  y: () => GROUND_Y() - 135, collected: false },
  { x: 1090, y: () => GROUND_Y() - 215, collected: false },
  { x: 1260, y: () => GROUND_Y() - 115, collected: false },
  { x: 1460, y: () => GROUND_Y() - 195, collected: false },
  { x: 1680, y: () => GROUND_Y() - 119, collected: false },
];

const spikes = [
  { x: 180,  y: () => GROUND_Y() - 20, w: 30 },
  { x: 700,  y: () => GROUND_Y() - 20, w: 25 },
  { x: 1000, y: () => GROUND_Y() - 20, w: 35 },
  { x: 1350, y: () => GROUND_Y() - 20, w: 30 },
];

const goal = { x: 1690, y: () => GROUND_Y() - 80, w: 40, h: 80 };

// ══════════════════════════════
//  CONTRÔLES
// ══════════════════════════════
const keys = {};

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && state === 'playing') {
    if (player.onGround || player.jumpCount < 2) {
      player.vy = -13; player.jumpCount++; player.onGround = false;
      playSound('jump');
    }
  }
  if (e.code === 'KeyR') resetGame();
  e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function setupTouchControls() {
  const btnLeft  = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');
  const btnJump  = document.getElementById('btnJump');
  if (!btnLeft) return;
  btnLeft.addEventListener('touchstart',  () => { keys['ArrowLeft']  = true;  }, { passive: true });
  btnLeft.addEventListener('touchend',    () => { keys['ArrowLeft']  = false; });
  btnRight.addEventListener('touchstart', () => { keys['ArrowRight'] = true;  }, { passive: true });
  btnRight.addEventListener('touchend',   () => { keys['ArrowRight'] = false; });
  btnJump.addEventListener('touchstart',  () => {
    if (player.onGround || player.jumpCount < 2) {
      player.vy = -13; player.jumpCount++; player.onGround = false; playSound('jump');
    }
  }, { passive: true });
}

// ══════════════════════════════
//  RESET
// ══════════════════════════════
function resetGame() {
  player.x = 60; player.y = 0; player.vx = 0; player.vy = 0;
  player.onGround = false; player.jumpCount = 0; player.currentAnim = 'idle';
  cam.x = 0; score = 0; state = 'playing';
  coins.forEach(c => c.collected = false);

  showDialogue("", "", () => {
    showDialogue("J'ai trouver ce parchemin qui as l'air très ancien sur le sol...Sa ressemble à un papyrus !", "sunny", () => {
    showDialogue("Je devrais l'apporter à mon ami Tintin, il saurais sûrement quoi en faire...", "sunny") });
  });

}

// ══════════════════════════════
//  PHYSIQUE
// ══════════════════════════════
const GRAVITY  = 0.55;
const SPEED    = 3.5;
const FRICTION = 0.82;

function updatePlayer() {
  if (state !== 'playing') return;

  if (keys['ArrowLeft']  || keys['KeyA']) { player.vx -= 1.2; player.facingRight = false; }
  if (keys['ArrowRight'] || keys['KeyD']) { player.vx += 1.2; player.facingRight = true;  }

  player.vx *= FRICTION;
  player.vx  = Math.max(-SPEED, Math.min(SPEED, player.vx));
  player.vy += GRAVITY;
  player.vy  = Math.min(player.vy, 18);
  player.x  += player.vx;
  player.y  += player.vy;

  player.currentAnim = !player.onGround ? 'jump'
                     : Math.abs(player.vx) > 0.5 ? 'run'
                     : 'idle';

  player.onGround = false;
  for (const p of platforms) {
    const py = typeof p.y === 'function' ? p.y() : p.y;
    const inX = player.x + player.w > p.x && player.x < p.x + p.w;
    const inY = player.y + player.h > py && player.y + player.h < py + p.h + player.vy + 2;
    if (inX && inY && player.vy >= 0) {
      player.y = py - player.h; player.vy = 0; player.onGround = true; player.jumpCount = 0;
    }
  }

  if (player.y > canvas.height + 100) die();

  for (const s of spikes) {
    const sy = typeof s.y === 'function' ? s.y() : s.y;
    if (player.x + player.w > s.x + 4 && player.x < s.x + s.w - 4 && player.y + player.h > sy + 5) die();
  }

  for (const c of coins) {
    if (c.collected) continue;
    const cy = typeof c.y === 'function' ? c.y() : c.y;
    const dx = player.x + player.w / 2 - c.x;
    const dy = player.y + player.h / 2 - cy;
    if (Math.sqrt(dx * dx + dy * dy) < ASSETS_CONFIG.coin.radius + 12) {
      c.collected = true; score += 10; playSound('coin');
    }
  }

  const gy = typeof goal.y === 'function' ? goal.y() : goal.y;
  if (player.x + player.w > goal.x && player.x < goal.x + goal.w && player.y + player.h > gy) {
    state = 'win'; playSound('win');
    showDialogue("Merci beaucoup ! En effet, il s'agit d'un papyrus egyptien très précieux !", "tintin", null, () => {
      showDialogue("Sa place est dans une exposition que tu pourras visiter si tu veut revoir ce trésor historique de plus près !", "tintin");
    });
  }

  const targetCam = player.x - canvas.width * 0.3;
  cam.x += (targetCam - cam.x) * 0.1;
  cam.x  = Math.max(0, cam.x);

  frameCount++;
  const { fps, frameCount: fc } = ASSETS_CONFIG.player.spritesheet;
  player.animFrame = Math.floor(frameCount / (60 / fps)) % fc;
}

function die() { state = 'dead'; player.currentAnim = 'dead'; playSound('die'); }

// ══════════════════════════════
//  DESSIN
// ══════════════════════════════
function drawBackground() {
  const A = ASSETS_CONFIG.background;
  if (IMAGES['background']) {
    ctx.drawImage(IMAGES['background'], 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = A.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(139,92,42,0.12)'; ctx.lineWidth = 1;
    for (let i = 0; i < canvas.height; i += 18) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
  }
  if (A.showDecorGlyphs) {
    ctx.globalAlpha = 0.07;
    ctx.font = '20px serif'; ctx.fillStyle = A.decorColor; ctx.textAlign = 'center';
    for (let i = 0; i < 20; i++) {
      ctx.fillText(A.decorSymbol, ((i * 180) - cam.x * 0.3) % canvas.width, 40 + (i % 3) * 30);
    }
    ctx.globalAlpha = 1;
  }
}

function drawPlatform(p) {
  const py = typeof p.y === 'function' ? p.y() : p.y;
  const px = p.x - cam.x;
  const A  = p.isGround ? ASSETS_CONFIG.ground : ASSETS_CONFIG.platform;

  if (p.isGround) {
    ctx.fillStyle = IMAGES['ground_pattern'] || A.colorMain;
    ctx.fillRect(px, py, p.w, p.h);
    ctx.fillStyle = A.colorTop; ctx.fillRect(px, py, p.w, 6);
    if (!IMAGES['ground_pattern']) {
      ctx.strokeStyle = 'rgba(50,20,0,0.2)'; ctx.lineWidth = 0.5;
      for (let bx = Math.floor(cam.x / 40) * 40; bx < cam.x + canvas.width; bx += 40) {
        ctx.beginPath(); ctx.moveTo(bx - cam.x, py + 6); ctx.lineTo(bx - cam.x, py + p.h); ctx.stroke();
      }
    }
  } else {
    if (IMAGES['platform_pattern']) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, p.w, p.h, 3); ctx.clip();
      ctx.fillStyle = IMAGES['platform_pattern']; ctx.fillRect(px, py, p.w, p.h); ctx.restore();
    } else {
      ctx.fillStyle = A.colorMain; ctx.beginPath(); ctx.roundRect(px, py, p.w, p.h, 3); ctx.fill();
      ctx.fillStyle = A.colorTop;  ctx.fillRect(px + 2, py, p.w - 4, 4);
      ctx.fillStyle = 'rgba(50,20,0,0.2)'; ctx.font = '8px serif'; ctx.textAlign = 'center';
      ctx.fillText('𓂀', px + p.w / 2, py + 10);
    }
  }
}

function drawSpike(s) {
  const sy = typeof s.y === 'function' ? s.y() : s.y;
  const sx = s.x - cam.x;
  if (IMAGES['spike']) {
    ctx.drawImage(IMAGES['spike'], sx, sy - 20, s.w, 20);
  } else {
    const count = Math.floor(s.w / 10);
    ctx.fillStyle = ASSETS_CONFIG.spike.color;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 10, sy + 20); ctx.lineTo(sx + i * 10 + 5, sy); ctx.lineTo(sx + i * 10 + 10, sy + 20);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawCoin(c) {
  if (c.collected) return;
  const cy = typeof c.y === 'function' ? c.y() : c.y;
  const cx = c.x - cam.x;
  const r  = ASSETS_CONFIG.coin.radius;
  if (IMAGES['coin']) {
    ctx.drawImage(IMAGES['coin'], cx - r, cy - r, r * 2, r * 2);
  } else {
    const pulse = Math.sin(frameCount * 0.08 + c.x) * 0.3;
    ctx.beginPath(); ctx.arc(cx, cy, r + pulse, 0, Math.PI * 2);
    ctx.fillStyle = ASSETS_CONFIG.coin.color; ctx.fill();
    ctx.strokeStyle = ASSETS_CONFIG.coin.colorShine; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = ASSETS_CONFIG.coin.colorShine;
    ctx.font = `bold ${r}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ASSETS_CONFIG.coin.symbol, cx, cy);
  }
}

function drawGoal() {
  const gy = typeof goal.y === 'function' ? goal.y() : goal.y;
  const gx = goal.x - cam.x;
  const glow = Math.sin(frameCount * 0.05) * 0.3 + 0.7;
  if (IMAGES['goal']) {
    ctx.globalAlpha = glow; ctx.drawImage(IMAGES['goal'], gx, gy, goal.w, goal.h); ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = `rgba(200,160,80,${glow})`;
    ctx.beginPath(); ctx.roundRect(gx, gy, goal.w, goal.h, 4); ctx.fill();
    ctx.strokeStyle = ASSETS_CONFIG.goal.colorShine; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3b2208'; ctx.font = '24px serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ASSETS_CONFIG.goal.symbol, gx + goal.w / 2, gy + goal.h / 2);
  }
}

function drawPlayer() {
  const px  = player.x - cam.x;
  const py  = player.y;
  const w   = player.w;
  const h   = player.h;
  ctx.save();
  ctx.translate(px + w / 2, py + h / 2);
  ctx.scale(player.facingRight ? 1 : -1, 1);

  const imgKey = `player_${player.currentAnim}`;
  const img    = IMAGES[imgKey] || IMAGES['player_idle'];

  if (ASSETS_CONFIG.useImages && img) {
    if (player.currentAnim === 'run' && IMAGES['player_run']) {
      const ss = ASSETS_CONFIG.player.spritesheet;
      ctx.drawImage(img, player.animFrame * ss.frameWidth, 0, ss.frameWidth, ss.frameHeight, -w/2, -h/2, w, h);
    } else {
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    }
  } else {
    // Dessin CSS de remplacement
    ctx.fillStyle = '#3b1f08';
    ctx.beginPath(); ctx.roundRect(-w/2, -h/2+8, w, h-8, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -h/2+6, 9, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#c8a050';
    ctx.beginPath();
    ctx.moveTo(-9,-h/2-2); ctx.lineTo(9,-h/2-2); ctx.lineTo(11,-h/2+10); ctx.lineTo(-11,-h/2+10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8a050';
    ctx.beginPath(); ctx.arc(4, -h/2+5, 2.5, 0, Math.PI*2); ctx.fill();
    const legSwing = player.onGround ? Math.sin(frameCount * 0.3) * 5 : 0;
    ctx.fillStyle = '#3b1f08';
    ctx.fillRect(-6, h/2-12, 5, 10 + legSwing);
    ctx.fillRect( 2, h/2-12, 5, 10 - legSwing);
  }
  ctx.restore();
}

function drawHUD() {
  const U = ASSETS_CONFIG.ui;
  ctx.fillStyle = U.color; ctx.font = `bold 13px ${U.font}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';  ctx.fillText(`${U.scoreSymbol} ${score}`, 10, 8);
  ctx.textAlign = 'right';
  const collected = coins.filter(c => c.collected).length;
  ctx.fillText(`${collected}/${coins.length} ${U.coinSymbol}`, canvas.width - 10, 8);
}

function drawDeadScreen() {
  ctx.fillStyle = 'rgba(58,31,8,0.75)'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#ffe080'; ctx.font = `bold 22px ${ASSETS_CONFIG.ui.font}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Tu es mort…', canvas.width/2, canvas.height/2 - 20);
  ctx.font = `13px ${ASSETS_CONFIG.ui.font}`; ctx.fillStyle = '#b8893c';
  ctx.fillText('Appuie sur R pour réessayer', canvas.width/2, canvas.height/2 + 14);
}

function drawWinScreen() {
  ctx.fillStyle = 'rgba(200,160,50,0.85)'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#3b2208'; ctx.font = `bold 22px ${ASSETS_CONFIG.ui.font}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('𓂀  Victoire !  𓂀', canvas.width/2, canvas.height/2 - 20);
  ctx.font = `13px ${ASSETS_CONFIG.ui.font}`;
  ctx.fillText(`Score : ${score}`, canvas.width/2, canvas.height/2 + 14);
  ctx.fillText('R pour rejouer',   canvas.width/2, canvas.height/2 + 34);
}

// ══════════════════════════════
//  BOUCLE PRINCIPALE
// ══════════════════════════════
function loop() {
  resizeCanvas();
  updatePlayer();
  drawBackground();
  platforms.forEach(drawPlatform);
  spikes.forEach(drawSpike);
  coins.forEach(drawCoin);
  drawGoal();
  drawPlayer();
  drawHUD();
  if (state === 'dead') drawDeadScreen();
  if (state === 'win')  drawWinScreen();
  drawDialogue();
  requestAnimationFrame(loop);
}

// ══════════════════════════════
//  INIT (appelé par scroll-anim.js)
// ══════════════════════════════
async function initGame() {
  resizeCanvas();
  loadAllSounds();
  await loadAllAssets();
  setupTouchControls();
  resetGame();
  loop();
}

// ══════════════════════════════
//  SYSTÈME DE DIALOGUE
// ══════════════════════════════


const dialogue = {
  active:   false,
  text:     '',
  portrait: null,   // image du personnage
  name:     '',
  letters:  0,      // pour l'effet machine à écrire
  speed:    2,      // lettres affichées par frame
  callback: null,   // fonction appelée quand le dialogue se ferme
};

// ── Ouvre un dialogue ──
// Utilisation : showDialogue('Bonjour !', 'Tintin', imgTintin, () => { ... suite ... });
function showDialogue(text, characterKey = '', callback = null) {
  const characters = {
    tintin: { name: 'Tintin',  portrait: IMAGES['char_tintin'] },
    sunny:  { name: 'Moi',   portrait: IMAGES['char_sunny']  },
    // ajoute ici tes personnages
  };

  const character = characters[characterKey] || { name: characterKey, portrait: null };

  dialogue.active   = true;
  dialogue.text     = text;
  dialogue.name     = character.name;
  dialogue.portrait = character.portrait;
  dialogue.letters  = 0;
  dialogue.callback = callback;
}

// ── Ferme le dialogue ──
function closeDialogue() {
  if (!dialogue.active) return;

  // Si le texte n'est pas encore entièrement affiché → l'affiche d'un coup
  if (dialogue.letters < dialogue.text.length) {
    dialogue.letters = dialogue.text.length;
    return;
  }

  dialogue.active = false;
  if (dialogue.callback) dialogue.callback();
}

// ── Dessine la boîte de dialogue ──
function drawDialogue() {
  if (!dialogue.active) return;

  const boxH       = 110;
  const boxY       = canvas.height - boxH - 10;
  const boxX       = 10;
  const boxW       = canvas.width - 20;
  const portraitW  = 100;  // largeur de l'emplacement portrait
  const padding    = 16;

  // Avance l'effet machine à écrire
  if (dialogue.letters < dialogue.text.length) {
    dialogue.letters = Math.min(dialogue.letters + dialogue.speed, dialogue.text.length);
  }

  // ── Boîte principale ──
  ctx.fillStyle    = 'rgba(240, 220, 170, 0.97)';
  ctx.strokeStyle  = '#8a5c2a';
  ctx.lineWidth    = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();

  // ── Portrait (image ou placeholder) ──
  const portraitX = boxX + padding;
  const portraitY = boxY + padding;
  const portraitH = boxH - padding * 2;

  if (dialogue.portrait) {
    // Image dessinée en preservant les proportions
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(portraitX, portraitY, portraitW, portraitH, 8);
    ctx.clip();
    ctx.drawImage(dialogue.portrait, portraitX, portraitY, portraitW, portraitH);
    ctx.restore();
  } else {
    // Placeholder si pas d'image
    ctx.fillStyle   = 'rgba(138, 92, 42, 0.2)';
    ctx.strokeStyle = '#8a5c2a';
    ctx.lineWidth   = 1.5;
    ctx.beginPath();
    ctx.roundRect(portraitX, portraitY, portraitW, portraitH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle    = '#8a5c2a';
    ctx.font         = '28px serif';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('𓂀', portraitX + portraitW / 2, portraitY + portraitH / 2);
  }

  // ── Nom du personnage ──
  if (dialogue.name) {
    ctx.fillStyle    = '#3b2208';
    ctx.font         = `bold 13px ${ASSETS_CONFIG.ui.font}`;
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(dialogue.name, portraitX + portraitW + padding, boxY + padding);
  }

  // ── Texte avec retour à la ligne automatique ──
  const textX    = portraitX + portraitW + padding;
  const textY    = boxY + padding + (dialogue.name ? 22 : 8);
  const maxWidth = boxW - portraitW - padding * 3;

  ctx.fillStyle    = '#3b2208';
  ctx.font         = `14px ${ASSETS_CONFIG.ui.font}`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';

  // Découpe le texte affiché jusqu'à dialogue.letters
  const visibleText = dialogue.text.slice(0, Math.round(dialogue.letters));
  wrapText(ctx, visibleText, textX, textY, maxWidth, 20);

  // ── Indicateur "appuie pour continuer" (clignote si texte complet) ──
  if (Math.round(dialogue.letters) >= dialogue.text.length) {
    const blink = Math.floor(frameCount / 20) % 2 === 0;
    if (blink) {
      ctx.fillStyle    = '#8a5c2a';
      ctx.font         = '12px serif';
      ctx.textAlign    = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('▼', boxX + boxW - padding, boxY + boxH - padding / 2);
    }
  }
}

// ── Utilitaire : retour à la ligne automatique ──
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line  = '';
  let lineY = y;

  for (const word of words) {
    const testLine  = line + word + ' ';
    const testWidth = ctx.measureText(testLine).width;
    if (testWidth > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, lineY);
      line  = word + ' ';
      lineY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, lineY);
}

canvas.addEventListener('click', () => {
  if (dialogue.active) closeDialogue();
});