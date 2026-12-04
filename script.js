(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.main-nav');
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
    navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      navigation.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const backToTop = document.querySelector('.back-to-top');
  const updateScrollUI = () => {
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  const revealTargets = document.querySelectorAll('.skill-card, .timeline-item, .lab-card, .credential-card, .education-card, .intro-content, .portrait-wrap');
  revealTargets.forEach(element => element.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(element => observer.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add('in-view'));
  }

  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Lightweight canvas network: no libraries, external assets or WebGL required.
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const hero = canvas.parentElement;
  let width = 0, height = 0, points = [], frame = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.7);
    width = bounds.width; height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(24, Math.min(58, Math.round(width / 19)));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      radius: Math.random() * 1.5 + .5
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    const linkDistance = width < 700 ? 95 : 135;
    points.forEach((point, index) => {
      if (!reducedMotion) {
        point.x += point.vx; point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
      }
      const dxp = point.x - pointer.x, dyp = point.y - pointer.y;
      if (!reducedMotion && dxp * dxp + dyp * dyp < 15000) {
        point.x += dxp * .0008; point.y += dyp * .0008;
      }
      for (let j = index + 1; j < points.length; j++) {
        const other = points[j], dx = point.x - other.x, dy = point.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < linkDistance) {
          context.strokeStyle = `rgba(76, 190, 224, ${(1 - distance / linkDistance) * .15})`;
          context.lineWidth = .7;
          context.beginPath(); context.moveTo(point.x, point.y); context.lineTo(other.x, other.y); context.stroke();
        }
      }
      context.fillStyle = 'rgba(103, 221, 239, .48)';
      context.beginPath(); context.arc(point.x, point.y, point.radius, 0, Math.PI * 2); context.fill();
    });
    if (!reducedMotion) frame = requestAnimationFrame(draw);
  }

  hero.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left; pointer.y = event.clientY - bounds.top;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.x = -1000; pointer.y = -1000; });
  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (reducedMotion) draw(); else frame = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) cancelAnimationFrame(frame);
    else if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(draw);
  });
})();
