'use strict';

const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#site-nav');

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir navegación');
    navigation.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Abrir navegación' : 'Cerrar navegación');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });

  window.matchMedia('(min-width: 641px)').addEventListener('change', closeMenu);
}

const scenes = {
  desktop: [
    { file: 'introTF.png', title: 'La sesión comienza', kicker: 'DESKTOP / BOOT', path: '~/tunefold/desktop', alt: 'Pantalla inicial de TuneFold en la terminal', description: 'La interfaz TUI presenta el espacio de escucha y deja a la vista que la terminal también puede ser un lugar habitable.' },
    { file: 'SearchTF.png', title: 'Encontrar el siguiente sonido', kicker: 'DESKTOP / DISCOVERY', path: '~/tunefold/search', alt: 'Búsqueda y resultados de música en TuneFold para escritorio', description: 'La búsqueda acerca catálogo y reproducción: una interacción breve que exige coordinar proveedores y mantener la interfaz legible.' },
    { file: 'PlayingTF.png', title: 'La música toma el primer plano', kicker: 'DESKTOP / PLAYBACK', path: '~/tunefold/playback', alt: 'Vista de reproducción de TuneFold con controles y visualización', description: 'El estado de reproducción convive con controles y visualización. Aquí la señal deja de ser solo datos y se vuelve parte de la interfaz.' },
    { file: 'Lyrics_RecommendTF.png', title: 'Escuchar también es explorar', kicker: 'DESKTOP / CONTEXT', path: '~/tunefold/lyrics', alt: 'Vista de letras y recomendaciones de TuneFold', description: 'Letras y recomendaciones amplían el contexto de escucha. La escena conecta contenido, proveedor y una presentación que acompaña la canción.' }
  ],
  android: [
    { file: 'AndrdIntroTF.jpg', title: 'El mismo proyecto, en la palma', kicker: 'ANDROID / HOME', path: '~/tunefold/android/home', alt: 'Pantalla principal de TuneFold en Android', description: 'La experiencia móvil traduce el proyecto a una pantalla táctil, conservando el foco en descubrir música y volver rápido a lo que suena.' },
    { file: 'AndrdL1K3DTF.jpg', title: 'Una biblioteca que recuerda', kicker: 'ANDROID / LIBRARY', path: '~/tunefold/android/library', alt: 'Biblioteca de música de TuneFold en Android', description: 'La colección y las listas guardadas convierten la exploración en una relación continua con la música, más allá de una búsqueda aislada.' },
    { file: 'AndrdDwnldTF.jpg', title: 'Preparar la escucha', kicker: 'ANDROID / DOWNLOADS', path: '~/tunefold/android/downloads', alt: 'Pantalla de descargas de TuneFold en Android', description: 'La vista de descargas presenta el escenario offline y sus controles como parte del flujo móvil.' },
    { file: 'AndrdSttngsTF.jpg', title: 'Ajustar el espacio propio', kicker: 'ANDROID / SETTINGS', path: '~/tunefold/android/settings', alt: 'Ajustes y selección de tema en TuneFold para Android', description: 'Los ajustes y temas muestran atención al entorno personal: una aplicación también se reconoce en los detalles que deja elegir.' },
    { file: 'TFisJstBttr.jpg', title: 'La canción ya está sonando', kicker: 'ANDROID / NOW PLAYING', path: '~/tunefold/android/player', alt: 'Reproductor musical de TuneFold en Android', description: 'La vista de reproducción concentra portada, progreso y controles en una escena diseñada para acompañar la escucha.' },
    { file: 'OfflnAndRdioSngs.jpg', title: 'Seguir escuchando sin conexión', kicker: 'ANDROID / OFFLINE', path: '~/tunefold/android/offline', alt: 'Música guardada y disponible sin conexión en TuneFold', description: 'La biblioteca offline plantea una pregunta de producto y de sistema: cómo hacer que la música siga disponible cuando la red desaparece.' },
    { file: 'AndUseTF.jpg', title: 'Una búsqueda que cruza servicios', kicker: 'ANDROID / PROVIDERS', path: '~/tunefold/android/providers', alt: 'Interfaz móvil de TuneFold durante una búsqueda de música', description: 'La escena muestra el paso entre una intención de búsqueda y las fuentes de contenido, el punto donde la integración con providers se vuelve experiencia.' },
    { file: 'FrstIntrctnYT.jpg', title: 'El recorrido continúa afuera', kicker: 'ANDROID / EXTERNAL SOURCE', path: '~/tunefold/android/source', alt: 'Flujo de TuneFold junto a contenido de YouTube', description: 'Una escena del flujo con una fuente externa. YouTube se mantiene como integración opcional, sujeta a las limitaciones que documenta el proyecto.' },
    { file: 'BttrCpyLnk.jpg', title: 'Resolver el enlace, volver a la música', kicker: 'ANDROID / LINK HANDOFF', path: '~/tunefold/android/link', alt: 'Flujo móvil de TuneFold al abrir un enlace de música', description: 'El manejo de enlaces conecta el contenido encontrado con el reproductor; la experiencia depende de interpretar y resolver correctamente la fuente.' },
    { file: 'beFree.jpg', title: 'La escucha cabe en el día a día', kicker: 'ANDROID / BACKGROUND', path: '~/tunefold/android/background', alt: 'Controles de reproducción de TuneFold en una notificación de Android', description: 'Los controles del sistema llevan la reproducción más allá de la pantalla de la app y muestran el papel del runtime en segundo plano.' }
  ]
};

const exhibit = document.querySelector('#tunefold-exhibit');
if (exhibit) {
  const image = exhibit.querySelector('#scene-image');
  const tabs = [...exhibit.querySelectorAll('[role="tab"]')];
  const dots = exhibit.querySelector('#scene-dots');
  let platform = 'desktop';
  let index = 0;
  const drawScene = () => {
    const scene = scenes[platform][index];
    image.classList.add('is-changing');
    image.onload = () => image.classList.remove('is-changing');
    image.src = `assets/img/${scene.file}`;
    image.alt = scene.alt;
    exhibit.querySelector('#scene-title').textContent = scene.title;
    exhibit.querySelector('#scene-kicker').textContent = scene.kicker;
    exhibit.querySelector('#scene-path').textContent = scene.path;
    exhibit.querySelector('#scene-description').textContent = scene.description;
    exhibit.querySelector('#scene-index').textContent = `FRAME ${String(index + 1).padStart(2, '0')}`;
    exhibit.querySelector('#exhibit-counter').textContent = `${String(index + 1).padStart(2, '0')} / ${String(scenes[platform].length).padStart(2, '0')}`;
    exhibit.querySelector('#exhibit-scene').setAttribute('aria-labelledby', `tab-${platform}`);
    dots.replaceChildren(...scenes[platform].map((_, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Ir a escena ${i + 1}`);
      button.setAttribute('aria-current', String(i === index));
      button.addEventListener('click', () => { index = i; drawScene(); });
      return button;
    }));
  };
  const changeScene = amount => { index = (index + amount + scenes[platform].length) % scenes[platform].length; drawScene(); };
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      platform = tab.dataset.platform;
      index = 0;
      tabs.forEach(item => { const active = item === tab; item.setAttribute('aria-selected', String(active)); item.tabIndex = active ? 0 : -1; });
      drawScene();
    });
    tab.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const next = tabs[(tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); next.click();
      }
    });
  });
  exhibit.querySelector('#scene-prev').addEventListener('click', () => changeScene(-1));
  exhibit.querySelector('#scene-next').addEventListener('click', () => changeScene(1));
  drawScene();
}
