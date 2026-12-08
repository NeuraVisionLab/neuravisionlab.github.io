const root = document.documentElement;
const themeButton = document.querySelector('#theme');
let savedTheme;
try { savedTheme = localStorage.getItem('nv-theme'); } catch {}

function setTheme() {
  const dark = savedTheme === 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#172c23' : '#ffffff';
}
setTheme();
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  savedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('nv-theme', savedTheme); } catch {}
  setTheme();
});

// All panels are present in the HTML. Enhance each figure or table group independently.
for (const deck of document.querySelectorAll('[data-deck]')) {
  const controls = deck.querySelector('.deck-controls');
  const tabList = controls.querySelector('.tab-list');
  const tabs = [...tabList.querySelectorAll('button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function select(index) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    });
  }
  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  select(0);
  controls.hidden = false;
}

const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateNavigation() {
  let active = -1;
  const offset = document.querySelector('.topbar').offsetHeight + 65;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= offset) active = i;
  });
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) active = links.length - 1;
  links.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const copyButton = document.querySelector('#copy');
const copyStatus = document.querySelector('#copy-status');
const bibtex = document.querySelector('#bibtex');
let resetTimer;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(bibtex.textContent + '\n');
    copyStatus.textContent = 'BibTeX copied to clipboard.';
    copyButton.querySelector('span').textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(bibtex);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    const copied = document.execCommand('copy');
    copyStatus.textContent = copied ? 'BibTeX copied to clipboard.' : 'Citation selected. Use your device’s copy command.';
    copyButton.querySelector('span').textContent = copied ? 'Copied' : 'Selected';
  }
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    copyButton.querySelector('span').textContent = 'Copy';
    copyStatus.textContent = '';
  }, 2500);
});
