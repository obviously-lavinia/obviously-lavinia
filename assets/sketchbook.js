(() => {
  "use strict";

  const PAGE_SIZE = 5;
  const BASE_URL = "/sketchbook/";
  const feed = document.querySelector("#sketchbook-feed");
  const more = document.querySelector("#sketchbook-more");
  const message = document.querySelector("#sketchbook-message");
  const announcement = document.querySelector("#sketchbook-announcement");
  const back = document.querySelector(".sketchbook-back");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ratios = new Set(["1/1", "3/4", "4/3"]);
  let entries = [];
  let visible = 0;

  // Start loading and playing videos when visible, and pause them offscreen.
  const videoObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(records => {
        for (const { target, isIntersecting } of records) {
          if (isIntersecting && target.isConnected && target.dataset.src) {
            target.src = target.dataset.src;
            delete target.dataset.src;
          }
          if (isIntersecting && target.isConnected && !reducedMotion.matches && target.dataset.autoplay === "true") {
            target.play().catch(() => {});
          } else if (!isIntersecting) {
            target.pause();
          }
        }
      }, { threshold: 0.25 })
    : null;

  function element(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function displayDate(date) {
    return date.replace(/-/g, ".");
  }

  function entryURL(id) {
    return BASE_URL + "?entry=" + encodeURIComponent(id);
  }

  function showMessage(text) {
    message.textContent = text;
    message.hidden = false;
  }

  function createMedia(item, eager) {
    const video = item.type === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(item.src);
    let node;

    if (video) {
      node = element("video");
      node.muted = true;
      node.defaultMuted = true;
      node.playsInline = true;
      node.loop = item.loop !== false;
      node.controls = item.controls === true;
      node.preload = "metadata";
      node.dataset.autoplay = String(item.autoplay !== false);
      node.setAttribute("aria-label", item.alt || "Sketchbook animation");
      if (item.poster) node.poster = item.poster;

      if (videoObserver) {
        node.dataset.src = item.src;
        videoObserver.observe(node);
      } else {
        node.src = item.src;
        node.autoplay = !reducedMotion.matches && item.autoplay !== false;
      }
    } else {
      node = element("img");
      node.alt = item.alt || "";
      node.loading = eager ? "eager" : "lazy";
      node.decoding = "async";
      node.src = item.src;
    }
    return node;
  }

  function renderEntry(entry, individual = false, eager = false) {
    const article = element("article", "sketchbook-entry");
    article.id = "sketch-" + entry.id;

    const date = element(individual ? "time" : "a", "sketchbook-date");
    if (individual) {
      date.dateTime = entry.date;
    } else {
      const time = element("time");
      time.dateTime = entry.date;
      time.textContent = displayDate(entry.date);
      date.append(time);
      date.href = entryURL(entry.id);
      date.setAttribute("aria-label", "View sketch " + displayDate(entry.date));
    }
    if (individual) date.textContent = displayDate(entry.date);

    const content = element("div", "sketchbook-content");
    const gallery = element("div", "sketchbook-gallery");
    const frame = element("div", "sketchbook-media");
    const previous = element("button", "sketchbook-arrow sketchbook-arrow--previous");
    const next = element("button", "sketchbook-arrow sketchbook-arrow--next");
    previous.type = next.type = "button";
    previous.setAttribute("aria-label", "Previous media for " + displayDate(entry.date));
    next.setAttribute("aria-label", "Next media for " + displayDate(entry.date));

    const counter = element("p", "sketchbook-counter");
    counter.setAttribute("aria-live", "polite");
    counter.hidden = entry.media.length < 2;
    previous.disabled = next.disabled = entry.media.length < 2;

    let index = 0;
    let activeMedia;

    function display() {
      if (activeMedia && activeMedia.tagName === "VIDEO") {
        if (videoObserver) videoObserver.unobserve(activeMedia);
        activeMedia.pause();
        activeMedia.removeAttribute("src");
        activeMedia.load();
      }
      const item = entry.media[index];
      const ratio = String(item.ratio || entry.ratio || "1/1").replace(/\s/g, "");
      frame.style.setProperty("--media-ratio", ratios.has(ratio) ? ratio : "1/1");
      activeMedia = createMedia(item, eager);
      frame.replaceChildren(activeMedia);
      counter.textContent = (index + 1) + " / " + entry.media.length;
    }

    function move(step) {
      index = (index + step + entry.media.length) % entry.media.length;
      display();
    }

    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));

    gallery.append(previous, frame, next);
    content.append(gallery, counter);

    // Optional entry-level description, independent of gallery navigation.
    if (typeof entry.description === "string" && entry.description.trim()) {
      const caption = element("p", "sketchbook-description");
      caption.textContent = entry.description;
      content.append(caption);
    }

    article.append(date, content);
    display();
    return article;
  }

  function loadMore() {
    const batch = entries.slice(visible, visible + PAGE_SIZE);
    batch.forEach((entry, i) => {
      feed.append(renderEntry(entry, false, visible === 0 && i === 0));
    });

    visible += batch.length;
    more.hidden = visible >= entries.length;
    if (visible > PAGE_SIZE) announcement.textContent = batch.length + " more sketches loaded.";
  }

  async function initialize() {
    try {
      const response = await fetch(BASE_URL + "entries.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Could not load entries.json");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("entries.json must contain an array");
      entries = data.filter(entry => entry &&
        entry.draft !== true &&
        typeof entry.id === "string" &&
        typeof entry.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
        Array.isArray(entry.media) &&
        entry.media.length &&
        entry.media.every(item => item && typeof item.src === "string" && item.src)
      ).sort((a, b) => b.date.localeCompare(a.date));

      const selectedID = new URLSearchParams(window.location.search).get("entry");

      if (selectedID) {
        back.hidden = false;
        const entry = entries.find(item => item.id === selectedID);
        if (!entry) {
          showMessage("This sketch could not be found.");
          return;
        }
        document.title = displayDate(entry.date) + " | Sketchbook | Lavinia, obviously";
        feed.append(renderEntry(entry, true, true));
      } else if (entries.length) {
        loadMore();
      } else {
        showMessage("No sketches yet.");
      }
    } catch (error) {
      console.error("Sketchbook:", error);
      showMessage("The sketchbook could not be loaded. Please try again later.");
    }
  }

  more.addEventListener("click", loadMore);
  initialize();
})();
