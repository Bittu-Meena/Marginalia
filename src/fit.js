// Scales anything wider than the page (long formulas, tables, code) down to fit it, for the PDF.

export function fitOverflow(root) {
  root.querySelectorAll('.katex-display > .katex, .md table, .md pre').forEach((el) => {
    const room = el.parentElement ? el.parentElement.clientWidth : 0;
    if (!room) return;
    const w = Math.max(el.scrollWidth, el.getBoundingClientRect().width);
    if (w <= room + 1) return;
    const k = room / w;
    const h = el.getBoundingClientRect().height;
    el.dataset.fit = '1';
    el.style.transformOrigin = '0 0';
    el.style.transform = `scale(${k})`;
    el.style.marginBottom = `${-h * (1 - k)}px`;
  });
}
export function unfitOverflow(root) {
  root.querySelectorAll('[data-fit]').forEach((el) => {
    el.style.transform = '';
    el.style.transformOrigin = '';
    el.style.marginBottom = '';
    delete el.dataset.fit;
  });
}

