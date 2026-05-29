// ===== CONFIG API ENDPOINTS =====
const API = {
  patient:  'http://192.168.56.114:30081',
  doctor:   'http://192.168.56.115:30082',
  medicine: 'http://192.168.56.116:30083',
  visit:    'http://192.168.56.117:30084',
};

// ===== AUTH GUARD =====
function authGuard() {
  if (sessionStorage.getItem('klinik_auth') !== 'true') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// ===== RENDER SIDEBAR =====
function renderNav(activePage) {
  const pages = [
    { id:'dashboard', label:'Dashboard', icon:'grid', href:'dashboard.html' },
    { id:'patient',   label:'Pasien',    icon:'users', href:'patient.html' },
    { id:'doctor',    label:'Dokter',    icon:'user-check', href:'doctor.html' },
    { id:'medicine',  label:'Obat',      icon:'package', href:'medicine.html' },
    { id:'visit',     label:'Kunjungan', icon:'clipboard', href:'visit.html' },
  ];

  const icons = {
    grid: `<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>`,
    users: `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
    'user-check': `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>`,
    package: `<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>`,
    clipboard: `<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>`,
  };

  const navHTML = pages.map(p => {
    const isActive = p.id === activePage;
    return `
    <a href="${p.href}" class="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all
      ${isActive ? 'bg-[#E0004D] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-black'}">
      <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
        ${icons[p.icon]}
      </svg>
      ${p.label}
    </a>`;
  }).join('');

  return `
  <aside class="fixed top-0 left-0 h-full w-60 bg-white border-r border-[#E5E7EB] flex flex-col z-30"
         style="box-shadow: rgba(0,0,0,0.04) 0px 1px 3px 0px;">
    <div class="p-6 border-b border-[#E5E7EB]">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-[#E0004D] rounded-xl flex items-center justify-center flex-shrink-0">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 3v12M3 9h12" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <div class="font-bold text-black text-sm leading-tight">KlinikCare</div>
          <div class="text-xs text-gray-400">Admin Panel</div>
        </div>
      </div>
    </div>
    <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
      ${navHTML}
    </nav>
    <div class="p-4 border-t border-[#E5E7EB]">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-8 h-8 bg-[#E94D82] rounded-full flex items-center justify-center text-white text-xs font-bold">
          A
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-semibold text-black truncate">Administrator</div>
          <div class="text-xs text-gray-400">admin@klinik.id</div>
        </div>
      </div>
      <button onclick="doLogout()" class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 font-semibold transition-colors">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        Keluar
      </button>
    </div>
  </aside>`;
}

function doLogout() {
  sessionStorage.removeItem('klinik_auth');
  sessionStorage.removeItem('klinik_user');
  window.location.href = 'login.html';
}

// ===== TOAST NOTIFICATION =====
function showToast(msg, type = 'success') {
  const colors = { success: 'bg-green-500', error: 'bg-red-500', info: 'bg-blue-500' };
  const t = document.createElement('div');
  t.className = `fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-xl transition-all ${colors[type]}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ===== MODAL HELPERS =====
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// ===== LOADING STATE =====
function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? 'Memproses...' : btn.dataset.label || btn.textContent;
}
