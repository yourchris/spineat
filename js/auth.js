/* =====================================================================
   SpinEat! — auth.js
   Logika autentikasi: register, login, logout, sesi pengguna,
   serta guard (requireAuth / requireAdmin). Disisipkan SETELAH utils.js.

   NB: Ini mock auth frontend — password disimpan apa adanya di
   localStorage hanya untuk keperluan prototipe, BUKAN untuk produksi.
   ===================================================================== */

/* ---------------- Sesi ---------------- */
function getCurrentUser() { return Store.get(KEYS.USER, null); }
function setCurrentUser(user) { Store.set(KEYS.USER, user); }

/* ---------------- Register ---------------- */
function registerUser({ name, email, password }) {
  name = (name || '').trim();
  email = (email || '').trim().toLowerCase();

  if (!name || !email || !password)
    return { ok: false, msg: 'Semua kolom wajib diisi.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return { ok: false, msg: 'Format email tidak valid.' };
  if (password.length < 6)
    return { ok: false, msg: 'Password minimal 6 karakter.' };

  const users = getUsers();
  if (users.some(u => u.email === email))
    return { ok: false, msg: 'Email sudah terdaftar.' };

  const user = {
    id: 'u-' + Date.now(),
    name, email, password,
    role: 'user',
    joined: new Date().toISOString().slice(0, 10),
    spins: 0,
  };
  users.push(user);
  saveUsers(users);

  const { password: _, ...safe } = user;
  setCurrentUser(safe);
  return { ok: true, user: safe };
}

/* ---------------- Login ---------------- */
function loginUser({ email, password }) {
  email = (email || '').trim().toLowerCase();
  const users = getUsers();
  const found = users.find(u => u.email === email && u.password === password);
  if (!found) return { ok: false, msg: 'Email atau password salah.' };

  const { password: _, ...safe } = found;
  setCurrentUser(safe);
  return { ok: true, user: safe };
}

/* ---------------- Logout ---------------- */
function logout() {
  Store.remove(KEYS.USER);
  // arahkan kembali ke halaman login (cek apakah di dalam folder admin)
  const prefix = location.pathname.includes('/admin/') ? '../' : '';
  location.href = prefix + 'index.html';
}

/* ---------------- Guard ---------------- */
function requireAuth() {
  if (!getCurrentUser()) {
    const prefix = location.pathname.includes('/admin/') ? '../' : '';
    location.href = prefix + 'index.html';
    return false;
  }
  return true;
}
function requireAdmin() {
  const user = getCurrentUser();
  if (!user) { location.href = '../index.html'; return false; }
  if (user.role !== 'admin') { location.href = '../home.html'; return false; }
  return true;
}
