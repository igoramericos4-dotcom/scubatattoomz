/* Nome do Estúdio */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '000000000000';
  var STORAGE_KEY = 'site_content_v1';

  /* Intro */
  var intro = document.getElementById('intro');
  if (intro) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || sessionStorage.getItem('site_intro_seen')) {
      intro.classList.add('done');
    } else {
      setTimeout(function () {
        intro.classList.add('done');
        sessionStorage.setItem('site_intro_seen', '1');
      }, 2200);
    }
  }

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Header */
  var header = document.getElementById('header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* Date min */
  var dataInput = document.getElementById('data');
  if (dataInput) {
    var t = new Date();
    dataInput.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function applyContent(data) {
    if (!data) return;
    if (data.contact && data.contact.whatsapp) {
      var wa = String(data.contact.whatsapp).replace(/\D/g, '');
      if (wa) WHATSAPP_NUMBER = wa;
    }
    var brand = data.brand || {};
    var logoImg = document.getElementById('site-logo');
    var logoMark = document.getElementById('logo-mark');
    if (logoImg) {
      if (brand.logo) {
        logoImg.src = brand.logo;
        logoImg.hidden = false;
        if (logoMark) { logoMark.hidden = true; logoMark.style.display = 'none'; }
      } else if (!logoImg.getAttribute('src')) {
        logoImg.hidden = true;
        if (logoMark) { logoMark.hidden = false; logoMark.style.display = ''; }
      }
    }
    var h = data.hero || {};
    var el;
    el = document.getElementById('hero-eyebrow');
    if (el && h.eyebrow) el.textContent = h.eyebrow;
    el = document.getElementById('hero-title');
    if (el && (h.title_line1 || h.title_line2)) {
      el.innerHTML = escapeHtml(h.title_line1 || '') + '<br><span>' + escapeHtml(h.title_line2 || '') + '</span>';
    }
    el = document.getElementById('hero-lead');
    if (el && h.lead) el.textContent = h.lead;
    if (h.cover_image) {
      var hero = document.querySelector('.hero');
      if (hero) {
        hero.style.backgroundImage = 'linear-gradient(rgba(10,10,10,0.75), rgba(10,10,10,0.92)), url("' + h.cover_image.replace(/"/g, '') + '")';
        hero.style.backgroundSize = 'cover';
        hero.style.backgroundPosition = 'center';
      }
    }
    var about = data.about || {};
    el = document.getElementById('about-text');
    if (el && about.text) el.textContent = about.text;
    el = document.getElementById('about-quote');
    if (el && about.quote) el.textContent = '«' + about.quote.replace(/[«»]/g, '') + '»';

    var grid = document.getElementById('portfolio-grid');
    var empty = document.getElementById('portfolio-empty');
    if (grid) {
      var items = (data.portfolio || []).filter(function (p) { return p && p.image; });
      grid.querySelectorAll('.portfolio-card').forEach(function (n) { n.remove(); });
      if (!items.length) {
        if (empty) empty.style.display = '';
      } else {
        if (empty) empty.style.display = 'none';
        items.forEach(function (item) {
          var card = document.createElement('article');
          card.className = 'portfolio-card reveal visible';
          var img = document.createElement('img');
          img.src = item.image;
          img.alt = item.title || 'Trabalho realizado';
          img.loading = 'lazy';
          var body = document.createElement('div');
          body.className = 'pc-body';
          var title = document.createElement('h3');
          title.textContent = item.title || 'Trabalho';
          body.appendChild(title);
          if (item.description) {
            var desc = document.createElement('p');
            desc.textContent = item.description;
            body.appendChild(desc);
          }
          card.appendChild(img);
          card.appendChild(body);
          grid.appendChild(card);
        });
      }
    }
  }

  function loadContent() {
    try {
      var local = localStorage.getItem(STORAGE_KEY);
      if (local && sessionStorage.getItem('site_admin_ok') === '1') {
        applyContent(JSON.parse(local));
      }
    } catch (e) {}
    fetch('content.json', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (sessionStorage.getItem('site_admin_ok') === '1') {
          try {
            var local = localStorage.getItem(STORAGE_KEY);
            if (local) { applyContent(JSON.parse(local)); return; }
          } catch (e) {}
        }
        applyContent(data);
      })
      .catch(function () {});
  }
  loadContent();

  /* Booking → WhatsApp */
  var form = document.getElementById('booking-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = (form.nome.value || '').trim();
      var servico = form.servico.value;
      var data = form.data.value;
      var hora = form.hora.value;
      var ideia = (form.ideia.value || '').trim();
      if (!nome || !servico || !data || !hora || !ideia) {
        alert('Preenche todos os campos obrigatórios.');
        return;
      }
      var dataFormatada = data;
      try {
        dataFormatada = new Date(data + 'T12:00:00').toLocaleDateString('pt-PT', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
      } catch (_) {}
      var msg = '*Agendamento — Nome do Estúdio*%0A%0A';
      msg += '*Nome:* ' + encodeURIComponent(nome) + '%0A';
      msg += '*Serviço:* ' + encodeURIComponent(servico) + '%0A';
      msg += '*Data:* ' + encodeURIComponent(dataFormatada) + '%0A';
      msg += '*Hora:* ' + encodeURIComponent(hora) + '%0A';
      msg += '*Ideia:*%0A' + encodeURIComponent(ideia) + '%0A';
      msg += '%0A_Pedido pelo site._';
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + msg, '_blank', 'noopener,noreferrer');
    });
  }
})();
