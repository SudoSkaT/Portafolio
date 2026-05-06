'use strict';

/* =============================================================
   ASCIIPlasma
   Genera arte ASCII animado tipo plasma.
   ============================================================= */
class ASCIIPlasma {
  constructor(width, height, speed = 0.05) {
    this.width  = width;
    this.height = height;
    this.chars  = ' .:-=+*#%@';
    this.time   = Math.random() * 10;
    this.speed  = speed;
  }

  generate() {
    const lines = [];

    for (let y = 0; y < this.height; y++) {
      let line = '';
      for (let x = 0; x < this.width; x++) {
        const value =
          Math.sin(x / 8.0 + this.time) +
          Math.sin(y / 6.0 + this.time) +
          Math.sin((x + y) / 10.0 + this.time) +
          Math.sin(Math.sqrt(x * x + y * y) / 8.0 + this.time);

        const normalized = (value + 4) / 8;
        const charIndex  = Math.floor(normalized * (this.chars.length - 1));
        line += this.chars[charIndex];
      }
      lines.push(line);
    }

    this.time += this.speed;
    return lines.join('\n');
  }
}

/* =============================================================
   SpatialBackground
   Partículas interactivas sobre el canvas de fondo.
   ============================================================= */
class SpatialBackground {
  constructor(canvas) {
    this.canvas        = canvas;
    this.ctx           = canvas.getContext('2d');
    this.particles     = [];
    this.mousePosition = { x: 0, y: 0 };
    this.animationId   = null;

    this._setupCanvas();
    this._createParticles();
    this._setupEventListeners();
  }

  _setupCanvas() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  _createParticles() {
    const count = Math.floor((this.canvas.width * this.canvas.height) / 12000);

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x:       Math.random() * this.canvas.width,
        y:       Math.random() * this.canvas.height,
        vx:      (Math.random() - 0.5) * 0.4,
        vy:      (Math.random() - 0.5) * 0.4,
        size:    Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.4 + 0.2,
      });
    }
  }

  _updateParticles() {
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > this.canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height)  p.vy *= -1;

      const dx       = this.mousePosition.x - p.x;
      const dy       = this.mousePosition.y - p.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 120) {
        const force = (120 - distance) / 120;
        p.x -= dx * force * 0.015;
        p.y -= dy * force * 0.015;
      }
    });
  }

  _drawParticles() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach(p => {
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(108, 242, 194, ${p.opacity})`;
      this.ctx.fill();
    });

    this._drawConnections();
  }

  _drawConnections() {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);

        if (d < 100) {
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.strokeStyle = `rgba(108, 242, 194, ${0.1 * (1 - d / 100)})`;
          this.ctx.lineWidth   = 0.5;
          this.ctx.stroke();
        }
      }
    }
  }

  _setupEventListeners() {
    window.addEventListener('resize', () => {
      this._setupCanvas();
      this.particles = [];
      this._createParticles();
    });

    window.addEventListener('mousemove', e => {
      this.mousePosition.x = e.clientX;
      this.mousePosition.y = e.clientY;
    });
  }

  start() {
    const loop = () => {
      this._updateParticles();
      this._drawParticles();
      this.animationId = requestAnimationFrame(loop);
    };
    loop();
  }

  stop() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
}

/* =============================================================
   PortfolioController
   Orquesta todos los módulos del portafolio.
   ============================================================= */
class PortfolioController {
  constructor() {
    this.plasmaInstances      = [];
    this.plasmaAnimationId    = null;
    this.spatialBg            = null;
    this.currentCarouselIndex = 0;
    this.motionEnabled        = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._init();
  }

  _init() {
    this._setupPreloader();
    this._setupMotionControl();
    this._setupSpatialBackground();
    this._setupPlasmaOrbs();
    this._setupHeroGlobe();
    this._setupNavigation();
    this._setupCarousel();
    this._setupScrollIndicator();
    this._setupBentoHover();
  }

  /* ----- Preloader ----- */
  _setupPreloader() {
    let progress = 0;
    const preloader    = document.getElementById('preloader');
    const loaderPct    = document.getElementById('loader-percent');

    if (!preloader || !loaderPct) return;

    const interval = setInterval(() => {
      progress += Math.random() * 15;

      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        setTimeout(() => {
          preloader.classList.add('hidden');
          preloader.addEventListener('transitionend', () => preloader.remove(), { once: true });
        }, 300);
      }

      loaderPct.textContent = `${Math.floor(progress)}%`;
    }, 100);
  }

  /* ----- Control de animaciones (accesibilidad) ----- */
  _setupMotionControl() {
    const btn   = document.getElementById('toggle-motion');
    const label = btn ? btn.querySelector('.motion-label') : null;

    if (!btn) return;

    // Sincronizar estado inicial con la preferencia del sistema
    this._applyMotionState(btn, label);

    btn.addEventListener('click', () => {
      this.motionEnabled = !this.motionEnabled;
      this._applyMotionState(btn, label);
      this._applyMotionToBackground();
      this._applyMotionToPlasma();
    });

    // Escuchar cambios del sistema operativo en tiempo real
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
      this.motionEnabled = !e.matches;
      this._applyMotionState(btn, label);
      this._applyMotionToBackground();
      this._applyMotionToPlasma();
    });
  }

  _applyMotionState(btn, label) {
    const active = this.motionEnabled;
    btn.setAttribute('aria-pressed', String(!active)); // pressed = desactivado
    btn.setAttribute('aria-label', active ? 'Desactivar animaciones' : 'Activar animaciones');
    if (label) label.textContent = active ? 'Animaciones activas' : 'Animaciones desactivadas';
    document.documentElement.classList.toggle('reduce-motion', !active);
  }

  _applyMotionToBackground() {
    if (!this.spatialBg) return;
    if (this.motionEnabled) {
      this.spatialBg.start();
    } else {
      this.spatialBg.stop();
      this.spatialBg.ctx.clearRect(0, 0, this.spatialBg.canvas.width, this.spatialBg.canvas.height);
    }
  }

  _applyMotionToPlasma() {
    if (this.motionEnabled) {
      this._animatePlasma();
    } else {
      if (this.plasmaAnimationId !== null) {
        cancelAnimationFrame(this.plasmaAnimationId);
        this.plasmaAnimationId = null;
      }
    }
  }

  /* ----- Fondo de partículas ----- */
  _setupSpatialBackground() {
    const canvas = document.getElementById('spatial-bg');
    if (!canvas) return;

    this.spatialBg = new SpatialBackground(canvas);

    if (this.motionEnabled) {
      this.spatialBg.start();
    }
  }

  /* ----- Orbs de plasma ASCII ----- */
  _setupPlasmaOrbs() {
    const orbConfigs = [
      { id: 'plasma-separator-1', width: 225, height: 120, speed: 0.050 },
      { id: 'plasma-separator-2', width: 150, height: 70,  speed: 0.070 },
    ];

    orbConfigs.forEach(cfg => {
      const el = document.getElementById(cfg.id);
      if (!el) return;
      const plasma = new ASCIIPlasma(cfg.width, cfg.height, cfg.speed);
      this.plasmaInstances.push({ plasma, element: el });
    });

    if (this.motionEnabled) {
      this._animatePlasma();
    }
  }

  _animatePlasma() {
    this.plasmaInstances.forEach(({ plasma, element }) => {
      element.textContent = plasma.generate();
    });
    this.plasmaAnimationId = requestAnimationFrame(() => this._animatePlasma());
  }

  /* ----- ASCII Hero rotativo ----- */
_setupHeroGlobe() {
  const svg = d3.select('#hero-globe');
  if (!svg.node()) return;

  const width = 500;
  const height = 500;

  svg.attr('viewBox', `0 0 ${width} ${height}`);

  const projection = d3.geoOrthographic()
    .scale(220)
    .translate([width / 2, height / 2])
    .clipAngle(90);

  const path = d3.geoPath(projection);

  const g = svg.append('g');

  // esfera base
  g.append('path')
    .datum({ type: 'Sphere' })
    .attr('d', path)
    .attr('fill', 'var(--md-sys-color-surface)')
    .attr('stroke', 'var(--md-sys-color-primary)')
    .attr('stroke-width', 1);

  d3.json('https://unpkg.com/world-atlas@2/countries-110m.json')
    .then(world => {
      const countries = topojson.feature(world, world.objects.countries);

      g.append('path')
        .datum(countries)
        .attr('d', path)
        .attr('fill', 'var(--md-sys-color-primary)')
        .attr('opacity', 0.2)
        .attr('stroke', 'var(--md-sys-color-primary)')
        .attr('stroke-width', 0.5);

      enableDrag();
    });

    function enableDrag() {
    const sensitivity = 75;

    svg.call(
      d3.drag()
        .on('drag', (event) => {
          const rotate = projection.rotate();
          const k = sensitivity / projection.scale();

          projection.rotate([
            rotate[0] + event.dx * k,
            rotate[1] - event.dy * k
          ]);

          g.selectAll('path').attr('d', path);
        })
    );
  }


    let currentFrame = 0;

    const rotate = () => {
      heroASCII.textContent = frames[currentFrame];
      currentFrame = (currentFrame + 1) % frames.length;
    };

    rotate();

    if (this.motionEnabled) {
      setInterval(rotate, 4000);
    }
  }

  /* ----- Navegación ----- */
  _setupNavigation() {
    const hamburger = document.getElementById('hamburger');
    const nav       = document.getElementById('nav');

    if (!hamburger || !nav) return;

    const setExpanded = open => {
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      hamburger.classList.toggle('active', open);
      nav.classList.toggle('active', open);
      
      if (open) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    hamburger.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      setExpanded(!isOpen);
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setExpanded(false));
    });

    document.addEventListener('click', e => {
      if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
        setExpanded(false);
      }
    });

    nav.addEventListener('click', e => {
      if (e.target === nav) {
        setExpanded(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
        setExpanded(false);
        hamburger.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        setExpanded(false);
      }
    });
  }

  /* ----- Carrusel ----- */
  _setupCarousel() {
    const track   = document.getElementById('carousel-track');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');

    if (!track || !prevBtn || !nextBtn) return;

    const images      = track.querySelectorAll('img');
    const totalImages = images.length;
    let touchStartX = 0;
    let touchEndX = 0;

    const update = () => {
      const offset = -this.currentCarouselIndex * 100;
      track.style.transform = `translateX(${offset}%)`;

      images.forEach((img, i) => {
        img.setAttribute('aria-hidden', String(i !== this.currentCarouselIndex));
      });
    };

    const handleSwipe = () => {
      const swipeThreshold = 50;
      if (touchEndX - touchStartX > swipeThreshold) {
        this.currentCarouselIndex = (this.currentCarouselIndex - 1 + totalImages) % totalImages;
        update();
      } else if (touchStartX - touchEndX > swipeThreshold) {
        this.currentCarouselIndex = (this.currentCarouselIndex + 1) % totalImages;
        update();
      }
    };

    track.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    prevBtn.addEventListener('click', () => {
      this.currentCarouselIndex = (this.currentCarouselIndex - 1 + totalImages) % totalImages;
      update();
    });

    nextBtn.addEventListener('click', () => {
      this.currentCarouselIndex = (this.currentCarouselIndex + 1) % totalImages;
      update();
    });

    if (this.motionEnabled) {
      setInterval(() => {
        this.currentCarouselIndex = (this.currentCarouselIndex + 1) % totalImages;
        update();
      }, 5000);
    }

    update();
  }

  /* ----- Indicador de scroll ----- */
  _setupScrollIndicator() {
    const indicator = document.querySelector('.scroll-indicator');
    if (!indicator) return;

    const scrollDown = () => {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    };

    indicator.addEventListener('click',   scrollDown);
    indicator.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollDown();
      }
    });
  }

  /* ----- Hover en tarjetas bento ----- */
  _setupBentoHover() {
    document.querySelectorAll('.bento').forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.background = 'rgba(255, 255, 255, 0.06)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.background = 'rgba(255, 255, 255, 0.03)';
      });
    });
  }
}

/* =============================================================
   Inicialización
   ============================================================= */
document.addEventListener('DOMContentLoaded', () => {
  new PortfolioController();
});