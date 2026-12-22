/* =========================================================
 * 그린 아이콘 (SVG) — 이모지 대신 휴대폰마다 같은 모양
 * 사용: <i class="ic" data-ic="crown"></i>  → MJ.Icons.mount(root)
 * 새 아이콘: MJ.Icons.set.이름 = 'SVG 안쪽 도형' (viewBox 0 0 24 24, 선 굵기 2)
 * ========================================================= */
MJ.Icons = (function () {
  const set = {
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    swords: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>',
    bot: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 8V4H8"/><path d="M2 14h2M20 14h2M9 13v2M15 13v2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    palette: '<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.7H17c3 0 5.5-2.5 5.5-5.6C22 6 17.5 2 12 2z"/><circle cx="13.5" cy="6.5" r="1.2" class="f"/><circle cx="17.5" cy="10.5" r="1.2" class="f"/><circle cx="8.5" cy="7.5" r="1.2" class="f"/><circle cx="6.5" cy="12.5" r="1.2" class="f"/>',
    cards: '<rect x="2" y="6" width="14" height="16" rx="2"/><path d="M7 2h13a2 2 0 0 1 2 2v14"/><path d="M6 11h6M6 15h4"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 21h14"/>',
    piece: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M9 9.5h6M12 9.5V16M9.5 13h5"/>',
    zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    save: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    brush: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    skip: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.4" class="f"/><circle cx="16" cy="16" r="1.4" class="f"/><circle cx="12" cy="12" r="1.4" class="f"/><circle cx="16" cy="8" r="1.4" class="f"/><circle cx="8" cy="16" r="1.4" class="f"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    theater: '<path d="M2 10s3-3 6-3 6 3 6 3v6a6 6 0 0 1-12 0z"/><path d="M10 6.5C11 5 13 4 16 4c3 0 6 3 6 3v6a6 6 0 0 1-6 6"/><path d="M5 13h1M10 13h1M15 10h1M20 10h1M6 17c1 .8 3 .8 4 0"/>',
  };
  function svg(name) {
    const d = set[name]; if (!d) return '';
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  }
  function mount(root) {
    (root || document).querySelectorAll('i.ic[data-ic]').forEach(el => { if (!el.firstChild) el.innerHTML = svg(el.dataset.ic); });
  }
  return { set, svg, mount, html: n => `<i class="ic" data-ic="${n}">${svg(n)}</i>` };
})();
