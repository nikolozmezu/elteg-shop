'use strict';

// Motion is an enhancement: navigation and content never wait for an animation.
const eltegMotion = (() => {
  let observer = null;
  let previousCartCount = null;

  function reveal(node, delay = 0) {
    node.style.setProperty('--reveal-delay', delay + 'ms');
    node.classList.add('is-revealed');
    observer?.unobserve(node);
  }

  function mount({keepScroll = false} = {}) {
    observer?.disconnect();
    observer = null;

    const main = document.querySelector('#main');
    if (!main) return;
    const badge = document.querySelector('.cart-count');
    const count = Number(badge?.textContent) || 0;
    if (previousCartCount !== null && count > previousCartCount) badge?.classList.add('motion-bump');
    previousCartCount = count;

    // Quantity edits, tab changes and language changes retain their current view.
    if (keepScroll) return;
    main.classList.add('motion-enter');
    main.querySelectorAll('.diagram-marker').forEach((marker, index) => {
      marker.style.setProperty('--marker-delay', (140 + index * 35) + 'ms');
    });
    main.querySelectorAll('.diagram-context path').forEach(path => {
      path.style.setProperty('--path-length', Math.ceil(path.getTotalLength()));
    });

    if (!('IntersectionObserver' in window)) return;
    observer = new window.IntersectionObserver(entries => {
      let order = 0;
      entries.forEach(entry => {
        if (entry.isIntersecting) reveal(entry.target, (order++ % 4) * 65);
      });
    }, {threshold: 0.08, rootMargin: '0px 0px -24px 0px'});

    const targets = main.querySelectorAll([
      '.category-heading', '.category-item', '.section-head',
      '.featured-product', '.guide-panel', '.ai-band .container > div',
      '.editorial-row > div', '.journal-teaser', '.product-row',
      '.product-gallery', '.product-summary', '.product-bottom > section',
      '.company-hero > div', '.principles > *', '.article-row',
      '.contact-layout > *', '.order-row', '.empty-state'
    ].join(','));
    let visibleOrder = 0;
    targets.forEach(node => {
      if (node.parentElement.closest('.motion-reveal')) return;
      const bounds = node.getBoundingClientRect();
      if (bounds.bottom <= 0) return;
      node.classList.add('motion-reveal');
      if (bounds.top < window.innerHeight - 24) reveal(node, (visibleOrder++ % 4) * 65);
      else observer.observe(node);
    });
  }

  document.addEventListener('focusin', event => {
    const target = event.target.closest('.motion-reveal:not(.is-revealed)');
    if (target) reveal(target);
  });

  return {mount};
})();
