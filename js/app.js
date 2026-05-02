/* global VAULT_REASONS */
(() => {
  "use strict";

  const TULIPS = 31;
  const PETALS_PER_TULIP = 6;
  const TOTAL_DAYS = TULIPS * PETALS_PER_TULIP;

  const reasons = Array.isArray(window.VAULT_REASONS) ? window.VAULT_REASONS : [];

  function ensureReasons() {
    if (reasons.length === TOTAL_DAYS) return;
    for (let i = reasons.length; i < TOTAL_DAYS; i += 1) {
      reasons.push(`Day ${i + 1}: I chose you again—with steady, gentle intention.`);
    }
  }

  function dayForTulipSlot(tulipIndex0, petalSlot0) {
    return tulipIndex0 * PETALS_PER_TULIP + petalSlot0 + 1;
  }

  function truncateSnippet(text, maxChars) {
    const t = text.trim();
    if (t.length <= maxChars) return t;
    return `${t.slice(0, Math.max(0, maxChars - 1)).trim()}…`;
  }

  function createPetalLayer() {
    const host = document.querySelector(".petals");
    if (!host) return;

    const frag = document.createDocumentFragment();
    const count = 18;

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "petal";
      const x = 4 + ((i * 37) % 92);
      const delay = (i * 1.35) % 17;
      const duration = 22 + ((i * 3) % 18);
      const dx = -25 + ((i * 11) % 50);
      const rot = 160 + ((i * 17) % 200);
      const w = 12 + (i % 4);
      const h = 18 + (i % 7);

      el.style.setProperty("--x", `${x}%`);
      el.style.setProperty("--delay", `${delay}s`);
      el.style.setProperty("--dur", `${duration}s`);
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.setProperty("--w", `${w}px`);
      el.style.setProperty("--h", `${h}px`);

      frag.appendChild(el);
    }

    host.appendChild(frag);
  }

  /**
   * Photo filenames: `assets/{day}.{ext}` where day is 1–186 (same index as “Day N”).
   * Extensions are tried in order until one loads (see `DAY_IMAGE_EXTENSIONS` in reasons.js).
   */
  function getDayImageUrlList(day) {
    const folder = String(window.DAY_IMAGE_FOLDER || "assets").replace(/\/+$/, "");
    let exts;
    if (Array.isArray(window.DAY_IMAGE_EXTENSIONS) && window.DAY_IMAGE_EXTENSIONS.length > 0) {
      exts = window.DAY_IMAGE_EXTENSIONS.map((e) => String(e).replace(/^\./, "").toLowerCase());
    } else {
      exts = [String(window.DAY_IMAGE_EXT || "png").replace(/^\./, "").toLowerCase()];
    }
    return exts.map((ext) => `${folder}/${day}.${ext}`);
  }

  /** First candidate URL (legacy / previews). Prefer `loadDayImageWithFallbacks` for real loads. */
  function getDayImageSrc(day) {
    const urls = getDayImageUrlList(day);
    return urls[0] || "";
  }

  /**
   * Sets img.src by trying each extension until `onLoad` or all fail (`onAllFailed`).
   * HEIC may only render in Safari; other browsers fall through to png/jpg if present.
   */
  function loadDayImageWithFallbacks(img, day, callbacks) {
    const urls = getDayImageUrlList(day);
    const { onLoad, onAllFailed } = callbacks || {};
    let i = 0;

    function tryNext() {
      if (i >= urls.length) {
        img.onload = null;
        img.onerror = null;
        onAllFailed?.();
        return;
      }
      const url = urls[i];
      i += 1;
      img.onload = () => {
        img.onerror = null;
        onLoad?.();
      };
      img.onerror = () => {
        tryNext();
      };
      img.src = url;
    }

    img.removeAttribute("src");
    tryNext();
  }

  /**
   * One SVG = one flower. Bloom is drawn first; stem is drawn after so green exits the cup (no gap).
   * pullX biases the stem toward scene center so stalks gather into the vase mouth.
   */
  function tulipBaseMarkup(pullX = 0) {
    /* Stronger pull + wider clamp so outer blooms still angle into the vase mouth */
    const p = Math.max(-46, Math.min(46, pullX));
    /* Pull stem tips toward local center so scene endpoints gather under the vase mouth */
    const rawEnd = 36 + p * 1.14;
    const endX = Math.max(14, Math.min(58, rawEnd)).toFixed(2);
    const ex = Number(endX);
    /* Straight exit from cup (no gap), then bend; mid controls biased toward x≈36 longer */
    const c1x = 36;
    const c1y = 94;
    const c2x = (36 + (ex - 36) * 0.42 + p * 0.05).toFixed(2);
    const c2y = 232;
    const leafM = (34 + p * 0.12).toFixed(2);
    /* End stem slightly above SVG floor so tips tuck under vase rim + clip mask */
    const stemD = `M36 72 C${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} 354`;
    return `
      <svg class="bouquet__tulip-svg bouquet__tulip-svg--base" viewBox="0 0 72 364" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <path
          d="M36 72 C14 69 6 42 12 22 C15 14 26 9 36 14 C46 9 57 14 60 22 C66 42 58 69 36 72 Z"
          fill="url(#tulipRearGrad)"
          opacity="0.78"
        />
        <path
          d="M36 72 C11 69 2 36 9 15 C12 7 24 3 36 10 C48 3 60 7 63 15 C70 36 61 69 36 72 Z"
          fill="url(#tulipBloomGrad)"
          stroke="#dcd2c6"
          stroke-width="0.75"
        />
        <path
          d="${stemD}"
          stroke="#2d4a30"
          stroke-width="4"
          stroke-linecap="round"
          fill="none"
        />
        <path
          d="${stemD}"
          stroke="#5d8a5e"
          stroke-width="1.65"
          stroke-linecap="round"
          fill="none"
          opacity="0.4"
        />
        <path
          d="M${leafM} 148 Q14 138 8 158 Q18 148 32 152 Q${leafM} 148 ${leafM} 148"
          fill="url(#tulipLeafGrad)"
          opacity="0.88"
        />
        <path
          d="M36 72 L36 12 M20 18 Q36 11 52 18"
          stroke="rgba(120,95,75,0.18)"
          stroke-width="0.9"
          fill="none"
          stroke-linecap="round"
        />
        <path
          d="M10 15 Q23 6 36 10 Q49 6 62 15"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          stroke-width="1.05"
          stroke-linecap="round"
        />
        <path
          d="M22 26 Q28 13 36 10"
          fill="none"
          stroke="rgba(255,255,255,0.72)"
          stroke-width="1.35"
          stroke-linecap="round"
        />
      </svg>
    `;
  }

  /** Cup + day label — matches bloom section in tulipBaseMarkup() for alignment. */
  function tulipBloomMarkup(displayNum) {
    return `
      <span class="bouquet__tulip-visual" aria-hidden="true">
        <svg class="bouquet__tulip-svg bouquet__tulip-svg--bloom" viewBox="0 0 72 88" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
          <path
            d="M36 72 C14 69 6 42 12 22 C15 14 26 9 36 14 C46 9 57 14 60 22 C66 42 58 69 36 72 Z"
            fill="url(#tulipRearGrad)"
            opacity="0.78"
          />
          <path
            d="M36 72 C11 69 2 36 9 15 C12 7 24 3 36 10 C48 3 60 7 63 15 C70 36 61 69 36 72 Z"
            fill="url(#tulipBloomGrad)"
            stroke="#dcd2c6"
            stroke-width="0.75"
          />
          <path
            d="M36 72 L36 12 M20 18 Q36 11 52 18"
            stroke="rgba(120,95,75,0.18)"
            stroke-width="0.9"
            fill="none"
            stroke-linecap="round"
          />
          <path
            d="M10 15 Q23 6 36 10 Q49 6 62 15"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            stroke-width="1.05"
            stroke-linecap="round"
          />
          <path
            d="M22 26 Q28 13 36 10"
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            stroke-width="1.35"
            stroke-linecap="round"
          />
        </svg>
        <span class="bouquet__tulip-num">${displayNum}</span>
      </span>
    `;
  }

  /**
   * Phyllotaxis (sunflower) spiral: even packing, fanning from a point above the vase.
   * Golden angle = 2π/φ² — Vogel / sunflower model (r ∝ √n).
   */
  function bouquetPlacement(index0) {
    const PHI = (1 + Math.sqrt(5)) / 2;
    const goldenAngle = (2 * Math.PI) / (PHI * PHI);
    const n = index0 + 1;
    const theta = n * goldenAngle;
    const scale = 4.05;
    const r = scale * Math.sqrt(n);
    const cx = 50;
    const cy = 36.5;
    /* Ellipse so the spiral reads more “upward” above the neck */
    let x = cx + r * Math.cos(theta) * 0.94;
    let y = cy + r * Math.sin(theta) * 0.76;
    /* Soft keep inside the bouquet cluster without wrecking the spiral */
    x = Math.min(86, Math.max(14, x));
    y = Math.min(72, Math.max(17, y));
    const tilt = Math.sin(theta) * 5.5 + Math.cos(theta * 0.75) * 2.5;
    /* Higher y (lower on screen, toward vase) → higher z-index */
    const z = 80 + Math.round(y * 14) + index0;
    return { x, y, tilt, z };
  }

  function buildBouquet() {
    const baseHost = document.getElementById("bouquet-base");
    const bloomHost = document.getElementById("bouquet");
    if (!baseHost || !bloomHost) return;

    const baseFrag = document.createDocumentFragment();
    const bloomsFrag = document.createDocumentFragment();

    for (let t = 0; t < TULIPS; t += 1) {
      const startDay = dayForTulipSlot(t, 0);
      const endDay = dayForTulipSlot(t, PETALS_PER_TULIP - 1);
      const pos = bouquetPlacement(t);
      const transform = `translate(-50%, -36%) rotate(${pos.tilt}deg)`;
      const z = String(pos.z);

      const baseWrap = document.createElement("div");
      baseWrap.className = "bouquet__layer-wrap bouquet__layer-wrap--base";
      baseWrap.style.left = `${pos.x}%`;
      baseWrap.style.top = `${pos.y}%`;
      baseWrap.style.zIndex = z;
      baseWrap.style.transform = transform;
      const stemPull = (50 - pos.x) * 1.28;
      baseWrap.innerHTML = tulipBaseMarkup(stemPull);
      baseFrag.appendChild(baseWrap);

      const bloomWrap = document.createElement("div");
      bloomWrap.className = "bouquet__layer-wrap bouquet__layer-wrap--bloom";
      bloomWrap.setAttribute("role", "listitem");
      bloomWrap.style.left = `${pos.x}%`;
      bloomWrap.style.top = `${pos.y}%`;
      bloomWrap.style.zIndex = z;
      bloomWrap.style.transform = transform;

      const visualHost = document.createElement("div");
      visualHost.className = "bouquet__tulip-visual-host";
      visualHost.innerHTML = tulipBloomMarkup(t + 1);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bouquet__tulip bouquet__tulip--hit";
      btn.dataset.tulipIndex = String(t);
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-controls", "tulip-bloom");
      btn.setAttribute(
        "aria-label",
        `Tulip ${t + 1}. Days ${startDay} through ${endDay}. Opens six petals.`
      );

      btn.addEventListener("click", () => {
        if (typeof window.openTulipBloom === "function") window.openTulipBloom(t);
      });

      function pairBaseHover(on) {
        baseWrap.classList.toggle("bouquet__base-pair-hover", on);
      }
      btn.addEventListener("mouseenter", () => pairBaseHover(true));
      btn.addEventListener("mouseleave", () => pairBaseHover(false));
      btn.addEventListener("focus", () => pairBaseHover(true));
      btn.addEventListener("blur", () => pairBaseHover(false));

      bloomWrap.appendChild(visualHost);
      bloomWrap.appendChild(btn);
      bloomsFrag.appendChild(bloomWrap);
    }

    baseHost.appendChild(baseFrag);
    bloomHost.appendChild(bloomsFrag);
  }

  function setupTulipBloom() {
    const overlay = document.getElementById("tulip-bloom");
    const closeBtn = document.getElementById("tulip-bloom-close");
    const dismiss = document.getElementById("tulip-bloom-dismiss");
    const titleEl = document.getElementById("tulip-bloom-title");
    const rangeEl = document.getElementById("tulip-bloom-range");
    const fan = document.getElementById("tulip-fan");

    if (!overlay || !closeBtn || !dismiss || !titleEl || !rangeEl || !fan) return;

    let closeTimer = 0;
    const CLOSE_MS = 380;

    function closeTulipBloom() {
      overlay.classList.remove("tulip-overlay--visible");
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        overlay.hidden = true;
        overlay.setAttribute("aria-hidden", "true");
        fan.innerHTML = "";
        const od = document.getElementById("reason-detail");
        if (od && od.hidden) {
          document.documentElement.style.overflow = "";
        }
      }, CLOSE_MS);
    }

    function openTulipBloom(tulipIndex0) {
      const startDay = dayForTulipSlot(tulipIndex0, 0);
      const endDay = dayForTulipSlot(tulipIndex0, PETALS_PER_TULIP - 1);

      titleEl.textContent = `Tulip ${tulipIndex0 + 1}`;
      rangeEl.textContent = `Days ${startDay}–${endDay} · six petals`;

      fan.innerHTML = "";
      const frag = document.createDocumentFragment();

      for (let slot = 0; slot < PETALS_PER_TULIP; slot += 1) {
        const day = dayForTulipSlot(tulipIndex0, slot);
        const reasonText = reasons[day - 1] || "";
        const snippet = truncateSnippet(reasonText, 96);
        const petal = document.createElement("button");
        petal.type = "button";
        petal.className = "reason-petal";
        petal.dataset.day = String(day);
        petal.style.setProperty("--a", `${slot * 60 - 90}deg`);
        petal.setAttribute("role", "listitem");
        petal.setAttribute("aria-label", `Day ${day}. Open full reason and photo.`);

        const shape = document.createElement("span");
        shape.className = "reason-petal__shape";

        const imgEl = document.createElement("img");
        imgEl.className = "reason-petal__img";
        imgEl.alt = "";
        imgEl.loading = "lazy";
        imgEl.decoding = "async";

        const veil = document.createElement("span");
        veil.className = "reason-petal__veil";
        veil.setAttribute("aria-hidden", "true");

        const dayLab = document.createElement("span");
        dayLab.className = "reason-petal__day";
        dayLab.textContent = `Day ${day}`;

        const sn = document.createElement("span");
        sn.className = "reason-petal__snippet";
        sn.textContent = snippet;

        shape.appendChild(imgEl);
        shape.appendChild(veil);
        shape.appendChild(dayLab);
        shape.appendChild(sn);
        petal.appendChild(shape);

        loadDayImageWithFallbacks(imgEl, day, {
          onLoad: () => {},
          onAllFailed: () => {
            imgEl.hidden = true;
          },
        });

        petal.addEventListener("click", () => {
          if (typeof window.openReasonDetail === "function") window.openReasonDetail(day);
        });
        frag.appendChild(petal);
      }

      fan.appendChild(frag);

      overlay.hidden = false;
      overlay.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";

      window.requestAnimationFrame(() => {
        overlay.classList.add("tulip-overlay--visible");
      });

      window.requestAnimationFrame(() => {
        closeBtn.focus({ preventScroll: true });
      });
    }

    closeBtn.addEventListener("click", closeTulipBloom);
    dismiss.addEventListener("click", closeTulipBloom);

    window.openTulipBloom = openTulipBloom;
    window.closeTulipBloom = closeTulipBloom;
  }

  function setupReasonDetail() {
    const overlay = document.getElementById("reason-detail");
    const closeBtn = document.getElementById("reason-detail-close");
    const dismiss = document.getElementById("reason-detail-dismiss");
    const eyebrow = document.getElementById("reason-detail-eyebrow");
    const textEl = document.getElementById("reason-detail-text");
    const img = document.getElementById("reason-detail-img");

    if (!overlay || !closeBtn || !dismiss || !eyebrow || !textEl || !img) return;

    let lastFocus = null;
    let closeTimer = 0;
    const CLOSE_MS = 420;

    function closeReasonDetail() {
      overlay.classList.remove("reason-overlay--visible");
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        overlay.hidden = true;
        overlay.setAttribute("aria-hidden", "true");
        img.removeAttribute("src");
        img.alt = "";
        img.hidden = false;
        const tulipEl = document.getElementById("tulip-bloom");
        if (!tulipEl || tulipEl.hidden) {
          document.documentElement.style.overflow = "";
        }
        if (lastFocus && typeof lastFocus.focus === "function") {
          lastFocus.focus({ preventScroll: true });
        }
      }, CLOSE_MS);
    }

    function openReasonDetail(day) {
      if (typeof window.closeTulipBloom === "function") {
        const tulipEl = document.getElementById("tulip-bloom");
        if (tulipEl && !tulipEl.hidden) {
          tulipEl.classList.remove("tulip-overlay--visible");
          tulipEl.hidden = true;
          tulipEl.setAttribute("aria-hidden", "true");
          const fan = document.getElementById("tulip-fan");
          if (fan) fan.innerHTML = "";
        }
      }

      const reasonText = reasons[day - 1] || `Day ${day}: I chose you—quietly, surely, again.`;
      lastFocus = document.activeElement;

      eyebrow.textContent = `Day ${day}`;
      textEl.textContent = reasonText;

      img.hidden = false;
      img.removeAttribute("hidden");
      img.alt = `A memory from us — day ${day}`;

      loadDayImageWithFallbacks(img, day, {
        onLoad: () => {
          img.hidden = false;
        },
        onAllFailed: () => {
          img.hidden = true;
        },
      });

      window.requestAnimationFrame(() => {
        if (img.complete && img.naturalWidth > 0) {
          img.hidden = false;
        }
      });

      overlay.hidden = false;
      overlay.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";

      window.requestAnimationFrame(() => {
        overlay.classList.add("reason-overlay--visible");
      });

      window.requestAnimationFrame(() => {
        closeBtn.focus({ preventScroll: true });
      });
    }

    closeBtn.addEventListener("click", closeReasonDetail);
    dismiss.addEventListener("click", closeReasonDetail);

    window.openReasonDetail = openReasonDetail;
    window.closeReasonDetail = closeReasonDetail;
  }

  function setupEscapeStack() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const reasonEl = document.getElementById("reason-detail");
      const tulipEl = document.getElementById("tulip-bloom");

      if (
        reasonEl &&
        !reasonEl.hidden &&
        reasonEl.classList.contains("reason-overlay--visible")
      ) {
        e.preventDefault();
        window.closeReasonDetail();
        return;
      }

      const hlLb = document.getElementById("highlight-lightbox");
      if (
        hlLb &&
        !hlLb.hidden &&
        hlLb.classList.contains("highlight-lightbox--visible") &&
        typeof window.closeHighlightLightbox === "function"
      ) {
        e.preventDefault();
        window.closeHighlightLightbox();
        return;
      }

      if (
        tulipEl &&
        !tulipEl.hidden &&
        tulipEl.classList.contains("tulip-overlay--visible") &&
        typeof window.closeTulipBloom === "function"
      ) {
        e.preventDefault();
        window.closeTulipBloom();
      }
    });
  }

  function finishLoading() {
    const loading = document.getElementById("loading");
    if (!loading) return;

    loading.classList.add("is-done");
    loading.setAttribute("aria-busy", "false");

    window.setTimeout(() => {
      loading.setAttribute("aria-hidden", "true");
    }, 600);
  }

  function waitForIntro() {
    const minVisible = 850;
    const started = performance.now();

    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve(undefined);

    return Promise.all([fontsReady, new Promise((r) => window.requestAnimationFrame(() => r()))]).then(() => {
      const elapsed = performance.now() - started;
      const wait = Math.max(0, minVisible - elapsed);
      return new Promise((r) => window.setTimeout(r, wait));
    });
  }

  function setupSafeHarborDialog() {
    const openBtn = document.getElementById("safe-harbor-open");
    const dlg = document.getElementById("safe-harbor-dialog");
    const closeBtn = document.getElementById("safe-harbor-close");
    const dismiss = document.getElementById("safe-harbor-dismiss");
    const focusTarget = dlg?.querySelector(".breathing");

    if (!dlg || !closeBtn || !dismiss || !focusTarget) return;

    let lastFocus = null;

    function openDialog() {
      lastFocus = document.activeElement;
      dlg.hidden = false;
      dlg.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";

      window.requestAnimationFrame(() => {
        focusTarget.focus({ preventScroll: true });
      });
    }

    function closeDialog() {
      dlg.hidden = true;
      dlg.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";

      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus({ preventScroll: true });
      }
    }

    function openSafeHarborFromUi() {
      const tulipEl = document.getElementById("tulip-bloom");
      if (tulipEl && !tulipEl.hidden) {
        tulipEl.classList.remove("tulip-overlay--visible");
        tulipEl.hidden = true;
        tulipEl.setAttribute("aria-hidden", "true");
        const fan = document.getElementById("tulip-fan");
        if (fan) fan.innerHTML = "";
      }
      const reasonEl = document.getElementById("reason-detail");
      if (reasonEl && !reasonEl.hidden) {
        reasonEl.classList.remove("reason-overlay--visible");
        reasonEl.hidden = true;
        reasonEl.setAttribute("aria-hidden", "true");
        const ri = document.getElementById("reason-detail-img");
        if (ri) {
          ri.removeAttribute("src");
          ri.hidden = false;
        }
      }
      openDialog();
    }

    if (openBtn) {
      openBtn.addEventListener("click", openSafeHarborFromUi);
    }
    closeBtn.addEventListener("click", closeDialog);
    dismiss.addEventListener("click", closeDialog);

    dlg.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDialog();
      }
    });
  }

  /** Highlights: Love 1…12 thumbnails + petal-style card overlay (separate from tulip flows). */
  function setupHighlightsLightbox() {
    const root = document.getElementById("highlight-lightbox");
    const lbImg = document.getElementById("highlight-lightbox-img");
    const eyebrowEl = document.getElementById("highlight-lightbox-eyebrow");
    const captionEl = document.getElementById("highlight-lightbox-caption");
    const closeBtn = document.getElementById("highlight-lightbox-close");
    const scrim = document.getElementById("highlight-lightbox-dismiss");
    if (!root || !lbImg || !eyebrowEl || !captionEl || !closeBtn || !scrim) return;

    function highlightStem(slotNum) {
      return `Love ${slotNum}`;
    }

    /** Only `Love N.jpg` (N = 1…12). Primary folder + optional fallback; `.jpg` then `.JPG`. */
    function getHighlightImageUrlList(slotNum) {
      const primary = String(window.HIGHLIGHT_IMAGE_FOLDER || "assets/highlights").replace(/\/+$/, "");
      let fallback = "";
      if (window.HIGHLIGHT_IMAGE_FALLBACK_FOLDER !== undefined) {
        fallback = String(window.HIGHLIGHT_IMAGE_FALLBACK_FOLDER || "").replace(/\/+$/, "");
      } else {
        fallback = "assets".replace(/\/+$/, "");
      }
      const encodedBase = encodeURIComponent(highlightStem(slotNum));
      const seen = new Set();
      const urls = [];
      function pushFolder(folder) {
        if (!folder) return;
        for (const ext of [".jpg", ".JPG"]) {
          const u = `${folder}/${encodedBase}${ext}`;
          if (!seen.has(u)) {
            seen.add(u);
            urls.push(u);
          }
        }
      }
      pushFolder(primary);
      if (fallback && fallback !== primary) pushFolder(fallback);
      return urls;
    }

    function loadFirstMatchingImage(img, urls, onDone, onFail) {
      let i = 0;
      function tryNext() {
        if (i >= urls.length) {
          img.onload = null;
          img.onerror = null;
          onFail?.();
          return;
        }
        const url = urls[i];
        i += 1;
        img.onload = () => {
          img.onerror = null;
          onDone?.();
        };
        img.onerror = () => tryNext();
        img.src = url;
      }
      img.removeAttribute("src");
      tryNext();
    }

    function captionForSlot(slotNum) {
      const caps = Array.isArray(window.HIGHLIGHT_CAPTIONS) ? window.HIGHLIGHT_CAPTIONS : [];
      return String(caps[slotNum - 1] || "").trim();
    }

    function closeHighlightLightbox() {
      root.classList.remove("highlight-lightbox--visible");
      root.hidden = true;
      root.setAttribute("aria-hidden", "true");
      lbImg.removeAttribute("src");
      lbImg.alt = "";
      eyebrowEl.textContent = "";
      captionEl.textContent = "";
      captionEl.hidden = false;
      document.documentElement.style.overflow = "";
    }

    window.closeHighlightLightbox = closeHighlightLightbox;

    function openHighlightCard(slot, thumb) {
      const slotNum = Number.parseInt(slot, 10);
      if (!thumb || !thumb.naturalWidth || Number.isNaN(slotNum)) return;

      const label = highlightStem(slotNum);
      eyebrowEl.textContent = label;

      const cap = captionForSlot(slotNum);
      if (cap) {
        captionEl.textContent = cap;
        captionEl.hidden = false;
      } else {
        captionEl.textContent = "";
        captionEl.hidden = true;
      }

      lbImg.alt = label;
      lbImg.src = thumb.currentSrc || thumb.src;

      root.hidden = false;
      root.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";

      window.requestAnimationFrame(() => {
        root.classList.add("highlight-lightbox--visible");
        closeBtn.focus({ preventScroll: true });
      });
    }

    document.querySelectorAll(".highlights-grid__tile").forEach((tile) => {
      const slot = tile.getAttribute("data-highlight");
      const thumb = tile.querySelector(".highlights-grid__img");
      if (!slot || !thumb) return;

      const slotNum = Number.parseInt(slot, 10);

      loadFirstMatchingImage(
        thumb,
        getHighlightImageUrlList(slotNum),
        () => {
          tile.classList.add("highlights-grid__tile--has-img");
          thumb.alt = `${highlightStem(slotNum)} — thumbnail`;
        },
        () => {}
      );

      tile.addEventListener("click", () => {
        if (!tile.classList.contains("highlights-grid__tile--has-img")) return;
        openHighlightCard(slot, thumb);
      });
    });

    closeBtn.addEventListener("click", closeHighlightLightbox);
    scrim.addEventListener("click", closeHighlightLightbox);
  }

  /** SPA-style section switcher; does not touch tulip/vase internals. */
  function setupMasterDashboard() {
    window.navigateTo = function navigateTo(pageId) {
      const target = document.getElementById(pageId);
      if (!target || !target.classList.contains("master-page")) return;

      document.querySelectorAll(".master-page").forEach((section) => {
        const active = section.id === pageId;
        section.classList.toggle("is-active", active);
        section.setAttribute("aria-hidden", active ? "false" : "true");
      });

      document.querySelectorAll("[data-master-nav]").forEach((btn) => {
        const active = btn.getAttribute("data-master-nav") === pageId;
        btn.classList.toggle("is-active", active);
        if (active) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      });

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    };

    document.querySelectorAll("[data-master-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.navigateTo(btn.getAttribute("data-master-nav"));
      });
    });
  }

  ensureReasons();
  createPetalLayer();
  setupMasterDashboard();
  setupHighlightsLightbox();
  setupTulipBloom();
  setupReasonDetail();
  buildBouquet();
  setupEscapeStack();
  setupSafeHarborDialog();

  window.addEventListener("load", () => {
    waitForIntro().then(finishLoading);
  });
})();
