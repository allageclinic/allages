(function () {
  "use strict";

  const storageKey = "allage-text-size";
  const root = document.documentElement;

  function storedSize() {
    try {
      return localStorage.getItem(storageKey) === "large"
        ? "large"
        : "standard";
    } catch {
      return root.dataset.textSize === "large" ? "large" : "standard";
    }
  }

  function syncCalculator() {
    const frame = document.getElementById("bmiCalculator");
    if (frame?.contentWindow) {
      const origin = window.location.origin;
      frame.contentWindow.postMessage(
        { type: "allage-text-size", size: root.dataset.textSize },
        origin === "null" ? "*" : origin,
      );
    }
  }

  function setTextSize(value, persist = false, announce = false) {
    const size = value === "large" ? "large" : "standard";
    const large = size === "large";
    root.dataset.textSize = size;

    document.querySelectorAll("[data-text-size-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(large));
      button.title = large ? "恢復標準字級" : "放大網站文字";
    });

    if (persist) {
      try {
        localStorage.setItem(storageKey, size);
      } catch {
        // The current page and embedded calculator still work without storage.
      }
    }

    if (announce) {
      const status = document.querySelector("[data-text-size-status]");
      if (status) {
        status.textContent = large
          ? "已開啟大字模式，文字放大百分之二十五。"
          : "已恢復標準字級。";
      }
    }

    syncCalculator();
  }

  // Restore the preference before styles load to avoid a smaller first frame.
  setTextSize(storedSize());

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-text-size-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const size = root.dataset.textSize === "large" ? "standard" : "large";
        setTextSize(size, true, true);
      });
    });

    const frame = document.getElementById("bmiCalculator");
    if (frame) frame.addEventListener("load", syncCalculator);
    setTextSize(root.dataset.textSize);
  });

  window.addEventListener("pageshow", () => setTextSize(storedSize()));

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      setTextSize(event.newValue);
    }
  });

  window.addEventListener("message", (event) => {
    if (
      window.parent !== window &&
      event.source === window.parent &&
      event.origin === window.location.origin &&
      event.data?.type === "allage-text-size"
    ) {
      setTextSize(event.data.size);
    }
  });
})();
