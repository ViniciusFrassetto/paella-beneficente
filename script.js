'use strict';
(() => {
  // O projeto foi separado para permitir substituir dados estáticos por conteúdo
  // público de uma API REST no futuro, sem integrar endpoints de compras aqui.
  document.documentElement.classList.add('js');
  const cfg = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};
  const event = cfg.evento || {};
  const contacts = cfg.abadeus || {};
  const app = cfg.aplicativo || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const text = (selector, value) => {
    const element = $(selector);
    if (element && typeof value === 'string' && value) element.textContent = value;
  };

  ['#eventDate', '#heroEventDate'].forEach((selector) => text(selector, event.data));
  text('#eventWeekday', event.diaSemana);
  ['#eventTime', '#heroEventTime'].forEach((selector) => text(selector, event.horario));
  ['#eventLocation', '#heroEventLocation'].forEach((selector) => text(selector, event.local));
  text('#eventAddress', event.endereco);
  if (event.mapsUrl) {
    ['#eventMap', '#contactMap'].forEach((selector) => {
      const link = $(selector);
      if (link) link.href = event.mapsUrl;
    });
  }
  if (contacts.telefone) {
    const el = $('#contactPhone');
    if (el) {
      const span = $('span', el);
      if (span) span.textContent = contacts.telefone;
      el.href = `tel:${contacts.telefoneLink || ''}`;
    }
  }
  if (contacts.email) {
    const el = $('#contactEmail');
    if (el) {
      const span = $('span', el);
      if (span) span.textContent = contacts.email;
      el.href = `mailto:${contacts.email}`;
    }
  }
  text('#currentYear', String(new Date().getFullYear()));
  // Mantém também a informação das pequenas telas demonstrativas alinhada ao config.js.
  const match = (event.inicioISO || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, year, month, day] = match;
    const monthNames = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    const monthName = monthNames[Number(month) - 1] || '???';
    text('#announcementDate', `${day} ${monthName} ${year}`);
    text('#mockPhoneDate', `${day} ${monthName} • ${year}`);
    text('#mockLaptopDate', `${day} ${monthName} · ${(event.horario || 'HORÁRIO A CONFIRMAR').replace(/^Das\s+/i, '').toUpperCase()}`);
  }
  if (event.data && event.horario) {
    text('#faqDateText', `O site de exemplo informa ${event.data}, ${event.horario.toLowerCase()} (${event.diaSemana || 'dia da semana a confirmar'}). Os dados são demonstrativos e precisam de validação da ABADEUS.`);
  }
  if (event.local && event.endereco) {
    text('#faqPlaceText', `Nesta prévia, o local informado é ${event.local}, no endereço ${event.endereco}, bairro Cristo Redentor, Criciúma (SC). Consulte o mapa acima e confirme o ponto de retirada com a organização.`);
  }

  // Menu para telas menores, inclusive acessibilidade por teclado.
  const menuButton = $('#menuButton');
  const menu = $('#mobileMenu');
  const closeMenu = () => {
    if (!menuButton || !menu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    menu.inert = true;
    document.body.classList.remove('menu-open');
  };
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    if (!open) return closeMenu();
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Fechar menu');
    menu.inert = false;
    document.body.classList.add('menu-open');
  });
  $$('a', menu).forEach((link) => link.addEventListener('click', closeMenu));
  menu?.querySelector('[data-app-download]')?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 980) closeMenu(); });
  document.addEventListener('click', (e) => {
    if (!menu?.inert && menu && menuButton && !menu.contains(e.target) && !menuButton.contains(e.target)) closeMenu();
  });

  // Sticky menu / pequenas transições.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .04, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((element) => observer.observe(element));
  } else reveals.forEach((element) => element.classList.add('is-visible'));
  const header = $('.header');
  const navLinks = $$('.nav a');
  const trackedSections = navLinks.map((link) => $(link.getAttribute('href'))).filter(Boolean);
  const updateScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
    const current = [...trackedSections].reverse().find((section) => section.getBoundingClientRect().top < 170);
    navLinks.forEach((link) => link.classList.toggle('is-active', current && link.hash === `#${current.id}`));
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // FAQ: somente uma resposta expandida por vez.
  const questions = $$('.faq-item');
  questions.forEach((item) => item.addEventListener('toggle', () => {
    if (item.open) questions.forEach((other) => { if (other !== item) other.open = false; });
  }));

  // Contagem regressiva da edição demonstrativa.
  const countdown = $('#countdownWrap');
  const startAt = event.inicioISO ? new Date(event.inicioISO).getTime() : NaN;
  const countdownTick = () => {
    if (!Number.isFinite(startAt)) { if (countdown) countdown.hidden = true; return false; }
    const remaining = startAt - Date.now();
    if (remaining <= 0) {
      text('#countdownLabel', 'EDIÇÃO DE REFERÊNCIA');
      text('#countdownValue', 'Acompanhe novidades');
      return false;
    }
    const mins = Math.floor(remaining / 60000);
    const days = Math.floor(mins / 1440);
    const hours = Math.floor((mins % 1440) / 60);
    const minutes = mins % 60;
    text('#countdownValue', `${days}d ${String(hours).padStart(2,'0')}h ${String(minutes).padStart(2,'0')}m`);
    return true;
  };
  if (countdownTick()) window.setInterval(countdownTick, 60000);

  // Links de instalação: só abrir loja quando um URL real for informado.
  const dialog = $('#appDialog');
  const closeDialog = () => { if (dialog?.open) dialog.close(); };
  $$('[data-app-download]').forEach((button) => button.addEventListener('click', () => {
    const platform = button.dataset.platform || (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : 'other');
    const target = platform === 'ios' ? app.appStore : platform === 'android' ? app.googlePlay : null;
    if (target && /^https:\/\//.test(target)) { window.open(target, '_blank', 'noopener,noreferrer'); return; }
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
  }));
  $('#closeDialog')?.addEventListener('click', closeDialog);
  $('#dialogOk')?.addEventListener('click', closeDialog);
  dialog?.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });

  // Demonstração do app. Sem requisições, dados pessoais ou códigos reais.
  const image = '<img src="assets/paella-ilustracao.svg" alt="" />';
    const screens = [
    { id: 'doacoes', caption: 'Prévia ilustrativa da tela de doações do aplicativo.', markup: `<div class="demo-screen demo-screen--donation"><h3>Faça uma Doação</h3><div class="demo-screen__heart">❤</div><p class="demo-screen__hint">Sua doação ajuda a ABADEUS a continuar transformando vidas!</p><div class="demo-screen__amounts"><span>R$ 10</span><span class="is-active">R$ 25</span><span>R$ 50</span><span>R$ ...</span></div><div class="demo-screen__input">Outro valor (R$)</div><div class="demo-screen__button">Doar Agora</div></div>` }
  ];
  const tabs = $$('[data-screen]');
  let active = 0;
  const renderScreen = (next, focus = false) => {
    active = (next + screens.length) % screens.length;
    const screen = screens[active];
    const panel = $('#previewPanel');
    if (panel) { panel.innerHTML = screen.markup; panel.setAttribute('aria-labelledby', `tab-${screen.id}`); }
    tabs.forEach((tab, i) => {
      tab.classList.toggle('is-active', i === active);
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
    });
    const counter = $('.preview__header > span:last-child');
    if (counter) counter.textContent = `0${active + 1} / 0${screens.length}`;
    text('#previewDescription', screen.caption);
    if (focus) tabs[active]?.focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => renderScreen(index));
    tab.addEventListener('keydown', (e) => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      renderScreen(e.key === 'Home' ? 0 : e.key === 'End' ? screens.length - 1 : active + (e.key === 'ArrowRight' ? 1 : -1), true);
    });
  });
  $('#prevScreen')?.addEventListener('click', () => renderScreen(active - 1));
  $('#nextScreen')?.addEventListener('click', () => renderScreen(active + 1));
  renderScreen(0);
})();
