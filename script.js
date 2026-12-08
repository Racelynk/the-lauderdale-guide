const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

const places = (window.GUIDE_PLACES || []).filter(place => place.status === 'published');
const grid = document.getElementById('place-grid');
const searchField = document.getElementById('directory-search');
const categoryField = document.getElementById('category-filter');
const areaField = document.getElementById('area-filter');
const count = document.getElementById('results-count');
const dialog = document.getElementById('place-dialog');

const categoryNames = {
  beaches: 'Beaches', 'eat-drink': 'Eat & drink',
  'things-to-do': 'Things to do', nightlife: 'Nightlife'
};

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function openPlace(place) {
  document.getElementById('dialog-kind').textContent = place.kind;
  document.getElementById('dialog-title').textContent = place.name;
  document.getElementById('dialog-meta').textContent = `${categoryNames[place.category] || 'Explore'} · ${place.area}`;
  document.getElementById('dialog-description').textContent = place.description;
  document.getElementById('dialog-why').textContent = place.whyGo;
  document.getElementById('dialog-tip').textContent = place.practicalTip;
  document.getElementById('dialog-disclaimer').textContent = place.firsthandReviewed
    ? 'Firsthand recommendation: personally visited and reviewed.'
    : 'Not marked as a firsthand recommendation. Details should be checked before your visit.';
  document.getElementById('dialog-map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + ', Fort Lauderdale, Florida')}`;
  dialog.showModal();
}

function renderPlaces() {
  const query = searchField.value.trim().toLowerCase();
  const category = categoryField.value;
  const area = areaField.value;
  const filtered = places.filter(place => {
    const matchesQuery = !query || [place.name, place.description, place.area, place.category].join(' ').toLowerCase().includes(query);
    return matchesQuery && (category === 'all' || place.category === category) && (area === 'all' || place.area === area);
  });
  grid.replaceChildren();
  count.textContent = `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'} shown`;

  if (!filtered.length) {
    const empty = makeElement('div', 'empty-state');
    empty.append(makeElement('h3', '', 'No places match those filters yet.'), makeElement('p', '', 'Try another category or area. We are adding researched recommendations as the guide grows.'));
    grid.append(empty);
    return;
  }

  filtered.forEach(place => {
    const card = makeElement('article', 'place-card');
    const top = makeElement('div', 'place-card-top');
    top.append(makeElement('span', 'place-type', place.kind), makeElement('span', 'place-area', place.area));
    const heading = makeElement('h3', '', place.name);
    const description = makeElement('p', 'place-description', place.description);
    const status = makeElement('p', 'review-status', place.firsthandReviewed ? '✓ Firsthand recommendation' : 'Area overview · Not personally reviewed');
    const button = makeElement('button', 'place-details', 'View details →');
    button.type = 'button';
    button.addEventListener('click', () => openPlace(place));
    card.append(top, heading, description, status, button);
    grid.append(card);
  });
}

[searchField, categoryField, areaField].forEach(field => field.addEventListener('input', renderPlaces));
document.getElementById('clear-filters').addEventListener('click', () => {
  searchField.value = '';
  categoryField.value = 'all';
  areaField.value = 'all';
  renderPlaces();
});
document.querySelectorAll('[data-jump-category]').forEach(link => link.addEventListener('click', () => {
  categoryField.value = link.dataset.jumpCategory;
  renderPlaces();
}));
document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

// The homepage search now filters the directory rather than searching category tiles.
const homeSearch = document.getElementById('site-search');
function runSearch() {
  searchField.value = homeSearch.value;
  renderPlaces();
  document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
}
document.getElementById('search-button').addEventListener('click', runSearch);
homeSearch.addEventListener('keydown', event => { if (event.key === 'Enter') runSearch(); });
renderPlaces();
