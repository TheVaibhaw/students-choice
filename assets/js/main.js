'use strict';

const App = (() => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  function loader() {
    const el = $('#page-loader');
    if (!el) return;
    window.addEventListener('load', () => {
      setTimeout(() => {
        el.classList.add('hide');
        document.body.classList.add('page-ready');
      }, 1800);
    });
  }

  function navbar() {
    const nav = $('#navbar');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function mobileMenu() {
    const btn = $('#mobile-menu-btn');
    const menu = $('#mobile-menu');
    const ham = $('#hamburger-icon');
    const cls = $('#close-icon');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const open = !menu.classList.contains('hidden');
      menu.classList.toggle('hidden', open);
      ham?.classList.toggle('hidden', !open);
      cls?.classList.toggle('hidden', open);
    });

    window.closeMobileMenu = () => {
      menu.classList.add('hidden');
      ham?.classList.remove('hidden');
      cls?.classList.add('hidden');
    };
  }

  function activeNav() {
    const links = $$('.nav-link');
    if (!links.length) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting)
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { threshold: 0.35 });
    $$('section[id]').forEach(s => obs.observe(s));
  }

  function scrollReveal() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry, _, arr) => {
        if (!entry.isIntersecting) return;
        const siblings = [...(entry.target.parentElement?.children || [])];
        const delay = siblings.indexOf(entry.target) * 80;
        setTimeout(() => entry.target.classList.add('visible'), delay);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    $$('.reveal').forEach(el => obs.observe(el));
  }

  function sectionAnimations() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('section-animate');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.05 });
    $$('section').forEach(s => obs.observe(s));
  }

  function counters() {
    const statsEl = $('#stats-bar');
    if (!statsEl) return;
    let ran = false;

    const count = (el, target, suffix, ms) => {
      if (!el) return;
      let val = 0;
      const step = target / (ms / 16);
      const t = setInterval(() => {
        val += step;
        if (val >= target) { val = target; clearInterval(t); }
        el.textContent = Math.floor(val).toLocaleString('en-IN') + suffix;
      }, 16);
    };

    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !ran) {
        ran = true;
        count($('#stat-1-num'), 50000, '+', 1200);
        count($('#stat-3-num'), 15, '+', 800);
      }
    }, { threshold: 0.5 }).observe(statsEl);
  }

  function platformTabs() {
    const tabs = {
      uni: {
        heading: 'Get Your Perfect<br/>University<br/>Shortlist in<br/>Minutes',
        desc: 'We analyze your academic profile, budget, and career goals to create a personalized shortlist of universities that best match your future — no guesswork, only smart decisions.',
        cta: 'Create Your Shortlist', ctaHref: '#consultation',
        tabId: 'tab-uni', panelId: 'panel-uni'
      },
      'edu-loan': {
        heading: 'Secure Your<br/>Education Loan<br/>with Confidence',
        desc: 'Get connected with the right lenders based on your profile. Compare offers, find the best options, and apply with confidence — with expert guidance at every step.',
        cta: 'Apply Now', ctaHref: '#loan-journey',
        tabId: 'tab-edu-loan', panelId: 'panel-edu-loan'
      },
      insurance: {
        heading: 'Secure Your<br/>Health Coverage<br/>Before You Fly',
        desc: 'Get comprehensive health insurance plans designed for international students. We compare top plans and help you get the best coverage at the lowest cost.',
        cta: 'Explore Plans', ctaHref: '#consultation',
        tabId: 'tab-insurance', panelId: 'panel-insurance'
      }
    };

    window.switchTab = (key) => {
      const d = tabs[key];
      if (!d) return;

      const heading = $('#platform-heading');
      const desc = $('#platform-desc');
      const cta = $('#platform-cta');

      [heading, desc, cta].forEach(el => el?.classList.add('tab-exit'));
      $$('.tab-panel').forEach(p => { p.style.opacity = '0'; p.style.transition = 'opacity .25s ease'; });

      setTimeout(() => {
        if (heading) heading.innerHTML = d.heading;
        if (desc) desc.textContent = d.desc;
        if (cta) { cta.textContent = d.cta; cta.href = d.ctaHref; }
        [heading, desc, cta].forEach(el => el?.classList.remove('tab-exit'));

        $$('.tab-panel').forEach(p => { p.classList.add('hidden'); p.style.opacity = '0'; });
        const panel = $(`#${d.panelId}`);
        if (panel) {
          panel.classList.remove('hidden');
          requestAnimationFrame(() => { panel.style.transition = 'opacity .3s ease'; panel.style.opacity = '1'; });
        }
      }, 280);

      $$('.platform-tab').forEach(b => { b.classList.remove('active-tab'); b.style.cssText = ''; });
      $(`#${d.tabId}`)?.classList.add('active-tab');
    };

    $$('.tab-panel:not(#panel-uni)').forEach(p => { p.style.opacity = '0'; });
    const first = $('#panel-uni');
    if (first) first.style.opacity = '1';
  }

  function faqAccordion() {
    window.toggleFaq = (btn) => {
      const answer = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const isOpen = !answer.classList.contains('hidden');

      $$('.faq-answer').forEach(a => a.classList.add('hidden'));
      $$('.faq-icon').forEach(i => i.classList.remove('open'));

      if (!isOpen) {
        answer.classList.remove('hidden');
        icon?.classList.add('open');
      }
    };
  }

  function toast(msg, success = true) {
    const existing = $('.notification-toast.show');
    if (existing) existing.classList.remove('show');

    const t = $('#toast') || document.createElement('div');
    t.id = 'toast';
    t.className = 'notification-toast';
    t.innerHTML = `<div class="icon" style="${!success ? 'background:#fee2e2;color:#dc2626' : ''}">${success ? '✓' : '!'}</div><span>${msg}</span>`;
    if (!$('#toast')) document.body.appendChild(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
    setTimeout(() => t.classList.remove('show'), 4200);
  }

  function flagBubbles() {
    $$('.flag-bubble').forEach(f => {
      f.addEventListener('click', () => toast(`🌍 Explore studying in ${f.getAttribute('title')}!`));
    });
  }

  function smoothScroll() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', function (e) {
        const target = $(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 72, behavior: 'smooth' });
        }
      });
    });
  }

  function testimonialSlider() {
    const track = $('#testimonial-track');
    if (!track) return;

    let isDown = false, startX = 0, scrollLeft = 0;

    track.addEventListener('mousedown', e => {
      isDown = true;
      track.style.cursor = 'grabbing';
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });
    track.addEventListener('mouseleave', () => { isDown = false; track.style.cursor = 'grab'; });
    track.addEventListener('mouseup', () => { isDown = false; track.style.cursor = 'grab'; });
    track.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      track.scrollLeft = scrollLeft - (e.pageX - track.offsetLeft - startX) * 1.5;
    });

    let touchStart = 0, touchScroll = 0;
    track.addEventListener('touchstart', e => { touchStart = e.touches[0].pageX; touchScroll = track.scrollLeft; }, { passive: true });
    track.addEventListener('touchmove', e => { track.scrollLeft = touchScroll + (touchStart - e.touches[0].pageX); }, { passive: true });

    const slide = () => {
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 10
        ? track.scrollTo({ left: 0, behavior: 'smooth' })
        : track.scrollBy({ left: 280, behavior: 'smooth' });
    };

    let timer = setInterval(slide, 3000);
    track.addEventListener('mouseenter', () => clearInterval(timer));
    track.addEventListener('mouseleave', () => { timer = setInterval(slide, 3000); });
    track.addEventListener('touchstart', () => clearInterval(timer), { passive: true });
  }

  function init() {
    loader();
    navbar();
    mobileMenu();
    activeNav();
    scrollReveal();
    sectionAnimations();
    counters();
    platformTabs();
    faqAccordion();
    flagBubbles();
    smoothScroll();
    testimonialSlider();
  }

  return { init, toast };
})();

document.addEventListener('DOMContentLoaded', App.init);