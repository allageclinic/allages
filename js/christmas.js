(function () {
  "use strict";

  // 節慶設定集中於此；正式上線請維持 debug: false。
  const christmasConfig = {
    enabled: true,
    debug: false,
    decorations: true, // 冬青、緞帶與懸掛飾球，可獨立關閉。
    startDate: "12-20",
    endDate: "12-25", // 含當日；台灣時間 12/26 00:00 起停用。
    duration: 4800, // 毫秒，最多 5000；包含淡入 500、淡出 1000。
    desktopCount: 38,
    tabletCount: 26,
    mobileCount: 16
  };

  const scriptUrl = document.currentScript.src;
  const hero = document.getElementById("carouselExampleFade");
  if (!hero || hero.dataset.christmasInitialized) return;
  hero.dataset.christmasInitialized = "true";

  function isChristmas() {
    if (!christmasConfig.enabled) return false;
    if (christmasConfig.debug) return true;

    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Taipei",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const monthDay = parts.find((part) => part.type === "month").value + "-" +
      parts.find((part) => part.type === "day").value;
    return monthDay >= christmasConfig.startDate && monthDay <= christmasConfig.endDate;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const banner = hero.querySelector(".carousel-inner");
  const pauseButton = hero.querySelector(".carousel-pause");
  function canPlay() {
    return isChristmas() && !reducedMotion.matches && !document.hidden &&
      pauseButton?.getAttribute("aria-pressed") !== "true";
  }

  // 非節慶或減少動態效果時，連樣式檔與動畫 DOM 都不建立。
  if (!banner || !canPlay()) return;

  const events = new AbortController();
  const eventOptions = { signal: events.signal };
  let overlay = null;
  let stylesheet = null;
  let fade = null;
  let frame = null;
  let timer = null;
  let finished = false;

  function cleanup() {
    if (finished) return;
    finished = true;
    events.abort();
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    fade?.cancel();
    overlay?.remove();
    stylesheet?.remove();
    fade = overlay = stylesheet = frame = timer = null;
  }

  // 只監聽既有按鈕，不介入 Bootstrap 輪播的暫停與播放邏輯。
  pauseButton?.addEventListener("click", cleanup, eventOptions);
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) cleanup();
  }, eventOptions);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cleanup();
  }, eventOptions);
  window.addEventListener("pagehide", cleanup, eventOptions);

  const random = (min, max) => min + Math.random() * (max - min);
  const svgNamespace = "http://www.w3.org/2000/svg";

  function makeShape(type) {
    if (type === "snow") return document.createElement("span");

    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("d", type === "star"
      ? "M12 1.5 14.6 9.4 22.5 12 14.6 14.6 12 22.5 9.4 14.6 1.5 12 9.4 9.4Z"
      : "M12 2V22M3.34 7 20.66 17M3.34 17 20.66 7" +
        "M9 4 12 7 15 4M9 20 12 17 15 20" +
        "M3.57 10.6 7.67 9.5 6.57 5.4M17.43 18.6 16.33 14.5 20.43 13.4" +
        "M6.57 18.6 7.67 14.5 3.57 13.4M20.43 10.6 16.33 9.5 17.43 5.4");
    svg.append(path);
    return svg;
  }

  function makeDecorations(mobile) {
    const decorations = document.createElement("div");
    decorations.className = "christmas-decorations";
    // 固定的內嵌 SVG，無外部素材、圖片請求或可互動元素。
    decorations.innerHTML = mobile ? `
      <svg class="christmas-decoration christmas-decoration-mobile" viewBox="0 0 64 140" aria-hidden="true" focusable="false">
        <path d="M0 9Q20 4 48 19" fill="none" stroke="#64824d" stroke-width="2"/>
        <path d="M3 8 2 0 10 4 15 0 18 8 26 10 20 16 22 23 13 21 8 26 6 17 0 14Z" fill="#52764a"/>
        <path d="M26 12 30 3 35 9 44 7 44 15 53 19 44 23 41 31 35 25 27 26 29 19 22 16Z" fill="#6b8b50"/>
        <path d="M7 12Q2 3 11 2Q19 1 20 13Q11 21 6 16Z" fill="#fff1cf"/>
        <path d="M20 13Q24 0 32 6Q39 13 23 17Z" fill="#f1d89e"/>
        <circle cx="20" cy="14" r="3.5" fill="#e7c77d"/>
        <circle cx="38" cy="21" r="3.2" fill="#b95148"/>
        <circle cx="45" cy="24" r="2.8" fill="#ca6756"/>
        <g class="christmas-hanging" style="--christmas-anchor: 14px 23px; --christmas-hang-delay: -1.2s">
          <path d="M14 23V80" stroke="#d4ad61" stroke-width="0.8"/>
          <path d="M11 79H17V84H11Z" fill="#d4ad61"/>
          <circle cx="14" cy="95" r="12" fill="#52764a"/>
          <path d="M4 91 9 88 14 91 19 88 24 91M4 99 9 96 14 99 19 96 24 99" fill="none" stroke="#fff1cf" stroke-width="1.4" stroke-linecap="round"/>
        </g>
        <g class="christmas-hanging" style="--christmas-anchor: 40px 25px; --christmas-hang-delay: -3s">
          <path d="M40 25V48" stroke="#d4ad61" stroke-width="0.8"/>
          <path d="m40 47 2.1 4.2 4.6.7-3.3 3.2.8 4.6-4.2-2.2-4.2 2.2.8-4.6-3.3-3.2 4.6-.7Z" fill="#d4ad61"/>
        </g>
      </svg>` : `
      <svg class="christmas-decoration christmas-decoration-left" viewBox="0 0 160 240" aria-hidden="true" focusable="false">
        <path d="M-6 18Q47 9 108 26L157 16M31 17 17 62M83 21 101 45" fill="none" stroke="#64824d" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M2 16 0 3 12 8 20 0 25 12 38 14 30 24 33 36 19 33 10 42 8 28-3 23Z" fill="#52764a"/>
        <path d="M18 38 8 43 12 51 3 61 14 62 17 73 26 65 37 67 33 56 40 48 28 46 28 35Z" fill="#6b8b50"/>
        <path d="M57 16 62 3 71 11 82 6 84 19 98 24 86 30 83 42 72 34 60 38 63 25 51 22Z" fill="#52764a"/>
        <path d="M98 25 105 13 113 20 126 14 126 26 138 33 125 37 121 48 112 41 100 45 102 34 92 31Z" fill="#6b8b50"/>
        <path d="M132 20 137 8 144 13 154 5 156 17 165 23 153 28 148 38 141 30 130 31 134 25 125 22Z" fill="#52764a"/>
        <path d="M37 20Q7-13 1 10Q-4 30 34 31Z" fill="#fff1cf" stroke="#e7cb8c" stroke-width="0.8"/>
        <path d="M38 21Q50-10 66 3Q79 20 43 29Z" fill="#f8e8bb" stroke="#e7cb8c" stroke-width="0.8"/>
        <path d="M34 28 21 68 35 63 42 72 45 29Z" fill="#fff1cf"/>
        <path d="M43 26 52 61 58 53 69 56 50 23Z" fill="#f1d89e"/>
        <ellipse cx="39" cy="25" rx="7" ry="6" fill="#e7c77d"/>
        <g fill="#b95148"><circle cx="83" cy="28" r="5"/><circle cx="92" cy="34" r="4.5"/><circle cx="88" cy="19" r="4"/></g>
        <g fill="#ca6756"><circle cx="126" cy="25" r="4.5"/><circle cx="134" cy="32" r="4"/></g>
        <g class="christmas-hanging" style="--christmas-anchor: 28px 59px; --christmas-hang-delay: -1.1s">
          <path d="M28 59V151" fill="none" stroke="#d4ad61" stroke-width="1"/>
          <path d="M24 149H32V156H24Z" fill="#d4ad61"/>
          <circle cx="28" cy="175" r="20" fill="#ba584d"/>
          <path d="M28 163V187M16 175H40M20 167 36 183M20 183 36 167" fill="none" stroke="#fff3d9" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M18 159Q25 155 30 157" fill="none" stroke="#d78673" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <g class="christmas-hanging" style="--christmas-anchor: 78px 35px; --christmas-hang-delay: -3.4s">
          <path d="M78 35V97" fill="none" stroke="#d4ad61" stroke-width="1"/>
          <path d="M74 95H82V102H74Z" fill="#d4ad61"/>
          <circle cx="78" cy="118" r="18" fill="#f8e8bb" stroke="#ddbe7d" stroke-width="0.8"/>
          <path d="M63 113Q78 102 93 113M63 123Q78 134 93 123" fill="none" stroke="#78935a" stroke-width="3" stroke-linecap="round"/>
          <g fill="#78935a"><circle cx="72" cy="118" r="2"/><circle cx="84" cy="118" r="2"/></g>
        </g>
        <g class="christmas-hanging" style="--christmas-anchor: 133px 31px; --christmas-hang-delay: -2s">
          <path d="M133 31V65" fill="none" stroke="#d4ad61" stroke-width="1"/>
          <path d="m133 64 4 8 9 1.3-6.5 6.4 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6.4 9-1.3Z" fill="#d4ad61"/>
        </g>
      </svg>
      <svg class="christmas-decoration christmas-decoration-right" viewBox="0 0 80 240" aria-hidden="true" focusable="false">
        <g class="christmas-hanging" style="--christmas-anchor: 22px 0px; --christmas-hang-delay: -2.8s">
          <path d="M22 0V89" fill="none" stroke="#d4ad61" stroke-width="0.9"/>
          <path d="M19 87H25V94H19Z" fill="#d4ad61"/>
          <circle cx="22" cy="111" r="19" fill="#446b4c"/>
          <path d="M7 105 14.5 100 22 105 29.5 100 37 105M7 117 14.5 112 22 117 29.5 112 37 117" fill="none" stroke="#f6e8c4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14 95Q19 92 25 93" fill="none" stroke="#799467" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <g class="christmas-hanging" style="--christmas-anchor: 58px 0px; --christmas-hang-delay: -0.6s">
          <path d="M58 0V154" fill="none" stroke="#d4ad61" stroke-width="0.9"/>
          <path d="M55 152H61V158H55Z" fill="#d4ad61"/>
          <circle cx="58" cy="175" r="18" fill="#ba584d"/>
          <path d="M43 167Q51 163 58 169T73 171M42 178Q50 174 58 180T72 181" fill="none" stroke="#fff1cf" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <path d="M49 49V59M44 54H54M46 51 52 57M46 57 52 51M15 166V174M11 170H19" fill="none" stroke="#d4ad61" stroke-width="0.8" stroke-linecap="round"/>
        <g fill="#d4ad61"><circle cx="64" cy="116" r="1.3"/><circle cx="9" cy="62" r="1.2"/><circle cx="34" cy="202" r="1.3"/></g>
      </svg>`;
    return decorations;
  }

  function play() {
    if (finished) return;
    if (!canPlay()) return cleanup();

    const mobile = window.innerWidth < 768;
    const count = mobile ? christmasConfig.mobileCount : window.innerWidth < 1024
      ? christmasConfig.tabletCount : christmasConfig.desktopCount;
    const snowCount = Math.round(count * 0.7);
    const starCount = Math.round(count * 0.1);
    const centerCount = mobile ? 0 : Math.round(count * 0.08);
    const duration = Math.min(5000, Math.max(1500, christmasConfig.duration));
    const sizes = {
      snow: [[3, 6], [5, 9], [8, 13]],
      crystal: [[8, 11], [11, 16], [16, 22]],
      star: [[6, 8], [8, 12], [12, 18]]
    };

    overlay = document.createElement("div");
    overlay.className = "christmas-overlay";
    overlay.setAttribute("aria-hidden", "true");
    const particles = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const type = i < snowCount ? "snow" : i < count - starCount ? "crystal" : "star";
      const depth = i % 3;
      const size = Math.max(3, random(...sizes[type][depth]) * (mobile ? 0.7 : 1));
      const fallDuration = 12 - size * 0.28 + random(0, 2);
      // 手機完全避開中央；桌機／平板僅約 8% 粒子分布於中央。
      const left = i < centerCount ? random(36, 64) : i % 2 === 0
        ? random(2, mobile ? 12 : 23) : random(mobile ? 88 : 77, 98);
      const rotation = random(0, 180);
      const turn = i % 3 === 0 ? random(-35, 35) : 0;
      const particle = document.createElement("span");
      particle.className = "christmas-particle christmas-depth-" + depth;
      const properties = {
        "--christmas-left": left + "%",
        "--christmas-size": size + "px",
        "--christmas-opacity": random(0.3 + depth * 0.2, 0.5 + depth * 0.2),
        "--christmas-fall-duration": fallDuration + "s",
        "--christmas-fall-delay": -random(0, fallDuration) + "s",
        "--christmas-drift": random(mobile ? -4 : -10, mobile ? 4 : 10) + "px",
        "--christmas-sway": random(mobile ? 2 : 4, mobile ? 5 : 11) + "px",
        "--christmas-sway-duration": random(3.4, 6.5) + "s",
        "--christmas-sway-delay": -random(0, 6.5) + "s",
        "--christmas-rotation-from": rotation + "deg",
        "--christmas-rotation-middle": rotation + turn / 2 + "deg",
        "--christmas-rotation-to": rotation + turn + "deg"
      };
      Object.entries(properties).forEach(([key, value]) => particle.style.setProperty(key, value));
      const shape = makeShape(type);
      shape.classList.add("christmas-flake", "christmas-" + type);
      particle.append(shape);
      particles.append(particle);
    }

    overlay.append(particles);
    if (christmasConfig.decorations) overlay.append(makeDecorations(mobile));
    // carousel-inner 的定位與裁切沿用現有樣式，不覆蓋下方控制列。
    banner.append(overlay);
    fade = overlay.animate([
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 500 / duration },
      { opacity: 1, offset: (duration - 1000) / duration },
      { opacity: 0, offset: 1 }
    ], { duration, fill: "both" });
    fade.addEventListener("finish", cleanup, { once: true, signal: events.signal });
    // 保底計時器；離頁、暫停、切換動態偏好及正常結束皆共用清理流程。
    timer = window.setTimeout(cleanup, duration);
  }

  function loadStyles() {
    if (finished) return;
    if (!canPlay()) return cleanup();
    stylesheet = document.createElement("link");
    stylesheet.className = "christmas-styles";
    stylesheet.rel = "stylesheet";
    stylesheet.href = new URL("../css/christmas.css?v=20261223-2", scriptUrl).href;
    stylesheet.addEventListener("load", play, { once: true, signal: events.signal });
    stylesheet.addEventListener("error", cleanup, { once: true, signal: events.signal });
    document.head.append(stylesheet);
  }

  function afterBanner() {
    if (finished || frame !== null) return;
    // 讓優先載入的 Banner 先繪製，再非阻塞地載入節慶樣式。
    frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(loadStyles);
    });
  }

  const image = banner.querySelector(".active img");
  if (image && !image.complete) {
    image.addEventListener("load", afterBanner, { once: true, signal: events.signal });
    image.addEventListener("error", afterBanner, { once: true, signal: events.signal });
  } else {
    afterBanner();
  }
})();
