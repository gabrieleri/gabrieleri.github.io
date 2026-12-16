const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-act]'));
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link], [data-act-link]'));
const main = document.querySelector('main');

if (sections.length && links.length && main) {
  let offsets: { id: string; top: number }[] = [];
  let documentHeight = 0;
  let pending = false;
  let active: string | undefined;

  const update = () => {
    pending = false;
    const readingLine = scrollY + innerHeight * .3;
    const atBottom = scrollY + innerHeight >= documentHeight - 2;
    const section = atBottom ? offsets.at(-1) : offsets.findLast(({ top }) => top <= readingLine);
    const id = section?.id === 'system' ? 'work' : section?.id;
    if (active === id) return;
    active = id;
    for (const link of links) {
      if (id && (link.dataset.navLink ?? link.dataset.actLink) === id) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  const measure = () => {
    offsets = sections.map((section) => ({ id: section.id, top: section.getBoundingClientRect().top + scrollY }));
    documentHeight = document.documentElement.scrollHeight;
    update();
  };

  measure();
  if (typeof ResizeObserver === 'function') new ResizeObserver(measure).observe(main);
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }, { passive: true });
}
