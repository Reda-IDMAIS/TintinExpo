document.addEventListener('DOMContentLoaded', () => {

// ═══════════════════════════════════════════
//  SCROLL-ANIM.JS — Parchemin interactif
// ═══════════════════════════════════════════

const parchmentBody = document.getElementById('parchmentBody');
const content       = document.getElementById('content');

// ── Hauteur max du parchemin déroulé ──
const MAX_HEIGHT  = 1920;
const SCROLL_ZONE = window.innerHeight * 1.5;

// ── État global ──
let parchmentFolded  = false; // true quand le parchemin est replié
let gameStarted      = false; // true quand le jeu est lancé

// ═══════════════════════════════════════════
//  1. DÉROULEMENT AU SCROLL (comportement existant)
// ═══════════════════════════════════════════
function update() {
  // Ne pas interférer si le parchemin est déjà replié
  if (parchmentFolded) return;

  const progress = Math.min(window.scrollY / SCROLL_ZONE, 1);
  const h = Math.round(progress * MAX_HEIGHT);
  parchmentBody.style.height = h + 'px';

  // Affiche le contenu (menu) une fois suffisamment déroulé
  if (progress > 0.20) content.classList.add('visible');
  else                  content.classList.remove('visible');

}

window.addEventListener('scroll', update, { passive: true });
update();

// ═══════════════════════════════════════════
//  2. MENU — Boutons "Get your tickets" & "Play the game"
// ═══════════════════════════════════════════
const btnTickets = document.getElementById('btn-tickets');
const btnPlay    = document.getElementById('btn-play');
const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');


if (btnPlay) {
  btnPlay.addEventListener('click', () => {
    if (gameStarted) return;
    gameStarted = true;

    // Cache le menu, affiche le canvas
    menuScreen.style.transition = 'opacity 0.4s ease';
    menuScreen.style.opacity    = '0';

    setTimeout(() => {
      menuScreen.style.display = 'none';
      gameScreen.style.display = 'block';

      // Légère animation d'apparition du jeu
      gameScreen.style.opacity    = '0';
      gameScreen.style.transition = 'opacity 0.4s ease';
      requestAnimationFrame(() => {
        gameScreen.style.opacity = '1';
      });

      // Lance le jeu (game.js doit être chargé après scroll-anim.js)
      if (typeof initGame === 'function') {
        initGame();
      }
    }, 400);
  });
}

// ═══════════════════════════════════════════
function replierParchemin() {
  parchmentFolded = true;
  const wrapper = document.querySelector('.scroll-wrapper');
  const scene   = document.querySelector('.scene');


  // Animation : le parchemin remonte et disparaît
  wrapper.style.transition = 'transform 1.2s ease-in-out, opacity 0.8s ease-in-out';
  wrapper.style.transform  = 'translateY(-110%) translateX(-50%)';
  wrapper.style.opacity    = '0';

  // Une fois l'animation terminée, libère le scroll normal
  setTimeout(() => {
    wrapper.style.display    = 'none';
    scene.style.position     = 'relative'; // sort du sticky
    scene.style.height       = '0';
    scene.style.overflow     = 'visible';
  }, 1200);
}

});