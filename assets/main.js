const themeToggle = document.querySelector('.theme-toggle');
const picker = document.querySelector('.palette-picker');
const paletteToggle = picker.querySelector('.palette-toggle');
const swatches = [...picker.querySelectorAll('.swatch')];
function selectAccent(color) {
  const selected = swatches.find(button => button.dataset.accent === color) || swatches[0];
  document.documentElement.dataset.accent = selected.dataset.accent;
  swatches.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
}
function setPaletteOpen(open, restoreFocus = false) {
  paletteToggle.setAttribute('aria-expanded', String(open));
  if (open) picker.querySelector('[aria-pressed="true"]').focus();
  else if (restoreFocus) paletteToggle.focus();
}
selectAccent(document.documentElement.dataset.accent);
paletteToggle.addEventListener('click', () => {
  setPaletteOpen(paletteToggle.getAttribute('aria-expanded') !== 'true');
});
swatches.forEach(button => button.addEventListener('click', () => {
  selectAccent(button.dataset.accent);
  try { localStorage.setItem('youxin-accent', button.dataset.accent); } catch (_) {}
  if (paletteToggle.getAttribute('aria-expanded') === 'true') setPaletteOpen(false, true);
}));
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) setPaletteOpen(false);
});
picker.addEventListener('focusout', event => {
  if (event.relatedTarget && !picker.contains(event.relatedTarget)) setPaletteOpen(false);
});
picker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && paletteToggle.getAttribute('aria-expanded') === 'true') setPaletteOpen(false, true);
});
window.addEventListener('storage', event => {
  if (event.key === 'youxin-accent') selectAccent(event.newValue);
});
function updateThemeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
}
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('youxin-theme', next); } catch (_) {}
  updateThemeLabel();
});
updateThemeLabel();
const topLink = document.querySelector('.to-top');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const navSections = document.body.classList.contains('page-about')
  ? navLinks.map(link => document.getElementById(link.hash.slice(1))) : [];
function updateNavigation() {
  topLink.hidden = scrollY < 350;
  const threshold = document.querySelector('.topbar').offsetHeight + 36;
  let index = document.body.classList.contains('page-bio') ? 5 : 3;
  if (navSections.length) {
    index = 0;
    navSections.forEach((node, i) => {
      if (node.getBoundingClientRect().top <= threshold) index = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = navSections.length - 1;
  }
  navLinks.forEach((link,i) => {
    if (index !== i) link.removeAttribute('aria-current');
    else if (!link.hasAttribute('aria-current')) {
      link.setAttribute('aria-current','location');
      const strip = link.parentNode;
      if (strip.scrollWidth > strip.clientWidth) {
        strip.scrollLeft += link.getBoundingClientRect().left - strip.getBoundingClientRect().left
          - (strip.clientWidth - link.offsetWidth)/2;
      }
    }
  });
}
addEventListener('load', async () => {
  const target = navSections.find(el => el.id === location.hash.slice(1));
  await document.fonts.ready;
  if (target && location.hash === '#' + target.id) target.scrollIntoView();
  updateNavigation();
});
addEventListener('hashchange', updateNavigation);
const progress = document.querySelector('.reading-progress');
function updateProgress() {
  updateNavigation();
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${distance > 0 ? Math.min(100, scrollY / distance * 100) : 0}%`;
}
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress);
updateProgress();

const search = document.querySelector('#paper-search');
if (search) {
  const status = document.querySelector('#paper-status');
  const tabs = [...document.querySelectorAll('.filter-tab')];
  const papers = [...document.querySelectorAll('.publication')];
  const count = document.querySelector('#results-count');
  const requestedTopic = new URLSearchParams(location.search).get('topic');
  let topic = tabs.some(tab => tab.dataset.topic === requestedTopic) ? requestedTopic : 'all';
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.topic === topic)));
  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    papers.forEach(paper => {
      const matches = (topic === 'all' || paper.dataset.topic === topic)
        && (status.value === 'all' || paper.dataset.status === status.value)
        && (!query || (paper.id + ' ' + paper.textContent).toLowerCase().includes(query));
      paper.hidden = !matches;
      if (matches) shown++;
    });
    count.textContent = shown + ' of ' + papers.length + ' papers';
    document.querySelector('#empty-state').hidden = shown !== 0;
    updateProgress();
  }
  search.addEventListener('input', applyFilters);
  status.addEventListener('change', applyFilters);
  tabs.forEach(tab => tab.addEventListener('click', () => {
    topic = tab.dataset.topic;
    tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
    applyFilters();
  }));
  applyFilters();
}
