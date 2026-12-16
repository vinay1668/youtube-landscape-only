(() => {
  const hosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
  const shortsPath = /^\/(?:shorts|feed\/shorts|source\/[^/]+\/shorts)(?:\/|$)/i;
  const channelShortsPath = /^(\/(?:@[^/]+|(?:channel|c|user)\/[^/]+))\/shorts(?:\/|$)/i;
  const links = "a[href], area[href], [data-ylo-shorts-link]";
  const controls = [
    "ytd-guide-entry-renderer", "ytd-mini-guide-entry-renderer", "ytm-pivot-bar-item-renderer",
    "yt-tab-shape", "yt-chip-cloud-chip-renderer", "ytm-chip-cloud-chip-renderer",
    "yt-chip-shape", ".ytChipShapeHost", "ytd-search-filter-renderer", "ytm-search-filter-renderer"
  ].join(",");
  const candidates = `${links}, ${controls}, video`;
  const shortsLabel = /^(?:YouTube\s+)?Shorts$/i;

  function shortsDestination(url) {
    if (!hosts.has(url.hostname) || !/^https?:$/.test(url.protocol)) return null;

    // Decode unreserved escapes so an encoded Shorts route is treated the same as a normal one.
    const path = url.pathname.replace(/%([\da-f]{2})/gi, (escape, hex) => {
      const character = String.fromCharCode(Number.parseInt(hex, 16));
      return /^[\w.~-]$/.test(character) ? character : escape;
    });
    if (shortsPath.test(path)) return "/";
    return path.match(channelShortsPath)?.[1] ?? null;
  }

  function isShortsLink(link) {
    if (!link.hasAttribute("href")) return false;
    const url = URL.parse(link.href, location.href);
    return url !== null && shortsDestination(url) !== null;
  }

  function leaveShortsPage() {
    const destination = shortsDestination(new URL(location.href));
    if (destination !== null) location.replace(destination);
  }

  function blockShortsClick(event) {
    const link = event.composedPath().find((node) => node instanceof Element && node.matches(links));
    if (!link || !isShortsLink(link)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function filterControl(control) {
    const label = control.getAttribute("tab-title") || control.getAttribute("aria-label") ||
      control.getAttribute("title") || control.textContent;
    const namedLink = control.querySelector('a[title="Shorts" i], [aria-label="Shorts" i]');
    control.toggleAttribute("data-ylo-shorts-control", shortsLabel.test(label.trim()) || namedLink !== null);
  }

  function updateVideo(video) {
    const { videoWidth, videoHeight } = video;
    const hasDimensions = video.readyState >= HTMLMediaElement.HAVE_METADATA && videoWidth > 0 && videoHeight > 0;
    const blocked = hasDimensions && videoWidth <= videoHeight;
    video.toggleAttribute("data-ylo-landscape", hasDimensions && !blocked);
    video.toggleAttribute("data-ylo-non-landscape", blocked);
    if (!blocked) return;

    const player = video.closest("#movie_player");
    // Cover portrait ads while their timer runs so a pre-roll cannot trap the viewer.
    if (!video.paused && !player?.classList.contains("ad-showing")) video.pause();
    if (document.pictureInPictureElement === video) {
      document.exitPictureInPicture().catch(() => {});
    }

    if (player && !player.querySelector(":scope > [data-ylo-playback-status]")) {
      const status = document.createElement("div");
      status.setAttribute("role", "status");
      status.setAttribute("data-ylo-playback-status", "");
      status.textContent = "Vertical and square videos are hidden.";
      player.append(status);
    }
  }

  function inspect(element) {
    if (element instanceof HTMLVideoElement) {
      updateVideo(element);
    } else if (element.matches(links)) {
      element.toggleAttribute("data-ylo-shorts-link", isShortsLink(element));
    } else if (element.matches(controls)) {
      filterControl(element);
    }
  }

  const observer = new MutationObserver((records) => {
    const changed = new Set();
    for (const record of records) {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (target?.matches(`${links}, video`)) changed.add(target);
      let control = target?.closest(controls);
      while (control) {
        changed.add(control);
        control = control.parentElement?.closest(controls);
      }

      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(candidates)) changed.add(node);
        for (const element of node.querySelectorAll(candidates)) changed.add(element);
      }
    }
    for (const element of changed) {
      if (element.isConnected) inspect(element);
    }
  });

  observer.observe(document, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href", "title", "aria-label", "tab-title", "src"]
  });
  for (const element of document.querySelectorAll(candidates)) inspect(element);

  for (const type of ["emptied", "loadstart", "loadedmetadata", "loadeddata", "resize", "play", "playing"]) {
    document.addEventListener(type, ({ target }) => {
      if (target instanceof HTMLVideoElement) updateVideo(target);
    }, true);
  }

  window.addEventListener("click", blockShortsClick, true);
  window.addEventListener("auxclick", blockShortsClick, true);
  window.addEventListener("popstate", leaveShortsPage);
  window.navigation?.addEventListener("currententrychange", leaveShortsPage);
  document.addEventListener("yt-navigate-finish", leaveShortsPage, true);
  leaveShortsPage();
})();
