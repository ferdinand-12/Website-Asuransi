const content = document.getElementById('content');
const nav = document.getElementById('nav');
const navLogin = document.querySelector('[data-link="login"]');
const navSignup = document.querySelector('[data-link="signup"]');
const navHome = document.querySelector('[data-link="home"]');
const navHistory = document.getElementById('nav-history');
const navLogout = document.getElementById('nav-logout');

let users = JSON.parse(localStorage.getItem('users') || '[]');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let orders = JSON.parse(localStorage.getItem('orders') || '[]');

if (!users.find(u => u.email === 'test@u.com')) {
  users.push({ email: 'test@u.com', password: 'password123', name: 'User Test', phone: '081234567890' });
  localStorage.setItem('users', JSON.stringify(users));
}

const PRODUCTS = [
  // Health
  { id: 'health-1', type: 'Kesehatan', title: 'SehatPlus Family', company: 'SehatCare', priceBase: 2000000,
    desc: 'Perlindungan rawat inap dan rawat jalan untuk keluarga. Limit tahunan: Rp100 juta. Akses rumah sakit rekanan.' },
  { id: 'health-2', type: 'Kesehatan', title: 'MedLife Silver', company: 'MedLife', priceBase: 2200000,
    desc: 'Perlindungan dasar + pemeriksaan kesehatan tahunan. Klaim cashless tersedia.' },
  { id: 'health-3', type: 'Kesehatan', title: 'Health Premium Plus', company: 'Prima Asuransi', priceBase: 3500000,
    desc: 'Manfaat lebih untuk rawat jalan dan rawat inap, termasuk layanan telemedicine.' },

  // Car
  { id: 'car-1', type: 'Mobil', title: 'Auto Protect Basic', company: 'MobilSafe', priceBase: 0,
    desc: 'All-risk untuk mobil baru. Jaminan penggantian suku cadang asli.' },
  { id: 'car-2', type: 'Mobil', title: 'TPL Standard', company: 'PTL Insurance', priceBase: 0,
    desc: 'Third-party liability: perlindungan terhadap kerusakan pihak ketiga.' },
  { id: 'car-3', type: 'Mobil', title: 'Comprehensive Senior', company: 'CareDrive', priceBase: 0,
    desc: 'All-risk untuk mobil lama dengan diskon premi khusus.' },

  // Life
  { id: 'life-1', type: 'Jiwa', title: 'Life Protect 1M', company: 'Lifesafe', sum:1000000000,
    desc: 'Pertanggungan Rp1.000.000.000 — untuk perlindungan dasar keluarga.' },
  { id: 'life-2', type: 'Jiwa', title: 'Life Protect 3.5M', company: 'SecureLife', sum:3500000000,
    desc: 'Pertanggungan Rp3.500.000.000 — premi kompetitif, usia maksimal 65 tahun.' },
  { id: 'life-3', type: 'Jiwa', title: 'Life Elite 10M', company: 'Prime Life', sum:10000000000,
    desc: 'Pertanggungan besar untuk kebutuhan finansial jangka panjang keluarga.' }
];

function showPage(name) {
  if (name === 'login') renderLogin();
  else if (name === 'signup') renderSignup();
  else if (name === 'home') renderHome();
  else if (name.startsWith('detail-')) {
    const id = name.split('detail-')[1]; openDetail(id);
  } else if (name.startsWith('purchase-')) {
    const parts = name.split('purchase-')[1].split('-');
    startPurchase(parts[0], parts[1]);
  } else if (name === 'checkout') renderCheckout();
  else if (name === 'history') renderHistory();
}

nav.addEventListener('click', (e) => {
  const link = e.target.closest('[data-link]');
  if (!link) return;
  e.preventDefault();
  const name = link.dataset.link;
  if (name === 'home') renderHome();
  if (name === 'login') renderLogin();
  if (name === 'signup') renderSignup();
  if (name === 'history') renderHistory();
});
navLogout.addEventListener('click', (e) => { e.preventDefault(); logout(); });

function updateNav() {
  if (currentUser) {
    navLogin.style.display = 'none';
    navSignup.style.display = 'none';
    navLogout.style.display = 'inline';
    navHistory.style.display = 'inline';
  } else {
    navLogin.style.display = 'inline';
    navSignup.style.display = 'inline';
    navLogout.style.display = 'none';
    navHistory.style.display = 'none';
  }
}

function renderLogin() {
  content.innerHTML = `
    <div class="form-box" style="max-width:520px;margin:20px auto">
      <h2 style="text-align:center;margin:0 0 8px">Masuk ke Asuraku</h2>
      <p class="small" style="text-align:center;margin-bottom:12px">Masukkan email & kata sandi Anda</p>
      <form id="form-login" novalidate>
        <label for="login-email">Email</label>
        <input id="login-email" type="email" />
        <label for="login-password">Kata Sandi</label>
        <input id="login-password" type="password" />
        <div style="display:flex;align-items:center;gap:8px;margin:8px 0">
          <input id="remember" type="checkbox"><label for="remember">Remember me</label>
          <a href="#" style="margin-left:auto;font-size:13px;color:var(--accent)">Forgot password?</a>
        </div>
        <div id="login-msg"></div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button type="submit" class="btn">Login</button>
          <button type="button" class="btn secondary" id="to-signup">Sign Up</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('to-signup').addEventListener('click', (e) => { renderSignup(); });
  document.getElementById('form-login').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value;
    const msg = document.getElementById('login-msg'); msg.innerHTML = '';
    const errors = [];
    if (!email || !pass) errors.push('Email dan kata sandi harus diisi.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Format email tidak valid.');
    if (errors.length) { msg.innerHTML = errors.map(x => `<div class="error">${x}</div>`).join(''); return; }

    const stored = users.find(u => u.email === email && u.password === pass);
    if (stored) {
      currentUser = stored; localStorage.setItem('currentUser', JSON.stringify(currentUser));
      msg.innerHTML = `<div class="success">Login berhasil.</div>`;
      updateNav();
      setTimeout(() => renderHome(), 600);
    } else {
      msg.innerHTML = `<div class="error">Email atau kata sandi salah.</div>`;
    }
  });
}

function renderSignup() {
  content.innerHTML = `
    <div class="form-box" style="max-width:560px;margin:20px auto">
      <h2 style="text-align:center;margin-bottom:6px">Daftar Akun</h2>
      <form id="form-signup" novalidate>
        <label for="su-email">Email</label><input id="su-email" type="email" />
        <label for="su-password">Kata Sandi</label><input id="su-password" type="password" />
        <label for="su-password2">Konfirmasi Kata Sandi</label><input id="su-password2" type="password" />
        <label for="su-name">Nama Lengkap</label><input id="su-name" type="text" />
        <label for="su-phone">Nomor Handphone</label><input id="su-phone" type="text" placeholder="08xxxxxxxxxx" />
        <div id="signup-msg"></div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn" type="submit">Daftar</button>
          <button type="button" class="btn secondary" id="to-login">Kembali ke Login</button>
        </div>
      </form>
    </div>
  `;
  document.getElementById('to-login').addEventListener('click', () => renderLogin());
  document.getElementById('form-signup').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('su-email').value.trim();
    const pass = document.getElementById('su-password').value;
    const pass2 = document.getElementById('su-password2').value;
    const name = document.getElementById('su-name').value.trim();
    const phone = document.getElementById('su-phone').value.trim();
    const msg = document.getElementById('signup-msg'); msg.innerHTML = '';
    const errs = [];
    if (!email || !pass || !name || !phone) errs.push('Email, kata sandi, nama lengkap, dan nomor handphone wajib diisi.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('Format email tidak valid.');
    if (pass && pass.length < 8) errs.push('Kata sandi minimal 8 karakter.');
    if (pass !== pass2) errs.push('Kata sandi dan konfirmasi tidak sesuai.');
    if (name && (name.length < 3 || name.length > 32 || /\d/.test(name))) errs.push('Nama lengkap harus 3-32 karakter dan tidak boleh mengandung angka.');
    if (phone && !/^08\d{8,14}$/.test(phone)) errs.push('Nomor handphone harus diawali 08, hanya angka, panjang 10-16 digit.');
    if (users.find(u => u.email === email)) errs.push('Email sudah terdaftar.');

    if (errs.length) { msg.innerHTML = errs.map(x => `<div class="error">${x}</div>`).join(''); return; }
    const newUser = { email, password: pass, name, phone };
    users.push(newUser); localStorage.setItem('users', JSON.stringify(users));
    msg.innerHTML = `<div class="success">Pendaftaran berhasil. Silakan login.</div>`;
    setTimeout(() => renderLogin(), 900);
  });
}

function renderHome() {
  const userName = currentUser ? currentUser.name : null;
  content.innerHTML = `
    <div class="hero card">
      <h1>Find the Best Insurance for Your Life</h1>
      <p class>${userName ? `Welcome back, ${userName}! Choose the right plan that fits your needs.` : 'Login or sign up to explore our trusted products.'}</p>
      
      <div class="search-box">
        <select id="filter-type">
          <option value="">-- Select Insurance Type --</option>
          <option value="Kesehatan">Kesehatan</option>
          <option value="Mobil">Mobil</option>
          <option value="Jiwa">Jiwa</option>
        </select>
        <button id="btn-filter" class="btn">Show</button>
      </div>
    </div>
     
    <div class="hero-stats">
      <div class="stat-card">
        <h3>50+</h3>
        <p>Produk Asuransi</p>
      </div>
      <div class="stat-card">
        <h3>10K+</h3>
        <p>Nasabah Aktif</p>
      </div>
      <div class="stat-card">
        <h3>98%</h3>
        <p>Kepuasan Pelanggan</p>
      </div>
    </div>
  </div>
  
    <div class="card">
      <h3>Featured Products</h3>
      <div class="products-grid" id="products-grid"></div>
    </div>
  `;
  renderProducts(PRODUCTS);

  document.getElementById('btn-filter').addEventListener('click', () => {
    const type = document.getElementById('filter-type').value;
    if (!type) renderProducts(PRODUCTS);
    else renderProducts(PRODUCTS.filter(p => p.type === type));
  });
}



function renderProducts(list) {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '';
  list.forEach(p => {
    const el = document.createElement('div'); el.className = 'product-card';
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div class="product-type">${p.type}</div>
          <h4 style="margin:8px 0 4px">${p.title}</h4>
          <div class="small">${p.company || ''}</div>
        </div>
        <div style="text-align:right">
          <div class="small">${p.type==='Jiwa' && p.sum ? currency(p.sum) : ''}</div>
          <div style="margin-top:10px"><button class="btn" data-id="${p.id}">Detail</button></div>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });
  grid.querySelectorAll('button[data-id]').forEach(b => b.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id; openDetail(id);
  }));
}

function openDetail(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return alert('Produk tidak ditemukan');
  content.innerHTML = `
    <div class="card">
      <button class="btn secondary" id="back-home">&larr; Kembali</button>
      <h2 style="margin-top:12px">${p.title}</h2>
      <div class="small">${p.type} • ${p.company || ''}</div>
      <p style="margin-top:12px">${p.desc}</p>
      ${(p.sum) ? `<div class="small">Pertanggungan: <strong>${currency(p.sum)}</strong></div>` : ''}
      <div style="margin-top:12px">
        <button id="buy-now" class="btn">Beli Produk</button>
      </div>
    </div>
  `;
  document.getElementById('back-home').addEventListener('click', () => renderHome());
  document.getElementById('buy-now').addEventListener('click', () => {
    if (!currentUser) { alert('Silakan login terlebih dahulu.'); renderLogin(); return; }
    startPurchase(p.type, p.id);
  });
}

function startPurchase(type, productId) {
  const product = PRODUCTS.find(x => x.id === productId) || { id: productId, type, title: `${type} Insurance` };

  if (!currentUser) { alert('Harap login untuk membeli.'); renderLogin(); return; }

  let formHtml = '';
  if (type === 'Mobil' || type === 'mobil') {
    formHtml = `
      <div class="purchase-grid">
        <div>
          <h3>Pembelian Asuransi Mobil</h3>
          <form id="form-car">
            <label>Merk mobil</label><input id="car-merk" type="text" />
            <label>Jenis mobil</label><input id="car-type" type="text" />
            <label>Tahun pembuatan</label><input id="car-year" type="number" min="1900" max="${new Date().getFullYear()}" />
            <label>Harga mobil (Rp)</label><input id="car-price" type="number" min="0" />
            <label>Nomor plat</label><input id="car-plat" type="text" />
            <label>Nomor mesin</label><input id="car-engine" type="text" />
            <label>Nomor rangka</label><input id="car-chassis" type="text" />
            <label>Nama pemilik</label><input id="car-owner" type="text" />
            <label>Foto (masukkan URL gambar untuk simulasi)</label>
            <input id="car-f1" placeholder="tampak depan url" />
            <input id="car-f2" placeholder="tampak belakang url" />
            <input id="car-f3" placeholder="kiri url" />
            <input id="car-f4" placeholder="kanan url" />
            <input id="car-f5" placeholder="dashboard url" />
            <input id="car-f6" placeholder="mesin url" />
            <div id="car-premium" class="small"></div>
            <div id="car-msg"></div>
            <div style="margin-top:12px">
              <button id="car-calc" type="button" class="btn">Hitung Premi</button>
              <button id="car-checkout" type="button" class="btn secondary">Checkout</button>
            </div>
          </form>
        </div>
        <aside class="card">
          <h4>Ringkasan Produk</h4>
          <div class="small">Produk: <strong>${product.title}</strong></div>
          <div class="small">Jenis: ${product.type}</div>
        </aside>
      </div>
    `;
  } else if (type === 'Kesehatan' || type === 'kesehatan') {
    formHtml = `
      <div class="purchase-grid">
        <div>
          <h3>Pembelian Asuransi Kesehatan</h3>
          <form id="form-health">
            <label>Nama lengkap sesuai KTP</label><input id="h-name" type="text" />
            <label>Tanggal lahir</label><input id="h-dob" type="date" />
            <label>Pekerjaan</label><input id="h-job" type="text" />
            <label>Merokok</label><select id="h-smoke"><option value="0">Tidak</option><option value="1">Ya</option></select>
            <label>Riwayat hipertensi</label><select id="h-hip"><option value="0">Tidak</option><option value="1">Ya</option></select>
            <label>Diabetes</label><select id="h-diab"><option value="0">Tidak</option><option value="1">Ya</option></select>
            <div id="health-premium" class="small"></div>
            <div id="health-msg"></div>
            <div style="margin-top:12px">
              <button id="health-calc" type="button" class="btn">Hitung Premi</button>
              <button id="health-checkout" type="button" class="btn secondary">Checkout</button>
            </div>
          </form>
        </div>
        <aside class="card">
          <h4>Ringkasan Produk</h4>
          <div class="small">Produk: <strong>${product.title}</strong></div>
        </aside>
      </div>
    `;
  } else if (type === 'Jiwa' || type === 'jiwa') {
    formHtml = `
      <div class="purchase-grid">
        <div>
          <h3>Pembelian Asuransi Jiwa</h3>
          <form id="form-life">
            <label>Nama lengkap sesuai KTP</label><input id="l-name" type="text" />
            <label>Tanggal lahir</label><input id="l-dob" type="date" />
            <label>Besaran pertanggungan</label>
            <select id="l-sum">
              <option value="1000000000">Rp1.000.000.000</option>
              <option value="2000000000">Rp2.000.000.000</option>
              <option value="3500000000">Rp3.500.000.000</option>
              <option value="5000000000">Rp5.000.000.000</option>
              <option value="10000000000">Rp10.000.000.000</option>
            </select>
            <div id="life-premium" class="small"></div>
            <div id="life-msg"></div>
            <div style="margin-top:12px">
              <button id="life-calc" type="button" class="btn">Hitung Premi</button>
              <button id="life-checkout" type="button" class="btn secondary">Checkout</button>
            </div>
          </form>
        </div>
        <aside class="card">
          <h4>Ringkasan Produk</h4>
          <div class="small">Produk: <strong>${product.title}</strong></div>
        </aside>
      </div>
    `;
  } else {
    alert('Jenis produk tidak dikenali'); return;
  }

  content.innerHTML = `<div class="card"><button class="btn secondary" id="back-home">&larr; Kembali</button></div>${formHtml}`;
  document.getElementById('back-home').addEventListener('click', () => renderHome());

  // attach handlers based on type
  if (type === 'Mobil' || type === 'mobil') {
    document.getElementById('car-calc').addEventListener('click', calcCarPremium);
    document.getElementById('car-checkout').addEventListener('click', () => {
      if (calcCarPremium()) openCheckout('Asuransi Mobil', product.title, parseInt(document.getElementById('form-car').dataset.premium || 0));
    });
  } else if (type === 'Kesehatan' || type === 'kesehatan') {
    document.getElementById('health-calc').addEventListener('click', calcHealthPremium);
    document.getElementById('health-checkout').addEventListener('click', () => {
      if (calcHealthPremium()) openCheckout('Asuransi Kesehatan', product.title, parseInt(document.getElementById('form-health').dataset.premium || 0));
    });
  } else if (type === 'Jiwa' || type === 'jiwa') {
    document.getElementById('life-calc').addEventListener('click', calcLifePremium);
    document.getElementById('life-checkout').addEventListener('click', () => {
      if (calcLifePremium()) openCheckout('Asuransi Jiwa', product.title, parseInt(document.getElementById('form-life').dataset.premium || 0));
    });
  }
}

function calcCarPremium() {
  const year = parseInt(document.getElementById('car-year').value) || null;
  const price = parseFloat(document.getElementById('car-price').value) || null;
  const merk = document.getElementById('car-merk').value.trim();
  const type = document.getElementById('car-type').value.trim();
  const plat = document.getElementById('car-plat').value.trim();
  const eng = document.getElementById('car-engine').value.trim();
  const ch = document.getElementById('car-chassis').value.trim();
  const owner = document.getElementById('car-owner').value.trim();
  const msgEl = document.getElementById('car-msg');
  msgEl.innerHTML = '';
  if (!merk||!type||!year||!price||!plat||!eng||!ch||!owner) {
    msgEl.innerHTML = `<div class="error">Semua field harus diisi.</div>`; return false;
  }
  const current = new Date().getFullYear();
  const age = current - year;
  if (age < 0) { msgEl.innerHTML = `<div class="error">Tahun pembuatan tidak valid.</div>`; return false; }
  let rate=0;
  if (age >=0 && age <=3) rate = 0.025;
  else if (age>3 && age <=5) rate = (price < 200000000 ? 0.04 : 0.03);
  else if (age>5) rate = 0.05;
  const premi = Math.round(price * rate);
  document.getElementById('car-premium').innerText = `Umur mobil: ${age} tahun. Premi per tahun: ${currency(premi)} (${(rate*100).toFixed(2)}%)`;
  document.getElementById('form-car').dataset.premium = premi;
  return true;
}

function calcHealthPremium() {
  const name = document.getElementById('h-name').value.trim();
  const dob = document.getElementById('h-dob').value;
  const job = document.getElementById('h-job').value.trim();
  const smoke = parseInt(document.getElementById('h-smoke').value);
  const hip = parseInt(document.getElementById('h-hip').value);
  const diab = parseInt(document.getElementById('h-diab').value);
  const msgEl = document.getElementById('health-msg'); msgEl.innerHTML='';
  if (!name||!dob||!job) { msgEl.innerHTML = `<div class="error">Semua field harus diisi.</div>`; return false; }
  const age = calcAge(dob);
  let m=0.1;
  if (age <=20) m=0.1;
  else if (age <=35) m=0.2;
  else if (age <=50) m=0.25;
  else m=0.4;
  const P = 2000000;
  const add = (smoke*0.5*P) + (hip*0.4*P) + (diab*0.5*P);
  const premi = Math.round(P + (m*P) + add);
  document.getElementById('health-premium').innerText = `Umur: ${age} tahun. Premi per tahun: ${currency(premi)}`;
  document.getElementById('form-health').dataset.premium = premi;
  return true;
}

function calcLifePremium() {
  const name = document.getElementById('l-name').value.trim();
  const dob = document.getElementById('l-dob').value;
  const sum = parseFloat(document.getElementById('l-sum').value);
  const msgEl = document.getElementById('life-msg'); msgEl.innerHTML = '';
  if (!name||!dob||!sum) { msgEl.innerHTML = `<div class="error">Semua field harus diisi.</div>`; return false; }
  const age = calcAge(dob);
  let m = 0.002; // 0.2% => 0.002
  if (age <= 30) m = 0.002;
  else if (age <= 50) m = 0.004;
  else m = 0.01;
  const premiPerYear = sum * m;
  const premiPerMonth = Math.round(premiPerYear / 12);
  document.getElementById('life-premium').innerText = `Umur: ${age} tahun. Premi: ${currency(premiPerMonth)} per bulan.`;
  document.getElementById('form-life').dataset.premium = premiPerMonth;
  return true;
}

function calcAge(dob){
  const b = new Date(dob);
  if (isNaN(b)) return 0;
  const diff = Date.now() - b.getTime();
  const ageDt = new Date(diff);
  return Math.abs(ageDt.getUTCFullYear() - 1970);
}

function openCheckout(productName, productTitle, amount) {
  if (!amount || amount <= 0) return alert('Harap hitung premi terlebih dahulu.');
  window.currentOrder = { id: 'ORD' + Date.now(), productName, productTitle, amount, date: new Date().toISOString(), paid:false };
  renderCheckout();
}

function renderCheckout() {
  if (!window.currentOrder) return alert('Tidak ada order aktif');
  const o = window.currentOrder;
  content.innerHTML = `
    <div class="card" style="max-width:720px;margin:20px auto">
      <h3>Checkout</h3>
      <div class="small">Produk: <strong>${o.productTitle}</strong></div>
      <div class="small">Jenis: ${o.productName}</div>
      <div class="small">Total: <strong>${currency(o.amount)}</strong></div>
      
      <label for="pay-method">Metode Pembayaran</label>
      <select id="pay-method">
        <option value="">-- Pilih Metode --</option>
        <option value="transfer">Transfer Bank</option>
        <option value="credit">Kartu Kredit</option>
      </select>
      
      <div id="extra-fields" style="margin-top:12px"></div>
      
      <div style="margin-top:12px; display:flex; gap:10px;">
        <button id="btn-pay" class="btn">Bayar</button>
        <button id="btn-pending" class="btn secondary">Pending</button>
        <button id="btn-cancel" class="btn danger">Cancel</button>
      </div>
    </div>
  `;

  const methodEl = document.getElementById('pay-method');
  const extraFields = document.getElementById('extra-fields');

  methodEl.addEventListener('change', () => {
    if (methodEl.value === 'transfer') {
      extraFields.innerHTML = `
        <label>Pilih Bank</label>
        <select id="pay-bank">
          <option value="BCA">BCA</option>
          <option value="Mandiri">Mandiri</option>
          <option value="BRI">BRI</option>
          <option value="BNI">BNI</option>
        </select>
      `;
    } else if (methodEl.value === 'credit') {
      extraFields.innerHTML = `
        <label>Nomor Kartu Kredit</label>
        <input type="text" id="cc-number" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="19"/>
        <label>Nama Pemegang Kartu</label>
        <input type="text" id="cc-name"/>
        <label>Expiry Date</label>
        <input type="month" id="cc-expiry"/>
        <label>CVV</label>
        <input type="password" id="cc-cvv" maxlength="4"/>
      `;
    } else {
      extraFields.innerHTML = '';
    }
  });

  // Fungsi helper untuk simpan order
  function saveOrder(status) {
    const method = methodEl.value;
    if (!method) { alert('Pilih metode pembayaran terlebih dahulu.'); return false; }

    let bank = null;
    if (method === 'transfer') {
      bank = document.getElementById('pay-bank')?.value || null;
    } else if (method === 'credit' && status !== 'Canceled') {
      const ccNumber = document.getElementById('cc-number')?.value.trim();
      const ccName = document.getElementById('cc-name')?.value.trim();
      const ccExpiry = document.getElementById('cc-expiry')?.value.trim();
      const ccCvv = document.getElementById('cc-cvv')?.value.trim();
      if (!ccNumber || !ccName || !ccExpiry || !ccCvv) {
        alert('Harap isi semua detail kartu kredit.');
        return false;
      }
    }

    window.currentOrder.method = method;
    window.currentOrder.bank = bank;
    window.currentOrder.date = new Date().toISOString();
    window.currentOrder.status = status;
    orders.push(window.currentOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    window.currentOrder = null;
    renderHistory();
    return true;
  }

  document.getElementById('btn-pay').addEventListener('click', () => saveOrder('Lunas'));
  document.getElementById('btn-pending').addEventListener('click', () => saveOrder('Pending'));
  document.getElementById('btn-cancel').addEventListener('click', () => saveOrder('Canceled'));
}


function renderHistory() {
  if (!currentUser) { alert('Silakan login untuk melihat histori.'); renderLogin(); return; }
  const userOrders = orders.filter(o => true);

  content.innerHTML = `
    <div class="card" style="max-width:960px;margin:20px auto">
      <h3>Histori Pembelian</h3>
      <div style="text-align:right;margin-bottom:10px;">
        ${userOrders.length > 0 ? `<button id="clear-all" class="btn danger">Hapus Semua</button>` : ""}
      </div>
      <div class="table-responsive">
        <table class="history-table">
          <thead>
            <tr>
              <th>Produk</th>
              <th>Jenis</th>
              <th>Tanggal</th>
              <th>Metode</th>
              <th>Bank</th>
              <th>Total</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody id="history-list"></tbody>
        </table>
      </div>
    </div>
  `;

  const listEl = document.getElementById('history-list');
  if (userOrders.length === 0) {
    listEl.innerHTML = `<tr><td colspan="8" class="small">Belum ada histori pembelian.</td></tr>`;
    return;
  }

  listEl.innerHTML = userOrders.map((o, i) => {
    let color = 'orange';
    if (o.status === 'Lunas') color = 'green';
    else if (o.status === 'Canceled') color = 'red';

    let action = `
      <button class="btn danger small" data-del="${i}">Hapus</button>
    `;

    if (o.status === 'Pending') {
      action = `
        <button class="btn secondary small" data-repay="${i}">Bayar</button>
        <button class="btn danger small" data-del="${i}">Hapus</button>
      `;
    }

    return `
      <tr>
        <td>${o.productTitle}</td>
        <td>${o.productName}</td>
        <td>${new Date(o.date).toLocaleString()}</td>
        <td>${o.method ? o.method : '-'}</td>
        <td>${o.bank ? o.bank : '-'}</td>
        <td>${currency(o.amount)}</td>
        <td style="color:${color};font-weight:600">${o.status}</td>
        <td>${action}</td>
      </tr>
    `;
  }).join('');

  // aksi bayar ulang
  document.querySelectorAll('[data-repay]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.dataset.repay;
      window.currentOrder = userOrders[idx];
      renderCheckout();
    });
  });

  // aksi hapus per item
  document.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.dataset.del;
      if (confirm('Yakin hapus histori ini?')) {
        orders.splice(idx, 1);
        localStorage.setItem('orders', JSON.stringify(orders));
        renderHistory();
      }
    });
  });

  // aksi hapus semua
  const clearAllBtn = document.getElementById('clear-all');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      if (confirm('Yakin hapus semua histori?')) {
        orders = [];
        localStorage.setItem('orders', JSON.stringify(orders));
        renderHistory();
      }
    });
  }
}



function currency(x){ if (x===null||x===undefined) return '-'; return 'Rp' + x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function logout(){ currentUser = null; localStorage.removeItem('currentUser'); updateNav(); renderLogin(); }

updateNav();
renderSignup();
