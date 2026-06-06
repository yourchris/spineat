/* =====================================================================
   SpinEat! — data.js
   Berisi: storage helper (localStorage) + semua MOCK DATA restoran,
   user, dan promosi. File ini disisipkan PERTAMA di setiap halaman.
   ===================================================================== */

/* ---------- Kunci localStorage (lihat diagram arsitektur) ---------- */
const KEYS = {
  USER:        'spineat_currentUser',
  USERS:       'spineat_users',
  FAVORITES:   'spineat_favorites',
  HISTORY:     'spineat_spinHistory',
  RESTAURANTS: 'spineat_restaurants',
  PROMOS:      'spineat_promotions',
  SEEDED:      'spineat_seeded_v5',
};

/* ---------- Storage helper kecil (aman dari error parse) ---------- */
const Store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));

    // Sinkronisasi ke Redis jika merupakan data bersama
    const syncKeys = [KEYS.RESTAURANTS, KEYS.USERS, KEYS.PROMOS];
    if (syncKeys.includes(key)) {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value })
      })
      .then(res => {
        if (!res.ok) console.warn('SpinEat!: Gagal sinkronisasi data baru ke Redis');
      })
      .catch(err => console.warn('SpinEat!: Gagal sinkronisasi data baru ke Redis:', err));
    }
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};

/* ---------- MOCK DATA RESTORAN (area Bali) ----------------------------
   Catatan: gambar restoran disimulasikan lewat emoji + gradient (CSS),
   sehingga aplikasi tetap berjalan 100% offline tanpa file gambar.
   priceLevel: 1 = murah ($), 2 = sedang ($$), 3 = mahal ($$$)
   ------------------------------------------------------------------- */
const SEED_RESTAURANTS = [
  {
    id: 'r01', name: 'Warung Bu Kris Ayam Betutu', cuisine: 'Indonesia',
    emoji: '🍗', tint: '#E8513A', halal: true, priceLevel: 2,
    rating: 4.7, reviews: 1280, distance: 1.2, area: 'Denpasar',
    address: 'Jl. Tukad Pakerisan No.107, Denpasar',
    hours: '10.00 – 22.00', lat: -8.687, lng: 115.234,
    image: 'img/Warung-Bu-Kris-Ayam-Betutu.jpg',
    desc: 'Ayam betutu legendaris dengan bumbu rempah khas Bali yang meresap sampai ke tulang.',
    menu: [
      { name: 'Ayam Betutu Utuh', price: 95000 },
      { name: 'Nasi Campur Bu Kris', price: 38000 },
      { name: 'Sambal Matah', price: 8000 },
    ],
    reviewList: [
      { user: 'Putu A.', rating: 5, text: 'Bumbunya juara, pedasnya pas. Wajib pesan utuh!' },
      { user: 'Sinta', rating: 4, text: 'Enak banget walau agak ramai pas jam makan siang.' },
    ],
  },
  {
    id: 'r02', name: 'Babi Guling Pak Malen', cuisine: 'Bali',
    emoji: '🐖', tint: '#B23A2E', halal: false, priceLevel: 2,
    rating: 4.6, reviews: 2103, distance: 2.8, area: 'Seminyak',
    address: 'Jl. Sunset Road No.554, Seminyak',
    hours: '08.00 – 17.00', lat: -8.683, lng: 115.168,
    image: 'img/Babi-Guling-Pak-Malen.jpg',
    desc: 'Babi guling kulit garing dengan lawar dan sate lilit, ikon kuliner Bali.',
    menu: [
      { name: 'Nasi Babi Guling Spesial', price: 55000 },
      { name: 'Sate Lilit (5 tusuk)', price: 25000 },
      { name: 'Lawar Bali', price: 20000 },
    ],
    reviewList: [
      { user: 'Gede', rating: 5, text: 'Kulitnya kriuk maksimal, porsinya mantap.' },
      { user: 'Anom', rating: 4, text: 'Mantap tapi datang pagi biar nggak kehabisan.' },
    ],
  },
  {
    id: 'r03', name: 'Crumb & Coaster', cuisine: 'Western / Cafe',
    emoji: '🥞', tint: '#F2A93B', halal: true, priceLevel: 2,
    rating: 4.5, reviews: 940, distance: 3.4, area: 'Kuta',
    address: 'Jl. Benesari No.2E, Kuta',
    hours: '07.00 – 23.00', lat: -8.717, lng: 115.169,
    image: 'img/Crumb-&-Coaster.png',
    desc: 'Brunch spot favorit turis: pancake, eggs benedict, dan kopi specialty.',
    menu: [
      { name: 'Big Brekkie Plate', price: 78000 },
      { name: 'Buttermilk Pancake', price: 62000 },
      { name: 'Flat White', price: 35000 },
    ],
    reviewList: [
      { user: 'Maya', rating: 5, text: 'Tempat brunch terbaik di Kuta, kopinya enak.' },
      { user: 'Dewi', rating: 4, text: 'Suasananya cozy, cocok buat kerja.' },
    ],
  },
  {
    id: 'r04', name: 'Nasi Pedas Bu Andika', cuisine: 'Indonesia',
    emoji: '🌶️', tint: '#E8513A', halal: true, priceLevel: 1,
    rating: 4.4, reviews: 3120, distance: 0.9, area: 'Kuta',
    address: 'Jl. Raya Kuta No.117, Kuta',
    hours: '24 Jam', lat: -8.709, lng: 115.176,
    image: 'img/Nasi-Pedas-Bu-Andika.jpg',
    desc: 'Nasi campur pedas legendaris yang buka 24 jam, murah dan bikin nagih.',
    menu: [
      { name: 'Nasi Pedas Komplit', price: 28000 },
      { name: 'Ayam Suwir Pedas', price: 12000 },
      { name: 'Telur Dadar', price: 7000 },
    ],
    reviewList: [
      { user: 'Krisna', rating: 5, text: 'Murah meriah, pedasnya nampol. Favorit anak kos!' },
      { user: 'Indra', rating: 4, text: 'Buka 24 jam jadi penyelamat lapar tengah malam.' },
    ],
  },
  {
    id: 'r05', name: 'Sushimi Bali', cuisine: 'Jepang',
    emoji: '🍣', tint: '#3E6B4F', halal: true, priceLevel: 3,
    rating: 4.6, reviews: 610, distance: 4.1, area: 'Renon',
    address: 'Jl. Raya Puputan No.88, Renon',
    hours: '11.00 – 22.00', lat: -8.673, lng: 115.235,
    image: 'img/Sushimi-Bali.jpg',
    desc: 'Sushi & sashimi segar dengan harga premium, bahan didatangkan harian.',
    menu: [
      { name: 'Salmon Sashimi Set', price: 145000 },
      { name: 'Dragon Roll', price: 98000 },
      { name: 'Chicken Katsu Don', price: 72000 },
    ],
    reviewList: [
      { user: 'Wira', rating: 5, text: 'Salmonnya fresh banget, worth the price.' },
      { user: 'Lia', rating: 4, text: 'Premium tapi sebanding sama kualitasnya.' },
    ],
  },
  {
    id: 'r06', name: 'Mie Gacoan Teuku Umar', cuisine: 'Indonesia',
    emoji: '🍜', tint: '#E8513A', halal: true, priceLevel: 1,
    rating: 4.3, reviews: 5400, distance: 1.8, area: 'Denpasar',
    address: 'Jl. Teuku Umar No.155, Denpasar',
    hours: '10.00 – 23.00', lat: -8.681, lng: 115.211,
    image: 'img/Mie-Gacoan-Teuku-Umar.jpg',
    desc: 'Mie pedas level setan dengan dimsum, primadona mahasiswa karena murah.',
    menu: [
      { name: 'Mie Hompimpa (Setan)', price: 11000 },
      { name: 'Udang Keju', price: 10000 },
      { name: 'Es Gobak Sodor', price: 8000 },
    ],
    reviewList: [
      { user: 'Bayu', rating: 5, text: 'Murah dan pedasnya bener-bener nampol!' },
      { user: 'Citra', rating: 4, text: 'Sering antri tapi worth it.' },
    ],
  },
  {
    id: 'r07', name: 'The Shady Shack', cuisine: 'Vegetarian',
    emoji: '🥗', tint: '#3E6B4F', halal: true, priceLevel: 2,
    rating: 4.7, reviews: 880, distance: 6.2, area: 'Canggu',
    address: 'Jl. Tanah Barak No.57, Canggu',
    hours: '07.30 – 22.00', lat: -8.654, lng: 115.131,
    image: 'img/The-Shady-Shack.jpg',
    desc: 'Plant-based cafe dengan bowl sehat dan smoothie, vibes tropis Canggu.',
    menu: [
      { name: 'Buddha Bowl', price: 75000 },
      { name: 'Tempeh Burger', price: 68000 },
      { name: 'Green Smoothie', price: 42000 },
    ],
    reviewList: [
      { user: 'Sari', rating: 5, text: 'Sehat, enak, dan tempatnya estetik banget.' },
      { user: 'Nadia', rating: 5, text: 'Smoothie-nya segar, cocok abis olahraga.' },
    ],
  },
  {
    id: 'r08', name: 'Naughty Nuri\'s Warung', cuisine: 'BBQ / Western',
    emoji: '🍖', tint: '#B23A2E', halal: false, priceLevel: 3,
    rating: 4.5, reviews: 1760, distance: 8.5, area: 'Ubud',
    address: 'Jl. Raya Sanggingan, Ubud',
    hours: '11.00 – 22.00', lat: -8.498, lng: 115.255,
    image: 'img/Naughty-Nuri\'s-Warung.jpg',
    desc: 'Pork ribs panggang legendaris ditemani martini, ikon kuliner Ubud.',
    menu: [
      { name: 'BBQ Pork Ribs', price: 165000 },
      { name: 'Grilled Sausage', price: 85000 },
      { name: 'Classic Martini', price: 90000 },
    ],
    reviewList: [
      { user: 'Tom', rating: 5, text: 'Ribs-nya juicy, salah satu terbaik di Bali.' },
      { user: 'Agung', rating: 4, text: 'Rame turis tapi memang enak.' },
    ],
  },
  {
    id: 'r09', name: 'Bakso Pak Kumis', cuisine: 'Indonesia',
    emoji: '🍲', tint: '#F2A93B', halal: true, priceLevel: 1,
    rating: 4.2, reviews: 980, distance: 2.1, area: 'Denpasar',
    address: 'Jl. Gatot Subroto, Denpasar',
    hours: '09.00 – 21.00', lat: -8.645, lng: 115.219,
    image: 'img/Bakso-Pak-Kumis.jpg',
    desc: 'Bakso urat dan bakso telur dengan kuah kaldu gurih yang menghangatkan.',
    menu: [
      { name: 'Bakso Spesial Komplit', price: 25000 },
      { name: 'Bakso Urat', price: 20000 },
      { name: 'Es Teh Manis', price: 5000 },
    ],
    reviewList: [
      { user: 'Eka', rating: 4, text: 'Kuahnya gurih, baksonya kenyal. Mantap.' },
      { user: 'Rai', rating: 4, text: 'Murah dan mengenyangkan.' },
    ],
  },
  {
    id: 'r10', name: 'Pizzeria Napoli', cuisine: 'Italia',
    emoji: '🍕', tint: '#E8513A', halal: true, priceLevel: 3,
    rating: 4.4, reviews: 720, distance: 5.0, area: 'Sanur',
    address: 'Jl. Danau Tamblingan No.99, Sanur',
    hours: '12.00 – 23.00', lat: -8.692, lng: 115.262,
    image: 'img/Pizzeria-Napoli.jpg',
    desc: 'Pizza Neapolitan dengan oven kayu autentik dan pasta homemade.',
    menu: [
      { name: 'Pizza Margherita', price: 95000 },
      { name: 'Spaghetti Carbonara', price: 88000 },
      { name: 'Tiramisu', price: 55000 },
    ],
    reviewList: [
      { user: 'Marco', rating: 5, text: 'Pizzanya autentik, pinggirannya empuk.' },
      { user: 'Wulan', rating: 4, text: 'Porsi besar, cocok sharing.' },
    ],
  },
  {
    id: 'r11', name: 'Soto Ayam Pak Min', cuisine: 'Indonesia',
    emoji: '🥣', tint: '#F2A93B', halal: true, priceLevel: 1,
    rating: 4.3, reviews: 640, distance: 1.5, area: 'Denpasar',
    address: 'Jl. Hayam Wuruk No.45, Denpasar',
    hours: '07.00 – 15.00', lat: -8.658, lng: 115.236,
    image: 'img/Soto-Ayam-Pak-Min.jpg',
    desc: 'Soto ayam kuning bening dengan suwiran ayam melimpah, sarapan favorit.',
    menu: [
      { name: 'Soto Ayam Komplit', price: 22000 },
      { name: 'Nasi Putih', price: 5000 },
      { name: 'Sate Telur Puyuh', price: 10000 },
    ],
    reviewList: [
      { user: 'Komang', rating: 4, text: 'Sarapan paling pas, kuahnya seger.' },
      { user: 'Ayu', rating: 5, text: 'Ayamnya banyak, harganya bersahabat.' },
    ],
  },
  {
    id: 'r12', name: 'Mexicola Cantina', cuisine: 'Meksiko',
    emoji: '🌮', tint: '#B23A2E', halal: false, priceLevel: 3,
    rating: 4.5, reviews: 1340, distance: 7.0, area: 'Seminyak',
    address: 'Jl. Kayu Jati No.9X, Seminyak',
    hours: '11.00 – 24.00', lat: -8.690, lng: 115.157,
    image: 'img/Mexicola-Cantina.jpg',
    desc: 'Tacos, margarita, dan vibes pesta khas Meksiko di jantung Seminyak.',
    menu: [
      { name: 'Fish Tacos (3 pcs)', price: 110000 },
      { name: 'Beef Burrito', price: 98000 },
      { name: 'Frozen Margarita', price: 95000 },
    ],
    reviewList: [
      { user: 'Jess', rating: 5, text: 'Tacos-nya enak, suasananya hidup banget.' },
      { user: 'Putri', rating: 4, text: 'Cocok buat nongkrong malam.' },
    ],
  },
];

/* ---------- MOCK USERS (termasuk 1 akun admin) ---------- */
const SEED_USERS = [
  {
    id: 'u-admin', name: 'Admin SpinEat', email: 'admin@spineat.com',
    password: 'admin123', role: 'admin', joined: '2027-01-05', spins: 0,
  },
  {
    id: 'u-demo', name: 'Raditya', email: 'demo@spineat.com',
    password: 'demo123', role: 'user', joined: '2027-02-10', spins: 14,
  },
  {
    id: 'u-002', name: 'Indra Gunasta', email: 'indra@mail.com',
    password: 'indra123', role: 'user', joined: '2027-02-15', spins: 9,
  },
  {
    id: 'u-003', name: 'Chrisna Caka', email: 'chrisna@mail.com',
    password: 'chrisna123', role: 'user', joined: '2027-03-01', spins: 21,
  },
];

/* ---------- MOCK PROMOSI (dikelola dari admin) ---------- */
const SEED_PROMOS = [
  { id: 'p01', title: 'Diskon 20% Ayam Betuto', restaurantId: 'r01', code: 'BETUTU20', active: true,  desc: 'Potongan 20% untuk pembelian ayam betutu utuh.' },
  { id: 'p02', title: 'Gratis Es Teh',          restaurantId: 'r06', code: 'GACOANTEH', active: true,  desc: 'Gratis es teh setiap pembelian min. Rp25.000.' },
  { id: 'p03', title: 'Brunch Weekend 15%',      restaurantId: 'r03', code: 'BRUNCH15', active: false, desc: 'Diskon 15% menu brunch Sabtu–Minggu.' },
];

/* ---------- Seeding: isi localStorage sekali di awal ---------- */
function initData() {
  if (!Store.get(KEYS.SEEDED)) {
    Store.set(KEYS.RESTAURANTS, SEED_RESTAURANTS);
    Store.set(KEYS.USERS, SEED_USERS);
    Store.set(KEYS.PROMOS, SEED_PROMOS);
    Store.set(KEYS.FAVORITES, []);
    Store.set(KEYS.HISTORY, []);
    Store.set(KEYS.SEEDED, true);
  } else {
    // Migrasi: Pastikan semua data restoran di localStorage tersinkronisasi path gambarnya dari seed
    const currentList = Store.get(KEYS.RESTAURANTS, []);
    let updated = false;
    currentList.forEach(r => {
      const seedMatch = SEED_RESTAURANTS.find(s => s.id === r.id);
      if (seedMatch && seedMatch.image && r.image !== seedMatch.image) {
        r.image = seedMatch.image;
        updated = true;
      }
    });
    if (updated) {
      Store.set(KEYS.RESTAURANTS, currentList);
    }
  }
}
initData();

// Sinkronisasi data di latar belakang dari Redis (SWR)
function syncWithRedis() {
  fetch('/api/data')
    .then(res => {
      if (!res.ok) throw new Error('API server error');
      return res.json();
    })
    .then(serverData => {
      let changed = false;
      const syncKeys = [KEYS.RESTAURANTS, KEYS.USERS, KEYS.PROMOS];
      syncKeys.forEach(key => {
        const localVal = Store.get(key);
        const serverVal = serverData[key];
        if (serverVal !== null && serverVal !== undefined) {
          if (JSON.stringify(localVal) !== JSON.stringify(serverVal)) {
            localStorage.setItem(key, JSON.stringify(serverVal));
            changed = true;
          }
        }
      });
      if (changed) {
        console.log('SpinEat!: Menemukan perubahan data di Redis. Memuat ulang halaman...');
        location.reload();
      }
    })
    .catch(err => {
      console.warn('SpinEat!: Gagal sinkronisasi data dengan Redis:', err);
    });
}

if (typeof fetch === 'function') {
  setTimeout(syncWithRedis, 100);
}
