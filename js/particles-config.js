/* ═══════════════════════════════════════════════════════
   VOLTTECH — particles-config.js
   Builds and manages particles.js for dark / light themes
═══════════════════════════════════════════════════════ */

function buildParticlesConfig(theme) {
  const isDark = theme === 'dark';
  return {
    particles: {
      number: {
        value: isDark ? 110 : 85,
        density: { enable: true, value_area: 800 }
      },
      color: {
        value: isDark ? '#00d4ff' : '#1040b8'
      },
      shape: { type: 'circle' },
      opacity: {
        value: isDark ? 0.45 : 0.55,
        random: true,
        anim: { enable: true, speed: 0.6, opacity_min: 0.12, sync: false }
      },
      size: {
        value: isDark ? 3.5 : 3,
        random: true,
        anim: { enable: false }
      },
      line_linked: {
        enable: true,
        distance: 150,
        color: isDark ? '#00d4ff' : '#d4920a',
        opacity: isDark ? 0.30 : 0.35,
        width: isDark ? 1.2 : 1.1
      },
      move: {
        enable: true,
        speed: isDark ? 1.0 : 0.75,
        direction: 'none',
        random: true,
        straight: false,
        out_mode: 'out',
        bounce: false,
        attract: { enable: false }
      }
    },
    interactivity: {
      detect_on: 'canvas',
      events: {
        onhover: { enable: true, mode: 'grab' },
        onclick: { enable: true, mode: 'push' },
        resize: true
      },
      modes: {
        grab: {
          distance: 180,
          line_linked: { opacity: isDark ? 0.65 : 0.70 }
        },
        push: { particles_nb: 4 },
        repulse: { distance: 180, duration: 0.4 }
      }
    },
    retina_detect: true
  };
}

function destroyParticles() {
  if (window.pJSDom && window.pJSDom.length > 0) {
    window.pJSDom[0].pJS.fn.vendors.destroypJS();
    window.pJSDom = [];
  }
}

function initParticles(theme) {
  destroyParticles();
  const t = theme || document.documentElement.getAttribute('data-theme') || 'dark';
  particlesJS('particles-js', buildParticlesConfig(t));
}
