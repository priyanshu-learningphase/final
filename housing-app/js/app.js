// ===== HOUSING DISCOVERY PLATFORM – CORE APP JS =====

// ===== LOCAL STORAGE HELPERS =====
function getSaved() {
  return JSON.parse(localStorage.getItem('ha_saved') || '[]');
}
function toggleSaved(id) {
  let saved = getSaved();
  if (saved.includes(id)) { saved = saved.filter(s => s !== id); }
  else { saved.push(id); }
  localStorage.setItem('ha_saved', JSON.stringify(saved));
  updateCompareBar();
  return saved.includes(id);
}
function isSaved(id) { return getSaved().includes(id); }

function getCompare() {
  return JSON.parse(localStorage.getItem('ha_compare') || '[]');
}
function toggleCompare(id) {
  let comp = getCompare();
  if (comp.includes(id)) { comp = comp.filter(c => c !== id); }
  else { if (comp.length >= 3) { alert('You can compare up to 3 properties.'); return false; } comp.push(id); }
  localStorage.setItem('ha_compare', JSON.stringify(comp));
  updateCompareBar();
  return comp.includes(id);
}
function removeCompare(id) {
  let comp = getCompare().filter(c => c !== id);
  localStorage.setItem('ha_compare', JSON.stringify(comp));
  updateCompareBar();
}
function isCompared(id) { return getCompare().includes(id); }

// ===== COMPARE BAR =====
function updateCompareBar() {
  const bar = document.getElementById('compareBar');
  const items = document.getElementById('compareBarItems');
  if (!bar || !items) return;
  const comp = getCompare();
  if (comp.length === 0) { bar.classList.remove('visible'); return; }
  bar.classList.add('visible');
  items.innerHTML = `<span style="font-size:0.85rem;font-weight:600;">${comp.length} selected:</span>` +
    comp.map(id => {
      const p = PROPERTIES.find(prop => prop.id === id);
      return p ? `<div class="ha-compare-bar-item">${p.title.substring(0,20)}... <span class="remove" onclick="removeCompare(${id}); event.stopPropagation();">&times;</span></div>` : '';
    }).join('');
}

// ===== RENDER PROPERTY CARD =====
function renderPropertyCard(prop) {
  const saved = isSaved(prop.id);
  const compared = isCompared(prop.id);
  return `
    <div class="ha-prop-card fade-in" data-id="${prop.id}">
      <div class="ha-prop-img">
        <img src="${prop.images[0]}" alt="${prop.title}" loading="lazy">
        <span class="ha-prop-badge ${prop.priceTier}">${getPriceTierLabel(prop.priceTier)}</span>
        ${prop.verified ? '<span class="ha-prop-verified"><i class="fas fa-check-circle"></i> Verified</span>' : ''}
        <div class="ha-prop-actions-top">
          <button class="ha-prop-action-btn ${saved ? 'saved' : ''}" onclick="handleSave(${prop.id}, this); event.stopPropagation();" title="Save">
            <i class="fas fa-heart"></i>
          </button>
          <button class="ha-prop-action-btn ${compared ? 'saved' : ''}" onclick="handleCompare(${prop.id}, this); event.stopPropagation();" title="Compare">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
      <div class="ha-prop-body">
        <div class="ha-prop-price">₹${prop.price.toLocaleString()} <span>/month</span></div>
        <div class="ha-prop-title">${prop.title}</div>
        <div class="ha-prop-loc"><i class="fas fa-location-dot"></i> ${prop.locality} · ${prop.distance} km from campus</div>
        <div class="ha-prop-details">
          <span class="ha-prop-detail"><i class="fas fa-bed"></i> ${prop.type}</span>
          <span class="ha-prop-detail"><i class="fas fa-bath"></i> ${prop.baths} Bath</span>
          <span class="ha-prop-detail"><i class="fas fa-ruler-combined"></i> ${prop.sqft} sqft</span>
        </div>
        <div class="ha-prop-amenities">
          ${prop.amenities.slice(0, 4).map(a => `<span class="ha-prop-amenity">${a}</span>`).join('')}
          ${prop.amenities.length > 4 ? `<span class="ha-prop-amenity">+${prop.amenities.length - 4}</span>` : ''}
        </div>
        <div class="ha-prop-footer">
          <div class="ha-prop-rating">${renderStars(prop.rating)} <span>${prop.rating}</span></div>
          <a href="detail.html?id=${prop.id}" class="ha-prop-view-btn">View Details</a>
        </div>
      </div>
    </div>
  `;
}

function handleSave(id, btn) {
  const nowSaved = toggleSaved(id);
  if (nowSaved) { btn.classList.add('saved'); btn.innerHTML = '<i class="fas fa-heart"></i>'; }
  else { btn.classList.remove('saved'); btn.innerHTML = '<i class="fas fa-heart"></i>'; }
}
function handleCompare(id, btn) {
  const result = toggleCompare(id);
  if (result === false) return;
  if (result) { btn.classList.add('saved'); }
  else { btn.classList.remove('saved'); }
}

// ===== RENDER LOCALITY CARD =====
function renderLocalityCard(loc) {
  return `
    <div class="ha-locality-card fade-in" onclick="window.location.href='listings.html?locality=${encodeURIComponent(loc.name)}'">
      <div class="ha-locality-name">${loc.name}</div>
      <div class="ha-locality-rent">₹${loc.avgRent.toLocaleString()} <span>/avg month</span></div>
      <div class="ha-locality-scores">
        <div class="ha-locality-score">
          <span class="ha-locality-score-label">Safety</span>
          <span class="ha-locality-score-val">${loc.safety}/5</span>
        </div>
        <div class="ha-locality-score">
          <span class="ha-locality-score-label">Connect</span>
          <span class="ha-locality-score-val">${loc.connectivity}/5</span>
        </div>
      </div>
      <div class="ha-locality-amenities">
        ${loc.amenities.slice(0, 4).map(a => `<span class="ha-locality-amenity">${a}</span>`).join('')}
      </div>
    </div>
  `;
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in, .slide-in-left').forEach(el => observer.observe(el));
}

// ===== HOMEPAGE INIT =====
function initHomepage() {
  // Locality Cards
  const lgrid = document.getElementById('localityGrid');
  if (lgrid) {
    lgrid.innerHTML = LOCALITIES.map(renderLocalityCard).join('');
  }

  // Featured (top 6 by rating)
  const fgrid = document.getElementById('featuredGrid');
  if (fgrid) {
    const featured = [...PROPERTIES].sort((a, b) => b.rating - a.rating).slice(0, 6);
    fgrid.innerHTML = featured.map(renderPropertyCard).join('');
  }

  // Hero search → listings with params
  const heroBtn = document.getElementById('heroSearchBtn');
  if (heroBtn) {
    heroBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      const loc = document.getElementById('heroLocality').value;
      const price = document.getElementById('heroPriceRange').value;
      const type = document.getElementById('heroRoomType').value;
      const dist = document.getElementById('heroDistance').value;
      if (loc) params.set('locality', loc);
      if (price) params.set('price', price);
      if (type) params.set('type', type);
      if (dist) params.set('distance', dist);
      window.location.href = 'listings.html' + (params.toString() ? '?' + params.toString() : '');
    });
  }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Active nav
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.ha-nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === currentPage);
  });

  // Run page-specific init
  if (document.getElementById('localityGrid')) initHomepage();

  updateCompareBar();
  setTimeout(initScrollAnimations, 100);
});
