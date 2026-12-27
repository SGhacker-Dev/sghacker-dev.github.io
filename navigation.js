(() => {
  'use strict';
  // Static pages stay usable as deep links and as standalone local files.
  if (self !== top || !/^https?:$/.test(location.protocol)) return;
  const pages = new Set(["/index.html","/pado/index.html","/pado-cube/index.html","/pado-cube/download.html"]);
  function route(href) {
    const u = new URL(href, location.origin);
    const path = u.pathname.replace(/\/$/, '/index.html');
    if (u.origin !== location.origin || !pages.has(path)) return null;
    return {path, hash: u.hash, y: null};
  }
  const start = route(location.href);
  if (!start) return;
  const home = '/index.html';
  const previous = history.state?.starPage;
  const saved = start.path === home && !start.hash && location.pathname === '/' &&
    previous && pages.has(previous.path) ? previous : start;
  const remember = (page, push = false) => {
    history[push ? 'pushState' : 'replaceState']({starPage:page}, '', '/');
  };
  history.scrollRestoration = 'manual';
  remember(saved);
  // A bookmark for a product opens the same view in the main site's window.
  if (start.path !== home) {
    location.reload();
    return;
  }
  const root = document.documentElement;
  let active = saved, frame, title, ready = false;
  const pageWindow = () => frame ? frame.contentWindow : window;
  function saveScroll() {
    if (ready) remember({...active, y:pageWindow().scrollY});
  }
  function position(smooth) {
    const win = pageWindow(), doc = win.document;
    let target;
    try { target = doc.getElementById(decodeURIComponent(active.hash.slice(1))); } catch {}
    if (target) {
      for (let el = target; el; el = el.parentElement) {
        if (el.tagName === 'DETAILS') el.open = true;
      }
    }
    const behavior = smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant';
    if (Number.isFinite(active.y) || !target || active.hash === '#home') {
      win.scrollTo({top:active.y || 0, behavior});
    } else {
      target.scrollIntoView({block:'start', behavior});
    }
    ready = true;
  }
  function show(next, arrival = false, smooth = false) {
    root.classList.remove('leaving');
    const same = active.path === next.path;
    active = next;
    if (same && ready) return position(smooth);
    ready = false;
    if (frame) { frame.remove(); frame = null; }
    if (next.path === home) {
      root.removeAttribute('data-product');
      document.title = title;
      position(false);
      return;
    }
    const pane = document.createElement('iframe');
    pane.title = '별파도 프로그램';
    pane.addEventListener('load', () => {
      if (frame !== pane || !pane.contentDocument) return;
      const doc = pane.contentDocument;
      doc.addEventListener('click', follow);
      document.title = pane.title = doc.title;
      pane.focus({preventScroll:true});
      position(false);
    });
    frame = pane;
    pane.src = next.path + (arrival ? '?starlight' : '') + next.hash;
    root.setAttribute('data-product', '');
    document.body.append(pane);
  }
  function go(next, arrival = false) {
    if (active.path !== next.path || active.hash !== next.hash) {
      saveScroll();
      remember(next, true);
    }
    show(next, arrival, true);
  }
  function follow(event) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
        event.shiftKey || event.metaKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const next = route(link.href);
    if (!next) return;
    event.preventDefault();
    const doc = link.ownerDocument;
    for (const toggle of doc.querySelectorAll('#__search,#__drawer')) {
      if (toggle.checked) {
        toggle.checked = false;
        toggle.dispatchEvent(new doc.defaultView.Event('change', {bubbles:true}));
      }
    }
    go(next);
  }
  addEventListener('popstate', event => {
    const page = event.state?.starPage;
    if (pages.has(page?.path)) show(page);
  });
  addEventListener('pagehide', saveScroll);
  // Preserve the existing animated transition from the main card.
  document.addEventListener('DOMContentLoaded', () => {
    title = document.title;
    const style = document.createElement('style');
    style.textContent = 'html[data-product]{background:#090d13;overflow:hidden}html[data-product] body>:not(iframe){display:none!important}html[data-product] body>iframe{position:fixed;inset:0;display:block;width:100%;height:100%;border:0;background:#090d13}';
    document.head.append(style);
    document.addEventListener('click', follow);
    window.addEventListener('star-arrival', event => {
      const next = route(event.detail);
      if (next && active.path === home) {
        event.preventDefault();
        go(next, true);
      }
    });
    show(active);
  });
})();
