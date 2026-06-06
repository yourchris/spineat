/* =====================================================================
   SpinEat! — utils.js
   Fungsi bantu: data restoran, favorit, riwayat spin, filter,
   algoritma "Magic Spin", formatter, navbar, toast, dan guard halaman.
   Disisipkan SETELAH data.js.
   ===================================================================== */

/* ---------------- Akses data restoran ---------------- */
function getRestaurants()      { return Store.get(KEYS.RESTAURANTS, []); }
function saveRestaurants(list) { Store.set(KEYS.RESTAURANTS, list); }
function getRestaurant(id)     { return getRestaurants().find(r => r.id === id) || null; }

/* ---------------- Akses user (untuk admin) ---------------- */
function getUsers()      { return Store.get(KEYS.USERS, []); }
function saveUsers(list) { Store.set(KEYS.USERS, list); }

/* ---------------- Promosi ---------------- */
function getPromos()      { return Store.get(KEYS.PROMOS, []); }
function savePromos(list) { Store.set(KEYS.PROMOS, list); }

/* ---------------- Favorit ---------------- */
function getFavorites() { return Store.get(KEYS.FAVORITES, []); }
function isFavorite(id) { return getFavorites().includes(id); }
function toggleFavorite(id) {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx === -1) favs.push(id);
  else favs.splice(idx, 1);
  Store.set(KEYS.FAVORITES, favs);
  return idx === -1; // true = baru ditambahkan
}

/* ---------------- Riwayat spin ---------------- */
function getHistory() { return Store.get(KEYS.HISTORY, []); }
function addHistory(restaurantId) {
  const hist = getHistory();
  hist.unshift({ restaurantId, at: Date.now() });
  // simpan maksimal 50 riwayat terakhir
  Store.set(KEYS.HISTORY, hist.slice(0, 50));

  // tambah counter spin pada user aktif
  const user = getCurrentUser && getCurrentUser();
  if (user) {
    const users = getUsers();
    const u = users.find(x => x.id === user.id);
    if (u) { u.spins = (u.spins || 0) + 1; saveUsers(users); }
  }
}
function clearHistory() { Store.set(KEYS.HISTORY, []); }

/* ---------------- Filter restoran ----------------
   filters = { maxDistance, prices:[1,2,3], halal:'all'|'halal'|'non', cuisine:'all'|'...' }
   --------------------------------------------------- */
function filterRestaurants(filters = {}) {
  const {
    maxDistance = 99,
    prices = [1, 2, 3],
    halal = 'all',
    cuisine = 'all',
  } = filters;

  return getRestaurants().filter(r => {
    if (r.distance > maxDistance) return false;
    if (prices.length && !prices.includes(r.priceLevel)) return false;
    if (halal === 'halal' && !r.halal) return false;
    if (halal === 'non' && r.halal) return false;
    if (cuisine !== 'all' && r.cuisine !== cuisine) return false;
    return true;
  });
}

/* ---------------- Magic Spin (pemilihan berbobot) ----------------
   Probabilitas dipengaruhi rating (restoran rating tinggi lebih sering
   muncul) — sesuai opsi "rating sebagai bobot" pada charter.
   ----------------------------------------------------------------- */
function pickWinner(list) {
  if (!list.length) return null;
  const weights = list.map(r => Math.pow(r.rating, 2)); // rating^2 sebagai bobot
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

/* ---------------- Formatter ---------------- */
function formatRupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}
function priceLabel(level) {
  return ['', 'Rp', 'Rp Rp', 'Rp Rp Rp'][level] || 'Rp';
}
function priceText(level) {
  return ['', 'Murah', 'Menengah', 'Premium'][level] || '-';
}
function starHTML(rating) {
  const full = Math.round(rating);
  let out = '';
  for (let i = 1; i <= 5; i++) out += `<span class="${i <= full ? 'on' : 'off'}">★</span>`;
  return `<span class="stars">${out}</span>`;
}
function timeAgo(ts) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

/* ---------------- Query string ---------------- */
function getParam(name) {
  return new URLSearchParams(location.search).get(name);
}

/* ---------------- Toast notifikasi ---------------- */
function toast(msg, type = 'info') {
  let host = document.querySelector('.toast-host');
  if (!host) {
    host = document.createElement('div');
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

/* ---------------- Responsive Navbar pengguna ----------------
   Sisipkan <div id="topnav"></div> lalu panggil renderNav('home' | 'spin' | 'favorites' | 'profile').
   ------------------------------------------------- */
function renderNav(active) {
  const host = document.getElementById('topnav');
  if (!host) return;
  const user = getCurrentUser();
  const links = [
    { id: 'home',      label: 'Beranda',   icon: '🏠', href: 'home.html' },
    { id: 'spin',      label: 'Spin',      icon: '🎲', href: 'spin.html' },
    { id: 'favorites', label: 'Favorit',   icon: '♥',  href: 'favorites.html' },
    { id: 'profile',   label: 'Profil',    icon: '👤', href: 'profile.html' },
  ];
  host.innerHTML = `
    <nav class="responsive-nav">
      <!-- Sisi Kiri: Logo Brand (hanya muncul di Desktop) -->
      <a class="nav-brand" href="home.html">
        <span class="brand-mark">🍽️</span>
        <span class="brand-name">SpinEat<span class="bang">!</span></span>
      </a>

      <!-- Sisi Tengah: Link Navigasi (Bottom Tab di Mobile, Link horizontal di Desktop) -->
      <div class="nav-links-wrap">
        ${links.map(l => `
          <a href="${l.href}" class="nav-link-item ${active === l.id ? 'active' : ''}">
            <span class="nav-icon">${l.icon}</span>
            <span class="nav-label">${l.label}</span>
          </a>
        `).join('')}
        ${user && user.role === 'admin' ? `
          <a href="admin/index.html" class="nav-link-item admin-pill-bottom">
            <span class="nav-icon">🛡️</span>
            <span class="nav-label">Admin</span>
          </a>
        ` : ''}
      </div>

      <!-- Sisi Kanan: Profil User & Logout (hanya muncul di Desktop) -->
      <div class="nav-user-section">
        <span class="nav-username">Hai, ${user ? user.name.split(' ')[0] : 'Tamu'}</span>
        <button class="btn-logout" onclick="logout()">Keluar</button>
      </div>
    </nav>`;
}

/* ---------------- Sidebar admin ----------------
   Sisipkan <div id="adminnav"></div> lalu panggil renderAdminNav('dashboard').
   ----------------------------------------------- */
function renderAdminNav(active) {
  const host = document.getElementById('adminnav');
  if (!host) return;
  const user = getCurrentUser();
  const items = [
    { id: 'dashboard',   label: 'Dashboard',  icon: '📊', href: 'index.html' },
    { id: 'restaurants', label: 'Restoran',   icon: '🍽️', href: 'restaurants.html' },
    { id: 'users',       label: 'Pengguna',   icon: '👥', href: 'users.html' },
    { id: 'analytics',   label: 'Analitik',   icon: '📈', href: 'analytics.html' },
    { id: 'promotions',  label: 'Promosi',    icon: '🏷️', href: 'promotions.html' },
  ];
  host.innerHTML = `
    <aside class="sidebar">
      <a class="brand admin-brand" href="../home.html">
        <span class="brand-mark">🍽️</span>
        <span class="brand-name">SpinEat<span class="bang">!</span></span>
        <span class="admin-tag">ADMIN</span>
      </a>
      <nav class="side-links">
        ${items.map(i => `<a href="${i.href}" class="${active === i.id ? 'active' : ''}"><span class="ic">${i.icon}</span>${i.label}</a>`).join('')}
      </nav>
      <div class="side-foot">
        <div class="side-user">
          <div class="avatar">${user ? user.name.charAt(0) : 'A'}</div>
          <div>
            <strong>${user ? user.name : 'Admin'}</strong>
            <small>Administrator</small>
          </div>
        </div>
        <button class="btn-ghost full" onclick="logout()">Keluar</button>
      </div>
    </aside>`;
}

/* ---------------- Render Feed Beranda ---------------- */
function renderHomeFeed() {
  const feedRoot = document.getElementById('feedRoot');
  if (!feedRoot) return;

  const list = getRestaurants();
  if (!list.length) {
    feedRoot.innerHTML = `
      <div class="empty">
        <div class="big">🤷</div>
        <h3>Belum ada rekomendasi</h3>
        <p class="muted">Silakan hubungi administrator.</p>
      </div>`;
    return;
  }

  let html = '';
  list.forEach((r, idx) => {
    const fav = isFavorite(r.id);
    html += `
      <div class="feed-card">
        <div class="card-media" style="background: ${r.tint}22; overflow: hidden; position: relative;">
          ${r.image ? `<img src="${r.image}" alt="${r.name}" style="width: 100%; height: 100%; object-fit: cover; position: absolute; inset: 0;" />` : r.emoji}
          <button class="r-fav ${fav ? 'on' : ''}" data-id="${r.id}" title="${fav ? 'Hapus dari favorit' : 'Simpan ke favorit'}" style="z-index: 2;">
            ${fav ? '♥' : '♡'}
          </button>
        </div>
        <div class="card-content">
          <div class="card-header">
            <a href="detail.html?id=${r.id}" class="card-title">${r.name}</a>
          </div>
          <div class="card-meta">
            ${starHTML(r.rating)} <span class="muted" style="font-size:13px">${r.rating}</span>
            <span class="badge ${r.halal ? 'halal' : 'non'}">${r.halal ? '✓ Halal' : 'Non-Halal'}</span>
            <span class="badge price">${priceLabel(r.priceLevel)}</span>
          </div>
          <div class="card-footer">
            <span class="dist-info">📍 ${r.distance} km · ${r.area}</span>
            <a class="btn btn-outline" href="detail.html?id=${r.id}" style="padding: 7px 15px; font-size: 13px;">Lihat Detail</a>
          </div>
        </div>
      </div>`;

    // Inject CTA Banner after 3 cards (index 2)
    if (idx === 2) {
      html += `
        <div class="cta-banner">
          <h3>Masih bingung? 🤔</h3>
          <p>Coba putar roda keberuntungan di Magic Spin!</p>
          <button class="btn-cta" onclick="location.href='spin.html'">🎲 Mulai Magic Spin</button>
        </div>`;
    }
  });

  feedRoot.innerHTML = html;

  // Bind favorite toggle events
  feedRoot.querySelectorAll('.r-fav').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.id;
      const added = toggleFavorite(id);
      btn.textContent = added ? '♥' : '♡';
      btn.classList.toggle('on', added);
      toast(added ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit', added ? 'success' : 'info');
    });
  });
}

