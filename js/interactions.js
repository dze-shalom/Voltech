/* ═══════════════════════════════════════════════════════
   VOLTTECH — interactions.js
   - Service modals (Learn More)
   - EmailJS contact form
   - WhatsApp deep links
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const WA_NUMBER = '237650218174';

  function waLink(msg) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  /* ════════════════════════════════════════════════════
     SERVICE DATA
  ════════════════════════════════════════════════════ */
  const SERVICES = {
    domestic: {
      tag: 'Residential',
      title: 'Domestic Installation',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      desc: 'We provide complete residential electrical installations tailored to your home. Every job is carried out by certified engineers to meet Cameroonian electrical standards, ensuring long-term safety and reliability.',
      items: [
        'Full house rewiring and new-build electrical installation',
        'Consumer unit (fuse board) upgrades and replacements',
        'Lighting circuit installation — LED, recessed, and outdoor',
        'Socket and switch upgrades throughout the property',
        'Earthing and bonding to current regulations',
        'Electrical Installation Condition Report (EICR)',
        'Smart home-ready wiring and data cabling',
        'Certificate of completion on every job',
      ],
      waMsg: "Hi VoltTech, I'm interested in a Domestic Installation for my home. Can you give me more details and a quote?",
    },
    commercial: {
      tag: 'Commercial & Industrial',
      title: 'Commercial Installation',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
      desc: 'From small offices to large industrial facilities, VoltTech designs and installs robust electrical infrastructure that scales with your business. We specialise in three-phase systems, large distribution boards, and compliance certification.',
      items: [
        'Three-phase supply installation and metering',
        'Main and sub distribution board design and installation',
        'Industrial machinery and equipment power supply',
        'Office fit-out electrical works — lighting, data, sockets',
        'Retail and hospitality electrical installation',
        'Emergency lighting and fire alarm integration',
        'Power factor correction and energy efficiency consulting',
        'Full compliance certification and documentation',
      ],
      waMsg: "Hi VoltTech, I need a Commercial Electrical Installation for my business. Can we discuss the scope and pricing?",
    },
    solar: {
      tag: 'Renewable Energy',
      title: 'Solar System Sizing & Installation',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
      desc: 'We design and install custom solar PV systems for homes and businesses across Cameroon. Our renewable energy team conducts a full site energy audit before sizing your system, ensuring maximum output and minimum payback period.',
      items: [
        'Site energy audit and load analysis',
        'Custom system design — grid-tied, off-grid, or hybrid',
        'High-efficiency monocrystalline solar panel installation',
        'Inverter installation and configuration (string & hybrid)',
        'Battery storage systems for backup and off-grid use',
        'Roof mounting structure fabrication and installation',
        'Solar charge controller setup and programming',
        'Net metering and grid-connection paperwork support',
        'System monitoring app setup for real-time data',
      ],
      waMsg: "Hi VoltTech, I'm interested in a Solar System for my property. Can you help me with sizing and a quote?",
    },
    cctv: {
      tag: 'Security Systems',
      title: 'Camera Installation (CCTV)',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
      desc: 'Protect your home or business with a professionally installed CCTV and IP camera system. We handle everything from camera placement planning to cable routing, NVR setup, and remote mobile viewing configuration.',
      items: [
        'Site security survey and camera placement plan',
        'HD and 4K IP camera installation (indoor and outdoor)',
        'Analogue CCTV and NVR/DVR system installation',
        'Professional cable routing — concealed where required',
        'Night vision and IR camera configuration',
        'Remote viewing setup on smartphone and computer',
        'Motion detection and alert configuration',
        'PTZ (pan-tilt-zoom) camera installation and control',
        'Existing system expansion and upgrades',
      ],
      waMsg: "Hi VoltTech, I need a CCTV / Camera Installation. Can you come for a site survey and give me a quote?",
    },
    maintenance: {
      tag: 'Ongoing Support',
      title: 'Electrical Maintenance',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
      desc: 'Electrical faults don\'t wait for a convenient time. VoltTech offers both scheduled preventive maintenance and rapid-response emergency callouts across Cameroon, keeping your home or business running safely at all times.',
      items: [
        'Emergency fault finding and repair — rapid response',
        'Scheduled preventive maintenance plans',
        'Electrical Installation Condition Report (EICR / PAT)',
        'Thermal imaging inspections to identify hidden faults',
        'Circuit breaker and RCD testing and replacement',
        'Generator maintenance and electrical testing',
        'Switchboard and distribution board servicing',
        'Annual maintenance contracts for commercial clients',
      ],
      waMsg: "Hi VoltTech, I have an electrical maintenance issue I need help with. Can you assist?",
    },
    starlink: {
      tag: 'Connectivity',
      title: 'Starlink Network Installation',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
      desc: 'Starlink brings high-speed internet to anywhere in Cameroon — including remote and rural areas. VoltTech handles the full installation: dish alignment, cable routing, power supply, and indoor network setup, so you\'re online from day one.',
      items: [
        'Optimal site survey for clear sky-view alignment',
        'Professional dish mounting — roof, wall, or pole',
        'Cable routing and weatherproof entry point installation',
        'Starlink router setup and network configuration',
        'Wi-Fi range extension for large homes and offices',
        'PoE and power supply installation for the dish',
        'Obstruction analysis and mast fabrication if required',
        'Post-installation speed testing and configuration',
        'Ongoing support and troubleshooting',
      ],
      waMsg: "Hi VoltTech, I'm interested in a Starlink installation. Can you come assess my property and give me a quote?",
    },
  };

  /* ════════════════════════════════════════════════════
     SERVICE MODAL
  ════════════════════════════════════════════════════ */
  const overlay   = document.getElementById('modal-overlay');
  const modalIcon = document.getElementById('modalIcon');
  const modalTag  = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc  = document.getElementById('modalDesc');
  const modalItems = document.getElementById('modalItems');
  const modalWa    = document.getElementById('modalWa');
  const modalClose = document.getElementById('modalClose');
  const modalQuote = document.getElementById('modalQuote');

  function openModal(key) {
    const s = SERVICES[key];
    if (!s) return;
    modalIcon.innerHTML  = s.icon;
    modalTag.textContent  = s.tag;
    modalTitle.textContent = s.title;
    modalDesc.textContent  = s.desc;
    modalItems.innerHTML   = s.items
      .map(i => `<div class="svc-modal-item">${i}</div>`)
      .join('');
    modalWa.href = waLink(s.waMsg);
    modalQuote.onclick = () => {
      closeModal();
      setTimeout(() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }), 200);
    };
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* Click on any svc-card or its Learn More link */
  document.querySelectorAll('.svc-card').forEach(card => {
    card.addEventListener('click', (e) => {
      const key = card.dataset.service;
      if (key) openModal(key);
    });
    /* make cards feel clickable */
    card.style.cursor = 'pointer';
  });

  modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ════════════════════════════════════════════════════
     EMAILJS CONTACT FORM
     ► Sign up free at https://emailjs.com
     ► Create a service, template, and paste IDs below
  ════════════════════════════════════════════════════ */
  const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';   // ← replace after signing up
  const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // ← e.g. 'service_volttech'
  const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // ← e.g. 'template_contact'

  // Initialise EmailJS
  if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  const submitBtn    = document.getElementById('formSubmitBtn');
  const formSuccess  = document.getElementById('formSuccess');
  const formError    = document.getElementById('formError');

  function getField(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function buildWhatsAppFallback() {
    const name     = getField('f-name');
    const phone    = getField('f-phone');
    const service  = getField('f-service');
    const location = getField('f-location');
    const message  = getField('f-message');
    const msg = `Hi VoltTech!%0A%0A*Name:* ${name}%0A*Phone:* ${phone}%0A*Service:* ${service}%0A*Location:* ${location}%0A%0A*Details:*%0A${message}`;
    return `https://wa.me/${WA_NUMBER}?text=${msg}`;
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      /* Basic validation */
      const name    = getField('f-name');
      const email   = getField('f-email');
      const service = getField('f-service');
      const message = getField('f-message');

      if (!name || !service) {
        formError.textContent = '⚠ Please fill in your name and select a service.';
        formError.className   = 'form-feedback error show';
        setTimeout(() => formError.classList.remove('show'), 4000);
        return;
      }

      /* If EmailJS not configured, fall back to WhatsApp */
      if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY' || typeof emailjs === 'undefined') {
        window.open(buildWhatsAppFallback(), '_blank');
        formSuccess.textContent = '✓ Opening WhatsApp with your message pre-filled!';
        formSuccess.className   = 'form-feedback success show';
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
        return;
      }

      /* Send via EmailJS */
      submitBtn.classList.add('loading');
      submitBtn.textContent = 'Sending';
      formError.classList.remove('show');
      formSuccess.classList.remove('show');

      try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          from_name:    getField('f-name'),
          from_phone:   getField('f-phone'),
          from_email:   getField('f-email'),
          service:      getField('f-service'),
          location:     getField('f-location'),
          message:      getField('f-message'),
          reply_to:     getField('f-email'),
        });

        formSuccess.className = 'form-feedback success show';
        /* Clear form */
        ['f-name','f-phone','f-email','f-service','f-location','f-message'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = '';
        });
      } catch (err) {
        console.error('EmailJS error:', err);
        /* On failure, offer WhatsApp as fallback */
        formError.innerHTML = `Something went wrong. <a href="${buildWhatsAppFallback()}" target="_blank" style="color:inherit;text-decoration:underline">Send via WhatsApp instead →</a>`;
        formError.className = 'form-feedback error show';
      } finally {
        submitBtn.classList.remove('loading');
        submitBtn.textContent = 'Send Message';
      }
    });
  }

  /* ════════════════════════════════════════════════════
     "GET A QUOTE" / CTA BUTTONS → pre-fill WhatsApp
  ════════════════════════════════════════════════════ */
  /* "Request a Free Quote" CTA band button */
  document.querySelectorAll('[data-scroll="contact"]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

})();
