(() => {
  const path = window.location.pathname;
  const isSubPage = /\/(curryranking|currymikuzi|currygame)\//.test(path);
  const basePrefix = isSubPage ? '../' : './';
  const mainTopHref = isSubPage ? '../../index.html' : '../index.html';
  // base.js の初期化処理に追加
  const bgVisual = document.getElementById('bgVisual');
  if (bgVisual && bgVisual.dataset.bg) {
    bgVisual.style.backgroundImage = `url('${bgVisual.dataset.bg}')`;
  }
  const navItems = [
    { key: 'hub', label: 'HUB', href: `${basePrefix}index.html` },
    { key: 'ranking', label: 'RANKING', href: `${basePrefix}curryranking/index.html` },
    { key: 'mikuzi', label: 'OMIKUZI', href: `${basePrefix}currymikuzi/index.html` },
    { key: 'game', label: 'GAME', href: `${basePrefix}currygame/index.html` }
  ];

  function detectActiveKey() {
    if (path.includes('/curryranking/')) return 'ranking';
    if (path.includes('/currymikuzi/')) return 'mikuzi';
    if (path.includes('/currygame/')) return 'game';
    return 'hub';
  }


  
  function renderHeader() {
    const mount = document.getElementById('common-header');
    if (!mount) return;

    const activeKey = detectActiveKey();
    const linksHtml = navItems
      .map((item) => {
        const activeClass = item.key === activeKey ? ' class="is-active"' : '';
        return `<a href="${item.href}"${activeClass}>${item.label}</a>`;
      })
      .join('');

    mount.innerHTML = `
      <header class="site-header">
        <a href="${basePrefix}index.html" class="nav-title">CURRY <span>YUMMY</span></a>
        <nav class="nav-links" aria-label="特設サイトナビゲーション">
          ${linksHtml}
          <a href="${mainTopHref}" style="color:#888;">MAIN TOP</a>
        </nav>
      </header>
    `;
  }

  function updateBgEffect() {
    const bgVisual = document.getElementById('bgVisual');
    const bgOverlay = document.getElementById('bgOverlay');
    if (!bgVisual && !bgOverlay) return;

    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight || 800;
    const progress = Math.min(Math.max(scrollY / (windowHeight * 0.7), 0), 1);

    if (bgVisual) {
      bgVisual.style.filter = `blur(${progress * 14}px)`;
    }
    if (bgOverlay) {
      bgOverlay.style.background = `radial-gradient(circle at center, rgba(0, 0, 0, ${0.35 + progress * 0.35}) 0%, rgba(0, 0, 0, ${0.88 + progress * 0.1}) 100%)`;
    }
  }

  function acceleratedScroll(targetY, duration = 750) {
    const startY = window.scrollY;
    const distance = targetY - startY;
    let startTime = null;

    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = t * t * t;
      window.scrollTo(0, startY + distance * eased);
      updateBgEffect();
      if (elapsed < duration) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  function scrollToTarget(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 64;
    acceleratedScroll(Math.max(top, 0), 650);
  }

  window.acceleratedScroll = acceleratedScroll;
  window.scrollToTarget = scrollToTarget;
  window.updateBgEffect = updateBgEffect;

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    updateBgEffect();
  });
  window.addEventListener('scroll', updateBgEffect, { passive: true });
})();