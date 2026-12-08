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
const mapElement = document.getElementById('places-map');
let map = null;
let markerLayer = null;
let mapReady = false;

function initializeMap() {
  if (!mapElement || !window.L) {
    if (mapElement) mapElement.innerHTML = '<p class=\"map-unavailable\">The map could not load. The place directory is still available below.</p>';
    return;
  }
  map = L.map(mapElement, { scrollWheelZoom: false }).setView([26.1224, -80.1375], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap contributors</a>'
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  mapReady = true;
  updateMapMarkers(places);
  setTimeout(() => map.invalidateSize(), 100);
}

function updateMapMarkers(visiblePlaces) {
  if (!mapReady || !markerLayer) return;
  markerLayer.clearLayers();
  const bounds = [];
  visiblePlaces.forEach(place => {
    if (typeof place.lat !== 'number' || typeof place.lng !== 'number') return;
    const marker = L.marker([place.lat, place.lng]).addTo(markerLayer);
    marker.bindTooltip(place.name, { direction: 'top', offset: [0, -12] });
    marker.on('click', () => openPlace(place));
    bounds.push([place.lat, place.lng]);
  });
  if (bounds.length > 1) map.fitBounds(bounds, { padding: [35, 35], maxZoom: 14 });
  else if (bounds.length === 1) map.setView(bounds[0], 14);
  else map.setView([26.1224, -80.1375], 12);
}

const categoryNames = {
  beaches: 'Beaches', 'eat-drink': 'Restaurants & cafés',
  'things-to-do': 'Things to do', nightlife: 'Nightlife', hotels: 'Hotels', shopping: 'Shopping'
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
  const isRestaurant = place.category === 'eat-drink' && Boolean(place.guideReview);
  const photoWrap = document.getElementById('dialog-photo-wrap');
  const photo = document.getElementById('dialog-photo');
  const restaurantFacts = document.getElementById('dialog-restaurant-facts');
  const guideReview = document.getElementById('dialog-guide-review');
  const firsthandReview = document.getElementById('dialog-firsthand-review');
  photoWrap.hidden = !(isRestaurant && place.photos && place.photos.length);
  if (!photoWrap.hidden) {
    photo.src = place.photos[0].url;
    photo.alt = place.photos[0].alt || `${place.name} restaurant photo`;
    document.getElementById('dialog-photo-credit').textContent = `Photo: ${place.photos[0].credit || 'Source'} · See source`;
    document.getElementById('dialog-photo-credit').onclick = () => window.open(place.photos[0].source, '_blank', 'noopener');
  } else { photo.removeAttribute('src'); }
  restaurantFacts.hidden = !isRestaurant;
  if (isRestaurant) {
    document.getElementById('dialog-cuisine').textContent = place.cuisine || 'Restaurant';
    document.getElementById('dialog-price').textContent = `${place.priceLevel || ''} · ${place.priceRange || 'Check current menu'}`;
  }
  guideReview.hidden = !isRestaurant;
  if (isRestaurant) {
    document.getElementById('dialog-guide-review-text').textContent = place.guideReview;
    const sourceLink = document.getElementById('dialog-review-source');
    sourceLink.href = place.reviewSource || place.website || '#';
  }
  firsthandReview.hidden = !isRestaurant;
  if (isRestaurant) {
    document.getElementById('dialog-firsthand-review-text').textContent = place.firsthandReview || 'The Lauderdale Guide has not personally reviewed this restaurant yet. This section will be updated after a firsthand visit.';
  }
  document.getElementById('dialog-address').textContent = place.address || 'Fort Lauderdale, Florida';
  const websiteLink = document.getElementById('dialog-website');
  if (place.website) { websiteLink.href = place.website; websiteLink.hidden = false; }
  else { websiteLink.hidden = true; websiteLink.removeAttribute('href'); }
  document.getElementById('dialog-why').textContent = place.whyGo;
  document.getElementById('dialog-tip').textContent = place.practicalTip;
  document.getElementById('dialog-disclaimer').textContent = place.firsthandReviewed
    ? 'Firsthand recommendation: personally visited and reviewed.'
    : (place.editorPick ? 'Guide shortlist · editorial selection, not a firsthand review.' : 'Directory listing · not personally reviewed. Check details before visiting.');
  document.getElementById('dialog-map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.address && place.address !== 'Fort Lauderdale, FL, USA' ? place.name + ', ' + place.address : place.name + ', Fort Lauderdale, Florida')}`;
  dialog.showModal();
}

function renderPlaces() {
  const query = searchField.value.trim().toLowerCase();
  const category = categoryField.value;
  const area = areaField.value;
  const filtered = places.filter(place => {
    const matchesQuery = !query || [place.name, place.description, place.area, place.category, place.address].join(' ').toLowerCase().includes(query);
    return matchesQuery && (category === 'all' || place.category === category) && (area === 'all' || place.area === area);
  });
  grid.replaceChildren();
  count.textContent = `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'} shown`;

  if (!filtered.length) {
    const empty = makeElement('div', 'empty-state');
    empty.append(makeElement('h3', '', 'No places match those filters yet.'), makeElement('p', '', 'Try another category or area. We are adding researched recommendations as the guide grows.'));
    grid.append(empty);
    updateMapMarkers([]);
    return;
  }

  filtered.forEach(place => {
    const card = makeElement('article', 'place-card');
    const top = makeElement('div', 'place-card-top');
    top.append(makeElement('span', 'place-type', place.kind), makeElement('span', 'place-area', place.area));
    card.append(top);
    if (place.category === 'eat-drink' && place.photos && place.photos.length) {
      const image = makeElement('img', 'place-card-photo');
      image.src = place.photos[0].url;
      image.alt = place.photos[0].alt || `${place.name} restaurant photo`;
      image.loading = 'lazy';
      image.onerror = () => { image.replaceWith(makeElement('div', 'place-card-photo photo-fallback', 'Restaurant photo unavailable')); };
      card.append(image);
    }
    const heading = makeElement('h3', '', place.name);
    card.append(heading);
    if (place.category === 'eat-drink' && place.priceLevel) {
      card.append(makeElement('p', 'place-price', `${place.priceLevel} · ${place.priceRange || 'Check menu for current prices'}`));
    }
    const description = makeElement('p', 'place-description', place.description);
    const status = makeElement('p', 'review-status', place.category === 'eat-drink' && place.guideReview ? 'Guide overview · No firsthand review yet' : (place.firsthandReviewed ? '✓ Firsthand recommendation' : (place.editorPick ? 'Guide shortlist · Not personally reviewed' : 'Directory listing · Not personally reviewed')));
    const actions = makeElement('div', 'place-card-actions');
    const button = makeElement('button', 'place-details', 'View details →');
    button.type = 'button';
    button.addEventListener('click', () => openPlace(place));
    const mapButton = makeElement('button', 'place-map-link', 'Show on map');
    mapButton.type = 'button';
    mapButton.addEventListener('click', () => {
      if (mapReady && typeof place.lat === 'number' && typeof place.lng === 'number') {
        map.setView([place.lat, place.lng], 15);
        markerLayer.eachLayer(marker => {
          const point = marker.getLatLng();
          if (point.lat === place.lat && point.lng === place.lng) marker.openTooltip();
        });
        mapElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.address && place.address !== 'Fort Lauderdale, FL, USA' ? place.name + ', ' + place.address : place.name + ', Fort Lauderdale, Florida')}`, '_blank', 'noopener');
      }
    });
    actions.append(button, mapButton);
    card.append(description, status, actions);
    grid.append(card);
  });
  updateMapMarkers(filtered);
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
initializeMap();
