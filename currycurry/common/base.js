(() => {
  const path = window.location.pathname;
  const isSubPage = /\/(curryranking|currymikuzi|currygame)\//.test(path);
  const basePrefix = isSubPage ? '../' : './';
  const mainTopHref = isSubPage ? '../../index.html' : '../index.html';

  const navItems = [
    { key: 'hub', label: 'HUB', href: `${basePrefix}index.html` },
    { key: 'ranking', label: 'RANKING', href: `${basePrefix}curryranking/index.html` },
    { key: 'mikuzi', label: 'OMIKUZI', href: `${basePrefix}currymikuzi/index.html` },
    { key: 'game', label: 'GAME', href: `${basePrefix}currygame/index.html` }
  ];

  // BGM設定（本番のジャズ音源を用意したら normalSrc のファイル名を変更してください）
  const BGM_CONFIG = {
    normalSrc: `${basePrefix}audio/nokutan.mp3`, // 仮：今はノクターン
    secretSrc: `${basePrefix}audio/nokutan.mp3`, // 隠し：ノクターン
    volume: 0.28,
    secretClickTarget: 5, // 何回連続クリックで切り替わるか
    clickResetMs: 600     // 連続クリックと判定する間隔（ミリ秒）
  };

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
          <button type="button" id="bgmToggleBtn" class="nav-bgm-btn" aria-pressed="false">BGM: OFF</button>
        </nav>
      </header>
    `;
  }

  function initBgmPlayer() {
    const toggleBtn = document.getElementById('bgmToggleBtn');
    if (!toggleBtn) return;

    let audioEl = document.getElementById('bgMusic');
    if (!audioEl) {
      audioEl = document.createElement('audio');
      audioEl.id = 'bgMusic';
      audioEl.loop = true;
      audioEl.preload = 'auto';
      document.body.appendChild(audioEl);
    }

    let isSecretMode = false;
    let clickCount = 0;
    let clickResetTimer = null;

    audioEl.src = BGM_CONFIG.normalSrc;
    audioEl.volume = BGM_CONFIG.volume;

    function updateButtonLabel() {
      if (audioEl.paused) {
        toggleBtn.textContent = isSecretMode ? 'NOCTURNE: OFF' : 'BGM: OFF';
        toggleBtn.setAttribute('aria-pressed', 'false');
        toggleBtn.classList.remove('is-playing');
      } else {
        toggleBtn.textContent = isSecretMode ? '♪ NOCTURNE' : 'BGM: ON';
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.classList.add('is-playing');
      }
      toggleBtn.classList.toggle('is-secret', isSecretMode);
    }

    async function tryPlay() {
      try {
        await audioEl.play();
        updateButtonLabel();
        return true;
      } catch (e) {
        updateButtonLabel();
        return false;
      }
    }

    function toggleTrackMode() {
      isSecretMode = !isSecretMode;
      const nextSrc = isSecretMode ? BGM_CONFIG.secretSrc : BGM_CONFIG.normalSrc;
      audioEl.src = nextSrc;
      audioEl.currentTime = 0;
      tryPlay();
    }

    // 初期自動再生にトライ（ブロックされたら最初のユーザー操作で再生）
    tryPlay().then((started) => {
      if (!started) {
        const unlockOnFirstAction = async () => {
          await tryPlay();
        };
        document.addEventListener('pointerdown', unlockOnFirstAction, { once: true });
        document.addEventListener('keydown', unlockOnFirstAction, { once: true });
      }
    });

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();

      clickCount += 1;
      if (clickResetTimer !== null) clearTimeout(clickResetTimer);
      clickResetTimer = setTimeout(() => {
        clickCount = 0;
      }, BGM_CONFIG.clickResetMs);

      if (clickCount >= BGM_CONFIG.secretClickTarget) {
        clickCount = 0;
        toggleTrackMode();
        return;
      }

      if (audioEl.paused) {
        tryPlay();
      } else {
        audioEl.pause();
        updateButtonLabel();
      }
    });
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

  function initSlideshows() {
    const cards = document.querySelectorAll('.inner-card[data-slides]');
    cards.forEach((cardEl) => {
      const imgEl = cardEl.querySelector('img');
      const captionEl = cardEl.querySelector('.inner-card-caption');
      const indicatorEl = cardEl.querySelector('.slide-indicator');
      const prevBtn = cardEl.querySelector('.prev-slide-btn');
      const nextBtn = cardEl.querySelector('.next-slide-btn');

      if (!imgEl) return;

      let slides = [];
      try {
        slides = JSON.parse(cardEl.dataset.slides);
      } catch (e) {
        console.warn('data-slides のJSON形式が正しくありません:', e);
        return;
      }

      if (!Array.isArray(slides) || slides.length === 0) return;

      let currentIndex = 0;
      let timerId = null;
      let fadeTimerId = null;
      const intervalMs = 7000; // 自動切り替え速度を1/2倍（3.5秒 → 7秒）
      const fadeDurationMs = 240;

      function applySlideContent(index) {
        currentIndex = (index + slides.length) % slides.length;
        const item = slides[currentIndex];
        imgEl.src = item.src;
        imgEl.alt = item.alt || 'カレーの写真';
        if (captionEl && item.caption !== undefined) {
          captionEl.textContent = item.caption;
        }
        if (indicatorEl) {
          indicatorEl.textContent = `${currentIndex + 1} / ${slides.length}`;
        }
      }

      function renderSlide(index, immediate = false) {
        if (fadeTimerId !== null) {
          clearTimeout(fadeTimerId);
          fadeTimerId = null;
        }

        if (immediate) {
          applySlideContent(index);
          cardEl.classList.remove('is-fading');
          return;
        }

        cardEl.classList.add('is-fading');

        fadeTimerId = setTimeout(() => {
          applySlideContent(index);

          const finishFadeIn = () => {
            requestAnimationFrame(() => {
              cardEl.classList.remove('is-fading');
            });
          };

          if (imgEl.complete) {
            finishFadeIn();
          } else {
            imgEl.addEventListener('load', finishFadeIn, { once: true });
            imgEl.addEventListener('error', finishFadeIn, { once: true });
          }
        }, fadeDurationMs);
      }

      function startAutoPlay() {
        stopAutoPlay();
        timerId = setInterval(() => {
          renderSlide(currentIndex + 1);
        }, intervalMs);
      }

      function stopAutoPlay() {
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          renderSlide(currentIndex - 1);
          startAutoPlay();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          renderSlide(currentIndex + 1);
          startAutoPlay();
        });
      }

      cardEl.addEventListener('mouseenter', stopAutoPlay);
      cardEl.addEventListener('mouseleave', startAutoPlay);

      renderSlide(0, true);
      startAutoPlay();
    });
  }

  window.acceleratedScroll = acceleratedScroll;
  window.scrollToTarget = scrollToTarget;
  window.updateBgEffect = updateBgEffect;

  document.addEventListener('DOMContentLoaded', () => {
    const bgEl = document.getElementById('bgVisual');
    if (bgEl && bgEl.dataset.bg) {
      bgEl.style.backgroundImage = `url('${bgEl.dataset.bg}')`;
    }
    renderHeader();
    initBgmPlayer();
    updateBgEffect();
    initSlideshows();
  });

  window.addEventListener('scroll', updateBgEffect, { passive: true });
})();