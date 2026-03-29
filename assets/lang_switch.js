// ════════════════════════════════════════
    //  DICTIONNAIRE DE TRADUCTIONS
    // ════════════════════════════════════════
    const translations = {
        fr: {
            "Date": "Vendredi 12h - 20h /  Samedi 10h - 19h Du 3 au 4 Avril 2026 à Champs sur Marne",
            "PlayTheGame" : "Lancer le jeu",
            "GetYourTickets" : "Réserver ma place",
            "FlavorText1" : "UNE AVENTURE A TRAVERS LES AGES...",
            "ParaphFlavorText1" : "Remontons le temps jusqu’en 1934 ! Une expédition pour se souvenir des légendes du passé !",
            "FlavorText2" : "...ENTRE RÉALITÉ ET MYTHES",
            "ParaphFlavorText2" : "Vendredi de 12h à 20h -  Samedi de 10h à 19h Du 3 Avril au 4 Avril 2026 à Champs sur Marne",
            "Gallery" : "LA GALERIE DU PHARAON",
          
        },
        en: {
          "Date": "Friday 12h - 20h /  Saturday 10h - 19h From 3th to 4th April 2026 at Champs sur Marne",
          "PlayTheGame" : "Play the game",
          "GetYourTickets" : "Get your tickets",
          "FlavorText1" : "AN ADVENTURE THROUGHOUT  THE AGES...",
          "ParaphFlavorText1" : "Let’s rewind to 1934 ! An expedition to remember  legends of a forgotten past !",
          "FlavorText2" : "...BETWEEN REALITY AND MYTHS",
          "ParaphFlavorText2" : "Friday 12h - 20h /  Saturday 10h - 19h From 3th to 4th April 2026 at Champs sur Marne",
          "Gallery" : "PHARAOH’S ARCHIVES",
        }
      };
  
      // ════════════════════════════════════════
      //  LANGUE ACTIVE (par défaut : français)
      // ════════════════════════════════════════
      let currentLang = 'fr';

function toggleLang() {
  // On bascule vers l'autre langue
  currentLang = currentLang === 'fr' ? 'en' : 'fr';
  
  // On met à jour le texte du bouton (affiche la langue OPPOSÉE)
  document.getElementById('lang-btn').textContent = currentLang === 'fr' ? 'ENG' : 'FRA';
  
  // ... ton code pour changer les textes de la page

  
        // 3. Animer le remplacement de texte
        const elements = document.querySelectorAll('[data-i18n]');
  
        // Phase 1 : fondu sortant
        elements.forEach(el => el.classList.add('fading'));
  
        setTimeout(() => {
          // Phase 2 : changer le texte
          elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[currentLang][key] !== undefined) {
                el.textContent = translations[currentLang][key];
              }
          });
  
          // Phase 3 : fondu entrant
          elements.forEach(el => el.classList.remove('fading'));
        }, 300); // correspond à la durée de transition CSS 
      }
  
      // ════════════════════════════════════════
      //  INITIALISATION AU CHARGEMENT
      // ════════════════════════════════════════
      document.addEventListener('DOMContentLoaded', () => {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
          const key = el.getAttribute('data-i18n');
          if (translations[currentLang][key] !== undefined) {
            el.textContent = translations[currentLang][key];
          }
        });
      });