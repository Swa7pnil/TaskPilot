(() => {
  const body = document.body;
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const progressBar = document.querySelector('.scroll-progress span');
  const cursor = document.querySelector('.custom-cursor');
  let frame = 0;
  let pointerX = -100;
  let pointerY = -100;
  let scrollY = window.scrollY;

  function wrapText(element, mode = 'word') {
    const textNodes = [];
    const walk = node => {
      node.childNodes.forEach(child => {
        if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) textNodes.push(child);
        else if (child.nodeType === Node.ELEMENT_NODE && !child.matches('.m-dot,.hero-period,br,svg')) walk(child);
      });
    };
    walk(element);
    let index = 0;
    textNodes.forEach(textNode => {
      const fragment = document.createDocumentFragment();
      if (mode === 'word') {
        textNode.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
          else {
            const mask = document.createElement('span');
            const inner = document.createElement('span');
            mask.className = 'heading-word';
            inner.className = 'heading-word-inner';
            inner.style.setProperty('--word-index', index++);
            inner.textContent = part;
            mask.append(inner);
            fragment.append(mask);
          }
        });
      } else {
        [...textNode.textContent].forEach(character => {
          if (/\s/.test(character)) {
            fragment.append(document.createTextNode(character));
            return;
          }
          const mask = document.createElement('span');
          const inner = document.createElement('span');
          mask.className = 'char-mask';
          inner.className = 'char-inner';
          inner.style.setProperty('--char-index', index++);
          inner.textContent = character;
          mask.append(inner);
          fragment.append(mask);
        });
      }
      textNode.replaceWith(fragment);
    });
  }

  document.querySelectorAll('.statement h2,.work-heading h2,.services-intro h2,.approach-heading h2,.why-heading h2,.faq-layout h2,.contact h2').forEach(heading => wrapText(heading));
  const heroHeading = document.querySelector('.hero h1');
  if (heroHeading) wrapText(heroHeading, 'char');
  mobileMenu?.querySelectorAll('a').forEach((link, index) => link.style.setProperty('--menu-index', index));
  document.querySelectorAll('.project-art').forEach(art => {
    art.querySelectorAll('.lead-board,.mail-window,.support-scene').forEach(node => node.classList.add('parallax-layer'));
  });

  let entered = false;
  const enterPage = () => {
    if (entered) return;
    entered = true;
    body.classList.add('motion-ready');
  };
  requestAnimationFrame(() => requestAnimationFrame(enterPage));
  if (document.fonts?.ready) document.fonts.ready.then(enterPage);

  const closeMenu = () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('inert', '');
    body.classList.remove('menu-open');
  };
  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mobileMenu?.classList.toggle('open', !isOpen);
    if (isOpen) mobileMenu?.setAttribute('inert', '');
    else mobileMenu?.removeAttribute('inert');
    body.classList.toggle('menu-open', !isOpen);
  });
  mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 701px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  const revealSections = [...document.querySelectorAll('[data-reveal]:not(.hero)')];
  const revealTargets = [
    ...document.querySelectorAll('.project,.service-row,.why-grid article'),
    ...document.querySelectorAll('.footer-brand,.footer-column,.footer-bottom')
  ];
  if (!reducedMotion && 'IntersectionObserver' in window) {
    revealSections.forEach(section => section.classList.add('reveal-ready'));
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -35px 0px' });
    revealSections.forEach(section => revealObserver.observe(section));

    revealTargets.forEach((item, index) => {
      item.style.setProperty('--item-index', index % 6);
      const itemObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          itemObserver.unobserve(entry.target);
        });
      }, { threshold: 0, rootMargin: '0px 0px -18px 0px' });
      itemObserver.observe(item);
    });
  } else {
    revealTargets.forEach(item => item.classList.add('is-visible'));
    revealSections.forEach(section => section.classList.add('in-view'));
  }
  if (location.hash.length > 1) {
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'auto', block: 'start' }));
  }

  const steps = [...document.querySelectorAll('.process-step')];
  if ('IntersectionObserver' in window && !reducedMotion) {
    const stepObserver = new IntersectionObserver(entries => {
      const active = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (active) {
        const activeIndex = steps.indexOf(active.target);
        steps.forEach((step, index) => step.classList.toggle('active', index === activeIndex));
        document.querySelectorAll('.ring-stop').forEach((stop, index) => stop.classList.toggle('is-active', index === activeIndex));
      }
    }, { threshold: [0.4, 0.65, 0.85] });
    steps.forEach(step => stepObserver.observe(step));
  }

  const navLinks = [...document.querySelectorAll('.desktop-nav a')];
  const navTargets = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      const active = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!active) return;
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${active.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.2, 0.5, 1] });
    navTargets.forEach(target => navObserver.observe(target));
  }

  const track = document.querySelector('.work-track-wrap');
  let dragging = false;
  let startX = 0;
  let startScroll = 0;
  track?.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.target.closest('button,a')) return;
    dragging = true;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    track.setPointerCapture(event.pointerId);
    track.classList.add('is-dragging');
  });
  track?.addEventListener('pointermove', event => {
    if (dragging) track.scrollLeft = startScroll - (event.clientX - startX);
  });
  const stopDragging = () => { dragging = false; track?.classList.remove('is-dragging'); };
  track?.addEventListener('pointerup', stopDragging);
  track?.addEventListener('pointercancel', stopDragging);
  track?.addEventListener('lostpointercapture', stopDragging);
  track?.addEventListener('wheel', event => {
    if (window.innerWidth <= 700 || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (!maxScroll) return;
    const atStart = track.scrollLeft <= 0;
    const atEnd = track.scrollLeft >= maxScroll - 1;
    if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) return;
    event.preventDefault();
    track.scrollLeft += event.deltaY;
  }, { passive: false });

  const projectInfo = {
    lead: { title: 'LeadFlow', description: 'A demo concept for capturing new inquiries, organizing their details, and routing them into a team’s lead management flow.', steps: ['Website inquiry', 'Details organized', 'Team follow-up'] },
    mail: { title: 'MailPilot', description: 'A demo concept for an AI-assisted email workflow that prepares a draft and keeps a person in control of the final send.', steps: ['Inbox context', 'AI draft assist', 'Human approval'] },
    support: { title: 'SmartSupport', description: 'A demo concept for answering common questions from a knowledge base and creating a clear route to a person when needed.', steps: ['Question received', 'Relevant answer', 'Person if needed'] }
  };
  const dialog = document.querySelector('.project-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogDescription = document.querySelector('.dialog-description');
  const dialogFlow = document.querySelector('.dialog-flow');
  document.querySelectorAll('.project-open').forEach(button => button.addEventListener('click', () => {
    const project = projectInfo[button.dataset.project];
    if (!project || !dialog) return;
    dialogTitle.textContent = project.title;
    dialogDescription.textContent = project.description;
    dialogFlow.replaceChildren(...project.steps.flatMap((label, index) => {
      const chip = document.createElement('span');
      chip.textContent = label;
      chip.style.setProperty('--chip-index', index);
      if (index === project.steps.length - 1) return [chip];
      const line = document.createElement('i');
      line.setAttribute('aria-hidden', 'true');
      return [chip, line];
    }));
    dialog.showModal();
  }));
  document.querySelector('.dialog-close')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.querySelector('.dialog-cta')?.addEventListener('click', () => dialog.close());

  const magneticItems = document.querySelectorAll('.header-cta,.button,.text-link,.round-link,.project-open,.form-submit');
  if (finePointer && !reducedMotion) magneticItems.forEach(item => {
    item.addEventListener('pointermove', event => {
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.17;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.17;
      item.style.setProperty('--mag-x', `${x.toFixed(1)}px`);
      item.style.setProperty('--mag-y', `${y.toFixed(1)}px`);
      item.classList.add('magnetic-active');
    });
    item.addEventListener('pointerleave', () => {
      item.style.setProperty('--mag-x', '0px');
      item.style.setProperty('--mag-y', '0px');
      item.classList.remove('magnetic-active');
    });
  });

  if (finePointer && window.innerWidth > 1050 && !reducedMotion && cursor) {
    body.classList.add('has-custom-cursor');
    const drawCursor = () => {
      cursor.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;
      frame = 0;
    };
    window.addEventListener('pointermove', event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursor.classList.add('is-visible');
      if (!frame) frame = requestAnimationFrame(drawCursor);
    }, { passive: true });
    document.addEventListener('pointerover', event => {
      const interactive = event.target.closest('a,button,summary,input,textarea,[role="button"]');
      cursor.classList.toggle('is-link', Boolean(interactive));
      cursor.classList.toggle('is-light', Boolean(event.target.closest('.dark-section,.contact')));
    });
    document.addEventListener('pointerdown', () => cursor.classList.add('is-press'));
    document.addEventListener('pointerup', () => cursor.classList.remove('is-press'));
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  }

  const hero = document.querySelector('.hero');
  if (finePointer && !reducedMotion) {
    hero?.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--parallax-x', `${((event.clientX - rect.left) / rect.width - 0.5) * -10}px`);
      hero.style.setProperty('--parallax-y', `${((event.clientY - rect.top) / rect.height - 0.5) * -10}px`);
    });
    hero?.addEventListener('pointerleave', () => {
      hero.style.setProperty('--parallax-x', '0px');
      hero.style.setProperty('--parallax-y', '0px');
    });
    document.querySelectorAll('.project-art').forEach(art => art.addEventListener('pointermove', event => {
      const rect = art.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
      art.style.setProperty('--art-x', `${x.toFixed(1)}px`);
      art.style.setProperty('--art-y', `${y.toFixed(1)}px`);
    }));
    document.querySelectorAll('.project-art').forEach(art => art.addEventListener('pointerleave', () => {
      art.style.setProperty('--art-x', '0px');
      art.style.setProperty('--art-y', '0px');
    }));
  }

  const updateScroll = () => {
    scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar?.style.setProperty('--scroll-progress', maxScroll > 0 ? String(scrollY / maxScroll) : '0');
    header?.classList.toggle('scrolled', scrollY > 24);
    const heroOffset = Math.min(Math.max(scrollY / Math.max(window.innerHeight, 1), 0), 1);
    hero?.style.setProperty('--hero-scroll', heroOffset.toFixed(3));
    hero?.style.setProperty('--hero-shift', `${(-heroOffset * 22).toFixed(1)}px`);
    const approach = document.querySelector('.approach');
    const processRect = approach?.getBoundingClientRect();
    if (approach && processRect) {
      const processProgress = Math.min(Math.max((window.innerHeight - processRect.top) / (window.innerHeight + processRect.height), 0), 1);
      approach.style.setProperty('--ring-offset', (741 - processProgress * 621).toFixed(1));
    }
  };
  let scrollFrame = 0;
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { updateScroll(); scrollFrame = 0; });
  }, { passive: true });
  updateScroll();

  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const subject = `TaskPilot conversation — ${String(values.get('name')).trim()}`;
    const bodyText = [
      `Name: ${String(values.get('name')).trim()}`,
      `Email: ${String(values.get('email')).trim()}`,
      '',
      'What I would like to make easier:',
      String(values.get('message')).trim()
    ].join('\n');
    const status = form.querySelector('.form-status');
    status.textContent = 'Your email app will open with a draft. Add the TaskPilot recipient address before sending.';
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (link.closest('.mobile-menu')) closeMenu();
    });
  });
})();
