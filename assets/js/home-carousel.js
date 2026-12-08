/* D.PEDRO SOLUÇÕES — destaque principal com movimento horizontal */
(() => {
  'use strict';
  const init = () => {
    const carousel = document.querySelector('[data-home-carousel]');
    if (!carousel) return;
    const slides = Array.from(carousel.querySelectorAll('[data-carousel-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-carousel-dot]'));
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    if (slides.length !== 5) return;

    let activeIndex = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
    let timer = null;
    const intervalMs = 10000;
    const updateDots = () => {
      dots.forEach((dot, i) => {
        const active = i === activeIndex;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };
    const show = (index, direction = 1) => {
      const targetIndex = (index + slides.length) % slides.length;
      if (targetIndex === activeIndex) return;
      const outgoing = slides[activeIndex];
      const incoming = slides[targetIndex];

      slides.forEach(slide => {
        if (slide === outgoing) {
          slide.classList.remove('is-exiting-left', 'is-exiting-right', 'is-entering-left');
          slide.classList.add('is-active');
        } else {
          slide.classList.remove('is-active', 'is-exiting-left', 'is-exiting-right', 'is-entering-left');
          slide.classList.add('is-resetting');
        }
      });
      void carousel.offsetWidth;
      slides.forEach(slide => slide.classList.remove('is-resetting'));

      outgoing.classList.remove('is-active');
      outgoing.classList.add(direction < 0 ? 'is-exiting-right' : 'is-exiting-left');
      if (direction < 0) incoming.classList.add('is-entering-left');
      void carousel.offsetWidth;
      incoming.classList.remove('is-entering-left');
      incoming.classList.add('is-active');

      outgoing.setAttribute('aria-hidden', 'true');
      incoming.setAttribute('aria-hidden', 'false');
      activeIndex = targetIndex;
      updateDots();
    };
    const stop = () => { if (timer) window.clearInterval(timer); timer = null; };
    const start = () => {
      stop();
      if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = window.setInterval(() => show(activeIndex + 1, 1), intervalMs);
    };
    const goTo = (index, direction) => { show(index, direction); start(); };
    previous?.addEventListener('click', () => goTo(activeIndex - 1, -1));
    next?.addEventListener('click', () => goTo(activeIndex + 1, 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => goTo(index, index >= activeIndex ? 1 : -1)));
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', event => { if (!carousel.contains(event.relatedTarget)) start(); });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    document.addEventListener('keydown', event => {
      if (!carousel.contains(document.activeElement)) return;
      if (event.key === 'ArrowLeft') goTo(activeIndex - 1, -1);
      if (event.key === 'ArrowRight') goTo(activeIndex + 1, 1);
    });
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== activeIndex)));
    updateDots();
    start();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
