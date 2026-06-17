/**
 * script.js — Velour Fine Dining
 * Features: loader, sticky nav, mobile menu, scroll reveal,
 *           menu category filter, form validation, back-to-top,
 *           smooth scrolling, active nav highlight
 */

'use strict';

/* ── tiny helpers ──────────────────────────────────────────────── */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];


/* ══════════════════════════════════════════════════════════════
   1. LOADER — hide after page is ready (min 1.3s for brand feel)
══════════════════════════════════════════════════════════════ */
(() => {
  const loader = $('#loader');
  if (!loader) return;

  const minWait = new Promise(r => setTimeout(r, 1300));
  const loaded  = new Promise(r => {
    if (document.readyState === 'complete') r();
    else window.addEventListener('load', r);
  });

  Promise.all([minWait, loaded]).then(() => loader.classList.add('out'));
})();


/* ══════════════════════════════════════════════════════════════
   2. STICKY HEADER — adds .scrolled class after scroll
══════════════════════════════════════════════════════════════ */
const initHeader = () => {
  const header = $('#header');
  if (!header) return;

  const update = () => header.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', update, { passive: true });
  update();
};


/* ══════════════════════════════════════════════════════════════
   3. ACTIVE NAV LINK — highlights section in view
══════════════════════════════════════════════════════════════ */
const initActiveNav = () => {
  const navItems = $$('.nav-item');
  const sections = $$('section[id]');

  const update = () => {
    const y = window.scrollY + 100;
    sections.forEach(sec => {
      if (y >= sec.offsetTop && y < sec.offsetTop + sec.offsetHeight) {
        navItems.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${sec.id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
};


/* ══════════════════════════════════════════════════════════════
   4. MOBILE MENU TOGGLE
══════════════════════════════════════════════════════════════ */
const initMobileMenu = () => {
  const toggle  = $('#navToggle');
  const navList = $('#navList');
  if (!toggle || !navList) return;

  toggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    toggle.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  $$('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && !navList.contains(e.target)) {
      navList.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
};


/* ══════════════════════════════════════════════════════════════
   5. SMOOTH SCROLL — accounts for fixed navbar height
══════════════════════════════════════════════════════════════ */
const initSmoothScroll = () => {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10
      ) || 72;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - navH,
        behavior: 'smooth'
      });
    });
  });
};


/* ══════════════════════════════════════════════════════════════
   6. SCROLL REVEAL — IntersectionObserver fade-up
══════════════════════════════════════════════════════════════ */
const initScrollReveal = () => {
  const els = $$('.fade-up');
  if (!els.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Stagger children in groups
  const groups = $$('.about-pillars, .chef-awards, .info-list, .hero-actions');
  groups.forEach(group => {
    $$('.pillar, .award, .info-item, .btn', group).forEach((child, i) => {
      child.classList.add('fade-up');
      child.style.transitionDelay = `${i * 0.08}s`;
    });
  });

  // Re-query after adding fade-up to group children
  $$('.fade-up').forEach(el => observer.observe(el));
};


/* ══════════════════════════════════════════════════════════════
   7. MENU CATEGORY FILTER
══════════════════════════════════════════════════════════════ */
const initMenuFilter = () => {
  const tabs  = $$('.tab');
  const cards = $$('.menu-card');
  if (!tabs.length) return;

  const filter = category => {
    cards.forEach((card, i) => {
      const match = category === 'all' || card.dataset.cat === category;
      card.classList.toggle('hidden', !match);
      if (match) {
        // Re-trigger animation on visible cards
        card.style.animationDelay = `${(i % 8) * 0.05}s`;
        card.style.animation = 'none';
        requestAnimationFrame(() => {
          card.style.animation = '';
        });
      }
    });
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      filter(tab.dataset.cat);
    });
  });

  // Show first category on load
  filter(tabs[0]?.dataset.cat || 'all');
};


/* ══════════════════════════════════════════════════════════════
   8. RESERVATION FORM VALIDATION
══════════════════════════════════════════════════════════════ */
const initReservationForm = () => {
  const form    = $('#reservationForm');
  if (!form) return;

  const successEl = $('#formSuccess');

  // Set minimum date to today
  const dateInput = $('#resDate');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  const setErr = (id, msg) => {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  };
  const clearErrs = () => {
    $$('.err').forEach(e => e.textContent = '');
    if (successEl) successEl.textContent = '';
  };

  const validateEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  form.addEventListener('submit', e => {
    e.preventDefault();
    clearErrs();

    const name   = $('#resName')?.value.trim();
    const email  = $('#resEmail')?.value.trim();
    const date   = $('#resDate')?.value;
    const time   = $('#resTime')?.value;
    const guests = $('#resGuests')?.value;

    let valid = true;

    if (!name) {
      setErr('errName', 'Please enter your name.');
      valid = false;
    }
    if (!validateEmail(email || '')) {
      setErr('errEmail', 'Please enter a valid email.');
      valid = false;
    }
    if (!date) {
      setErr('errDate', 'Please select a date.');
      valid = false;
    }
    if (!time) {
      setErr('errTime', 'Please select a time.');
      valid = false;
    }
    if (!guests) {
      setErr('errGuests', 'Please select number of guests.');
      valid = false;
    }

    if (!valid) return;

    // Simulate submission (replace with real fetch/API call)
    const btn = form.querySelector('.btn');
    if (btn) {
      btn.textContent = 'Confirming…';
      btn.disabled = true;
    }

    setTimeout(() => {
      if (successEl) {
        successEl.textContent = `Thank you, ${name}! Your table for ${guests} on ${date} at ${time} is confirmed. We'll see you soon.`;
      }
      form.reset();
      if (btn) {
        btn.textContent = 'Confirm Reservation';
        btn.disabled = false;
      }
    }, 1000);
  });
};


/* ══════════════════════════════════════════════════════════════
   9. BACK TO TOP BUTTON
══════════════════════════════════════════════════════════════ */
const initBackToTop = () => {
  const btn = $('#backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 480);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
};


/* ══════════════════════════════════════════════════════════════
   10. FOOTER YEAR
══════════════════════════════════════════════════════════════ */
const initYear = () => {
  const el = $('#year');
  if (el) el.textContent = new Date().getFullYear();
};


/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initActiveNav();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initMenuFilter();
  initReservationForm();
  initBackToTop();
  initYear();
});
