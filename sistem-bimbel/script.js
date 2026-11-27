// ==================== STATE & PENYIMPANAN DATA ====================
let appData = JSON.parse(localStorage.getItem('bimbel_app_data_v2')) || {
  bimbelName: 'Bimbel Khasanah',
  user: null,
  murid: [
    { id: 1, nama: 'Alya Putri', kelas: 'Kelas 6 SD - Matematika & IPA', spp: 250000, payments: {} },
    { id: 2, nama: 'Raka Pratama', kelas: 'Kelas 9 SMP - B. Inggris', spp: 300000, payments: {} },
    { id: 3, nama: 'Nadia Safira', kelas: 'Calistung & Membaca', spp: 200000, payments: {} }
  ],
  guru: [
    { id: 1, nama: 'Kak Dimas, S.Pd', mapel: 'Matematika & IPA', skema: 'pertemuan', tarif: 50000, sessions: {}, paid: {} },
    { id: 2, nama: 'Miss Sarah', mapel: 'Bahasa Inggris', skema: 'bulanan', tarif: 800000, sessions: {}, paid: {} }
  ],
  absensi: [],
  jadwal: [
    { id: 1, hari: 'Senin', jam: '15:30 - 17:00', mapel: 'Matematika SD', guru: 'Kak Dimas' },
    { id: 2, hari: 'Rabu', jam: '16:00 - 17:30', mapel: 'Bahasa Inggris SMP', guru: 'Miss Sarah' },
    { id: 3, hari: 'Jumat', jam: '15:30 - 17:00', mapel: 'Calistung', guru: 'Kak Dimas' }
  ]
};

const namaBulan = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
};

const daftarHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// ==================== INISIALISASI AWAL ====================
window.onload = () => {
  const now = new Date();
  const monthStr = String(now.getMonth() + 1).padStart(2, '0');
  const todayISO = now.toISOString().split('T')[0];

  document.getElementById('filter-bulan').value = monthStr;
  document.getElementById('filter-tahun').value = String(now.getFullYear());
  if (document.getElementById('absensi-tanggal')) {
    document.getElementById('absensi-tanggal').value = todayISO;
  }
  document.getElementById('input-setup-bimbel').value = appData.bimbelName;
  document.getElementById('login-bimbel-name').innerText = appData.bimbelName;

  const period = getCurrentPeriod();
  if (appData.murid.length > 0 && Object.keys(appData.murid[0].payments).length === 0) {
    appData.murid[0].payments[period] = true;
    if (appData.murid[1]) appData.murid[1].payments[period] = true;
    saveData();
  }

  if (appData.user) {
    showMainApp();
  }
};

function saveData() {
  localStorage.setItem('bimbel_app_data_v2', JSON.stringify(appData));
}

function formatRupiah(angka) {
  return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
}

function getCurrentPeriod() {
  const b = document.getElementById('filter-bulan').value;
  const t = document.getElementById('filter-tahun').value;
  return `${t}-${b}`;
}

// ==================== LOGIN & LOGOUT ====================
function loginWithGoogle() {
  const bimbelInput = document.getElementById('input-setup-bimbel').value.trim();
  const emailInput = document.getElementById('input-google-email').value.trim();
  const nameInput = document.getElementById('input-google-name').value.trim();

  if (!emailInput || !emailInput.includes('@')) {
    alert('Silakan masukkan alamat email Google Anda terlebih dahulu.');
    return;
  }

  if (bimbelInput) appData.bimbelName = bimbelInput;
  appData.user = {
    name: nameInput || emailInput.split('@')[0],
    email: emailInput
  };
  saveData();
  showMainApp();
}

function loginDemo() {
  const bimbelInput = document.getElementById('input-setup-bimbel').value.trim();
  if (bimbelInput) appData.bimbelName = bimbelInput;
  appData.user = {
    name: 'Admin Pengelola',
    email: 'pengelola.bimbel@gmail.com'
  };
  saveData();
  showMainApp();
}

function logout() {
  appData.user = null;
  saveData();
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
}

function showMainApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');

  updateBimbelTitleUI();
  document.getElementById('user-display-name').innerText = appData.user.name;
  document.getElementById('user-display-email').innerText = appData.user.email;
  document.getElementById('user-avatar').innerText = appData.user.name.charAt(0).toUpperCase();

  renderAll();
}

function updateBimbelTitleUI() {
  document.getElementById('sidebar-bimbel-name').innerText = appData.bimbelName;
  document.getElementById('mobile-bimbel-name').innerText = appData.bimbelName;
  document.getElementById('login-bimbel-name').innerText = appData.bimbelName;
}

// ==================== UBAH NAMA BIMBEL ====================
function openEditBimbelModal() {
  document.getElementById('edit-bimbel-input').value = appData.bimbelName;
  openModal('modal-bimbel');
}

function saveBimbelName() {
  const val = document.getElementById('edit-bimbel-input').value.trim();
  if (val) {
    appData.bimbelName = val;
    updateBimbelTitleUI();
    saveData();
  }
  closeModal('modal-bimbel');
}

// ==================== NAVIGASI TAB ====================
function switchTab(tabName) {
  const tabs = ['dashboard', 'murid', 'absensi', 'guru', 'jadwal'];
  
  tabs.forEach(t => {
    const section = document.getElementById(`tab-${t}`);
    if (section) section.classList.add('hidden');
    
    const dBtn = document.getElementById(`nav-${t}`);
    if (dBtn) {
      dBtn.classList.remove('bg-indigo-600', 'text-white');
      dBtn.classList.add('text-slate-300');
    }

    const mBtn = document.getElementById(`mnav-${t}`);
    if (mBtn) {
      mBtn.classList.remove('text-indigo-600', 'font-bold');
      mBtn.classList.add('text-slate-400', 'font-semibold');
    }
  });

  const activeSection = document.getElementById(`tab-${tabName}`);
  if (activeSection) activeSection.classList.remove('hidden');

  const activeDBtn = document.getElementById(`nav-${tabName}`);
  if (activeDBtn) {
    activeDBtn.classList.add('bg-indigo-600', 'text-white');
    activeDBtn.classList.remove('text-slate-300');
  }

  const activeMBtn = document.getElementById(`mnav-${tabName}`);
  if (activeMBtn) {
    activeMBtn.classList.add('text-indigo-600', 'font-bold');
    activeMBtn.classList.remove('text-slate-400', 'font-semibold');
  }
}

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function renderAll() {
  const period = getCurrentPeriod();
  renderMurid(period);
  if (typeof renderAbsensi === 'function') renderAbsensi();
  renderGuru(period);
  renderJadwal();
  renderDashboard(period);
}

function getGuruTotalSesi(guru, period) {
  const absensiCount = appData.absensi.filter(
    a => a.guruId === guru.id && a.period === period && a.status === 'Hadir'
  ).length;
  const manualOffset = guru.sessions[period] || 0;
  return Math.max(0, absensiCount + manualOffset);
}

// ==================== DASHBOARD OMSET ====================
function renderDashboard(period) {
  let omsetKotor = 0;
  let tunggakan = 0;
  let lunasCount = 0;

  appData.murid.forEach(m => {
    if (m.payments[period]) {
      omsetKotor += Number(m.spp);
      lunasCount++;
    } else {
      tunggakan += Number(m.spp);
    }
  });

  let totalGaji = 0;
  appData.guru.forEach(g => {
    const sesi = getGuruTotalSesi(g, period);
    const gajiBulanIni = g.skema === 'pertemuan' ? (g.tarif * sesi) : Number(g.tarif);
    if (g.paid[period]) {
      totalGaji += gajiBulanIni;
    }
  });

  const omsetBersih = omsetKotor - totalGaji;

  document.getElementById('stat-omset-kotor').innerText = formatRupiah(omsetKotor);
  document.getElementById('stat-murid-lunas').innerText = `${lunasCount} dari ${appData.murid.length} murid lunas`;
  document.getElementById('stat-total-gaji').innerText = formatRupiah(totalGaji);
  document.getElementById('stat-guru-dibayar').innerText = `${appData.guru.length} guru aktif`;
  document.getElementById('stat-omset-bersih').innerText = formatRupiah(omsetBersih);
  document.getElementById('stat-tunggakan').innerText = formatRupiah(tunggakan);
  document.getElementById('stat-murid-belum').innerText = `${appData.murid.length - lunasCount} murid belum bayar`;

  const totalPotensi = omsetKotor + tunggakan;
  const sppPct = totalPotensi > 0 ? Math.round((omsetKotor / totalPotensi) * 100) : 0;
  const gajiPct = omsetKotor > 0 ? Math.min(100, Math.round((totalGaji / omsetKotor) * 100)) : 0;

  document.getElementById('bar-spp').style.width = `${sppPct}%`;
  document.getElementById('bar-spp-pct').innerText = `${sppPct}%`;
  document.getElementById('bar-gaji').style.width = `${gajiPct}%`;
  document.getElementById('bar-gaji-pct').innerText = `${gajiPct}%`;

  const todayName = daftarHari[new Date().getDay()];
  document.getElementById('today-day-name').innerText = todayName;
  const todaySchedules = appData.jadwal.filter(j => j.hari === todayName);
  const container = document.getElementById('dashboard-today-schedule');

  if (todaySchedules.length === 0) {
    container.innerHTML = `<p class="text-xs sm:text-sm text-slate-400 italic">Tidak ada jadwal mengajar pada hari ${todayName}.</p>`;
  } else {
    container.innerHTML = todaySchedules.map(j => `
      <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <p class="font-bold text-xs sm:text-sm text-slate-800">${j.mapel}</p>
          <p class="text-[11px] sm:text-xs text-slate-500">Pengajar: ${j.guru}</p>
        </div>
        <span class="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] sm:text-xs shrink-0">${j.jam}</span>
      </div>
    `).join('');
  }
}

// ==================== CRUD MURID & EDIT SPP ====================
function renderMurid(period) {
  const tbody = document.getElementById('table-murid-body');
  tbody.innerHTML = appData.murid.map(m => {
    const isLunas = !!m.payments[period];
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-3 font-bold text-slate-800">${m.nama}</td>
        <td class="py-3 px-3 text-slate-600">${m.kelas}</td>
        <td class="py-3 px-3 font-semibold">${formatRupiah(m.spp)}</td>
        <td class="py-3 px-3">
          <button onclick="toggleMuridPayment(${m.id})" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${isLunas ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">
            ${isLunas ? '<i class="fa-solid fa-check mr-1"></i> Lunas' : '<i class="fa-solid fa-clock mr-1"></i> Belum'}
          </button>
        </td>
        <td class="py-3 px-3 text-right space-x-2">
          ${isLunas ? `<button onclick="showNota(${m.id})" class="text-xs font-bold text-indigo-600 hover:underline">Nota</button>` : ''}
          <button onclick="editMurid(${m.id})" class="text-xs text-blue-600 hover:underline"><i class="fa-solid fa-pen"></i></button>
          <button onclick="deleteMurid(${m.id})" class="text-xs text-rose-500 hover:text-rose-700"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');
}

function saveMurid(e) {
  e.preventDefault();
  const editId = document.getElementById('murid-nama').dataset.editId;
  const nama = document.getElementById('murid-nama').value;
  const kelas = document.getElementById('murid-kelas').value;
  const spp = Number(document.getElementById('murid-spp').value);

  if (editId) {
    // Mode Edit
    const m = appData.murid.find(x => x.id == editId);
    if (m) {
      m.nama = nama;
      m.kelas = kelas;
      m.spp = spp;
    }
    document.getElementById('murid-nama').removeAttribute('data-edit-id');
  } else {
    // Mode Tambah Baru
    appData.murid.push({
      id: Date.now(),
      nama,
      kelas,
      spp,
      payments: {}
    });
  }

  e.target.reset();
  closeModal('modal-murid');
  saveData();
  renderAll();
}

function editMurid(id) {
  const m = appData.murid.find(x => x.id === id);
  if (!m) return;
  document.getElementById('murid-nama').value = m.nama;
  document.getElementById('murid-nama').dataset.editId = m.id;
  document.getElementById('murid-kelas').value = m.kelas;
  document.getElementById('murid-spp').value = m.spp;
  openModal('modal-murid');
}

function toggleMuridPayment(id) {
  const period = getCurrentPeriod();
  const murid = appData.murid.find(m => m.id === id);
  if (murid) {
    murid.payments[period] = !murid.payments[period];
    saveData();
    renderAll();
  }
}

function deleteMurid(id) {
  if (confirm('Hapus data murid ini?')) {
    appData.murid = appData.murid.filter(m => m.id !== id);
    saveData();
    renderAll();
  }
}

function showNota(id) {
  const period = getCurrentPeriod();
  const [tahun, bulan] = period.split('-');
  const m = appData.murid.find(x => x.id === id);
  if (!m) return;

  document.getElementById('nota-bimbel-name').innerText = appData.bimbelName;
  document.getElementById('nota-nama').innerText = m.nama;
  document.getElementById('nota-kelas').innerText = m.kelas;
  document.getElementById('nota-periode').innerText = `${namaBulan[bulan]} ${tahun}`;
  document.getElementById('nota-nominal').innerText = formatRupiah(m.spp);
  openModal('modal-nota');
}

// ==================== ABSENSI GURU ====================
function renderAbsensi() {
  const selectedDate = document.getElementById('absensi-tanggal').value;
  const period = getCurrentPeriod();
  const cardsContainer = document.getElementById('absensi-cards');
  if (!cardsContainer) return;

  cardsContainer.innerHTML = appData.guru.map(g => {
    const logHariIni = appData.absensi.find(a => a.guruId === g.id && a.tanggal === selectedDate);
    const totalSesiBulanIni = getGuruTotalSesi(g, period);

    return `
      <div class="p-4 rounded-2xl border ${logHariIni ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50'} flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-start justify-between">
            <div>
              <h4 class="font-bold text-sm text-slate-900">${g.nama}</h4>
              <p class="text-xs text-slate-500">${g.mapel}</p>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-[11px] font-bold">
              ${totalSesiBulanIni} Sesi
            </span>
          </div>
        </div>
        ${logHariIni ? `
          <div class="flex items-center justify-between pt-2 border-t border-emerald-200/60">
            <span class="text-xs font-bold text-emerald-700">Tercatat: ${logHariIni.status}</span>
            <button onclick="hapusAbsensi(${logHariIni.id})" class="text-xs text-rose-500 hover:underline font-semibold">Batalkan</button>
          </div>
        ` : `
          <div class="flex gap-2 pt-1">
            <button onclick="catatAbsensi(${g.id}, 'Hadir')" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">Hadir</button>
            <button onclick="catatAbsensi(${g.id}, 'Izin')" class="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-bold transition">Izin</button>
          </div>
        `}
      </div>
    `;
  }).join('');

  const logs = appData.absensi.filter(a => a.period === period).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const logBody = document.getElementById('table-absensi-log');
  if (logBody) {
    if (logs.length === 0) {
      logBody.innerHTML = `<tr><td colspan="5" class="py-4 text-center text-xs text-slate-400 italic">Belum ada catatan absensi.</td></tr>`;
    } else {
      logBody.innerHTML = logs.map(item => `
        <tr class="hover:bg-slate-50">
          <td class="py-2.5 px-3 font-semibold text-slate-700">${item.tanggal}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${item.guruNama}</td>
          <td class="py-2.5 px-3 text-slate-500">${item.mapel}</td>
          <td class="py-2.5 px-3"><span class="px-2.5 py-1 rounded-lg text-xs font-bold ${item.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${item.status}</span></td>
          <td class="py-2.5 px-3 text-right"><button onclick="hapusAbsensi(${item.id})" class="text-xs text-rose-500 hover:underline"><i class="fa-solid fa-trash"></i></button></td>
        </tr>
      `).join('');
    }
  }
}

function catatAbsensi(guruId, status) {
  const tanggal = document.getElementById('absensi-tanggal').value;
  if (!tanggal) { alert('Pilih tanggal dulu.'); return; }
  const guru = appData.guru.find(g => g.id === guruId);
  if (!guru) return;
  appData.absensi.push({ id: Date.now(), tanggal, period: tanggal.slice(0, 7), guruId: guru.id, guruNama: guru.nama, mapel: guru.mapel, status });
  saveData();
  renderAll();
}

function hapusAbsensi(id) {
  appData.absensi = appData.absensi.filter(a => a.id !== id);
  saveData();
  renderAll();
}

// ==================== CRUD GURU & EDIT GAJI ====================
function renderGuru(period) {
  const tbody = document.getElementById('table-guru-body');
  tbody.innerHTML = appData.guru.map(g => {
    const totalSesi = getGuruTotalSesi(g, period);
    const totalGaji = g.skema === 'pertemuan' ? (g.tarif * totalSesi) : Number(g.tarif);
    const isPaid = !!g.paid[period];

    return `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-3 font-bold text-slate-800">${g.nama}</td>
        <td class="py-3 px-3 text-slate-600">${g.mapel}</td>
        <td class="py-3 px-3 text-xs">
          <span class="font-semibold">${formatRupiah(g.tarif)}</span>
          <span class="text-slate-400 block">${g.skema === 'pertemuan' ? 'per sesi' : 'bulanan'}</span>
        </td>
        <td class="py-3 px-3">
          ${g.skema === 'pertemuan' ? `
            <div class="flex items-center gap-2">
              <button onclick="updateSesiManual(${g.id}, -1)" class="w-7 h-7 rounded-lg bg-slate-200 font-bold">-</button>
              <span class="font-bold w-6 text-center">${totalSesi}</span>
              <button onclick="updateSesiManual(${g.id}, 1)" class="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold">+</button>
            </div>
          ` : `<span class="text-xs text-slate-500 font-semibold">${totalSesi}x hadir</span>`}
        </td>
        <td class="py-3 px-3 font-extrabold text-slate-800">${formatRupiah(totalGaji)}</td>
        <td class="py-3 px-3">
          <button onclick="toggleGuruPaid(${g.id})" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
            ${isPaid ? 'Sudah Dibayar' : 'Belum Dibayar'}
          </button>
        </td>
        <td class="py-3 px-3 text-right space-x-2">
          <button onclick="editGuru(${g.id})" class="text-xs text-blue-600 hover:underline"><i class="fa-solid fa-pen"></i></button>
          <button onclick="deleteGuru(${g.id})" class="text-xs text-rose-500 hover:text-rose-700"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');
}

function saveGuru(e) {
  e.preventDefault();
  const editId = document.getElementById('guru-nama').dataset.editId;
  const nama = document.getElementById('guru-nama').value;
  const mapel = document.getElementById('guru-mapel').value;
  const skema = document.getElementById('guru-skema').value;
  const tarif = Number(document.getElementById('guru-tarif').value);

  if (editId) {
    const g = appData.guru.find(x => x.id == editId);
    if (g) {
      g.nama = nama;
      g.mapel = mapel;
      g.skema = skema;
      g.tarif = tarif;
    }
    document.getElementById('guru-nama').removeAttribute('data-edit-id');
  } else {
    appData.guru.push({
      id: Date.now(),
      nama,
      mapel,
      skema,
      tarif,
      sessions: {},
      paid: {}
    });
  }

  e.target.reset();
  closeModal('modal-guru');
  saveData();
  renderAll();
}

function editGuru(id) {
  const g = appData.guru.find(x => x.id === id);
  if (!g) return;
  document.getElementById('guru-nama').value = g.nama;
  document.getElementById('guru-nama').dataset.editId = g.id;
  document.getElementById('guru-mapel').value = g.mapel;
  document.getElementById('guru-skema').value = g.skema;
  document.getElementById('guru-tarif').value = g.tarif;
  openModal('modal-guru');
}

function updateSesiManual(id, delta) {
  const period = getCurrentPeriod();
  const guru = appData.guru.find(g => g.id === id);
  if (guru) {
    const currentTotal = getGuruTotalSesi(guru, period);
    if (currentTotal + delta < 0) return;
    guru.sessions[period] = (guru.sessions[period] || 0) + delta;
    saveData();
    renderAll();
  }
}

function toggleGuruPaid(id) {
  const period = getCurrentPeriod();
  const guru = appData.guru.find(g => g.id === id);
  if (guru) {
    guru.paid[period] = !guru.paid[period];
    saveData();
    renderAll();
  }
}

function deleteGuru(id) {
  if (confirm('Hapus data guru ini?')) {
    appData.guru = appData.guru.filter(g => g.id !== id);
    saveData();
    renderAll();
  }
}

// ==================== CRUD JADWAL ====================
function renderJadwal() {
  const urutanHari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const todayName = daftarHari[new Date().getDay()];
  const grid = document.getElementById('jadwal-grid');
  if (!grid) return;

  grid.innerHTML = urutanHari.map(hari => {
    const items = appData.jadwal.filter(j => j.hari === hari);
    const isToday = hari === todayName;
    return `
      <div class="rounded-2xl border ${isToday ? 'border-indigo-400 bg-indigo-50/30' : 'border-slate-200 bg-slate-50/50'} p-4">
        <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
          <h3 class="font-extrabold text-sm ${isToday ? 'text-indigo-700' : 'text-slate-700'}">${hari}</h3>
          ${isToday ? '<span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-600 text-white">Hari Ini</span>' : ''}
        </div>
        <div class="space-y-2.5">
          ${items.length === 0 ? '<p class="text-xs text-slate-400 italic">Kosong</p>' : items.map(j => `
            <div class="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex justify-between items-start">
              <div>
                <span class="text-[11px] font-bold text-indigo-600 block">${j.jam}</span>
                <p class="font-bold text-sm text-slate-800">${j.mapel}</p>
                <p class="text-xs text-slate-500"><i class="fa-solid fa-user-tie mr-1"></i>${j.guru}</p>
              </div>
              <button onclick="deleteJadwal(${j.id})" class="text-xs text-slate-400 hover:text-rose-500"><i class="fa-solid fa-xmark"></i></button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function saveJadwal(e) {
  e.preventDefault();
  appData.jadwal.push({
    id: Date.now(),
    hari: document.getElementById('jadwal-hari').value,
    jam: document.getElementById('jadwal-jam').value,
    mapel: document.getElementById('jadwal-mapel').value,
    guru: document.getElementById('jadwal-guru').value
  });
  e.target.reset();
  closeModal('modal-jadwal');
  saveData();
  renderAll();
}

function deleteJadwal(id) {
  appData.jadwal = appData.jadwal.filter(j => j.id !== id);
  saveData();
  renderAll();
}