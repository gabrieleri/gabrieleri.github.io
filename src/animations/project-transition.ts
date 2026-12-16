let clickedProject: HTMLAnchorElement | null = null;

document.addEventListener('click', (event) => {
  clickedProject = null;
  if (!(event.target instanceof Element) || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  clickedProject = event.target.closest<HTMLAnchorElement>('a[data-project-transition]');
});

window.addEventListener('pageswap', (event) => {
  if (!event.viewTransition) return;
  const title = clickedProject?.closest('article')?.querySelector('[data-project-title]');
  const frame = title?.getBoundingClientRect();
  if (!frame || frame.top < 0 || frame.bottom > innerHeight ||
      clickedProject?.href !== event.activation?.entry.url) {
    event.viewTransition.skipTransition();
    return;
  }
  document.documentElement.classList.add('project-swap');
});

window.addEventListener('pageshow', () => {
  clickedProject = null;
  document.documentElement.classList.remove('project-swap');
});
