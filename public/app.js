const PACKAGES = [
  { amount: 400, bonus: '', price: '₹399' },
  { amount: 800, bonus: '+50 Bonus', price: '₹799' },
  { amount: 1700, bonus: '+150 Bonus', price: '₹1,599' },
  { amount: 4500, bonus: '+500 Bonus', price: '₹3,999' },
  { amount: 10000, bonus: '+1,200 Bonus', price: '₹7,999' },
  { amount: 22500, bonus: '+3,000 Bonus', price: '₹15,999' }
];

let currentUser = null;
let adminSession = null;

// DOM Elements
const keyGate = document.getElementById('key-gate');
const accessKeyInput = document.getElementById('access-key-input');
const verifyKeyBtn = document.getElementById('verify-key-btn');
const keyError = document.getElementById('key-error');

const headerBalance = document.getElementById('header-balance');
const packagesGrid = document.getElementById('packages-grid');

const profileModal = document.getElementById('profile-modal');
const profileIconBtn = document.getElementById('profile-icon-btn');
const closeProfileBtn = document.getElementById('close-profile-btn');
const profileUsernameInput = document.getElementById('profile-username-input');
const saveUsernameBtn = document.getElementById('save-username-btn');
const editBalanceInput = document.getElementById('edit-balance-input');
const saveBalanceBtn = document.getElementById('save-balance-btn');
const addFriendInput = document.getElementById('add-friend-input');
const addFriendBtn = document.getElementById('add-friend-btn');
const friendsList = document.getElementById('friends-list');
const logoutBtn = document.getElementById('logout-btn');

const adminModal = document.getElementById('admin-modal');
const navAdminBtn = document.getElementById('nav-admin-btn');
const openAdminFromGate = document.getElementById('open-admin-from-gate');
const closeAdminBtn = document.getElementById('close-admin-btn');
const adminLoginView = document.getElementById('admin-login-view');
const adminDashboardView = document.getElementById('admin-dashboard-view');
const adminLoginBtn = document.getElementById('admin-login-btn');
const adminError = document.getElementById('admin-error');
const newKeyInput = document.getElementById('new-key-input');
const generateRandomKeyBtn = document.getElementById('generate-random-key-btn');
const createKeyBtn = document.getElementById('create-key-btn');
const adminKeysList = document.getElementById('admin-keys-list');

const toast = document.getElementById('toast');

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2600);
}

// Render Credit Packages
function renderPackages() {
  packagesGrid.innerHTML = '';
  PACKAGES.forEach((pkg) => {
    const card = document.createElement('div');
    card.className = 'package-card';
    card.innerHTML = `
      <div>
        <div class="pkg-icon">◈</div>
        <div class="pkg-amount">${pkg.amount.toLocaleString()} Credits</div>
        <div class="pkg-bonus">${pkg.bonus}</div>
      </div>
      <button class="pkg-price-btn">${pkg.price}</button>
    `;
    card.querySelector('button').addEventListener('click', () => {
      if (!currentUser) return;
      const updatedCoins = currentUser.coins + pkg.amount;
      syncUserUpdate({ coins: updatedCoins }, `Added ${pkg.amount.toLocaleString()} demo credits!`);
    });
    packagesGrid.appendChild(card);
  });
}

// Verify Access Key
async function verifyKey(key) {
  keyError.textContent = '';
  try {
    const res = await fetch('/api/verify-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key })
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('store_access_key', currentUser.key);
      keyGate.classList.add('hidden');
      updateUI();
    } else {
      keyError.textContent = data.message || 'Invalid key';
    }
  } catch (err) {
    keyError.textContent = 'Connection error.';
  }
}

verifyKeyBtn.addEventListener('click', () => {
  verifyKey(accessKeyInput.value);
});

accessKeyInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') verifyKey(accessKeyInput.value);
});

// Sync User Updates with Backend
async function syncUserUpdate(payload, successMsg) {
  if (!currentUser) return;
  try {
    const res = await fetch('/api/user/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: currentUser.key, ...payload })
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      updateUI();
      if (successMsg) showToast(successMsg);
    }
  } catch (err) {
    showToast('Failed to save changes.');
  }
}

function updateUI() {
  if (!currentUser) return;
  headerBalance.textContent = currentUser.coins.toLocaleString();
  profileUsernameInput.value = currentUser.username;
  editBalanceInput.value = currentUser.coins;

  friendsList.innerHTML = '';
  currentUser.friends.forEach((friend, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>👤 ${friend}</span>
      <button class="remove-item-btn">Remove</button>
    `;
    li.querySelector('button').addEventListener('click', () => {
      const updatedFriends = currentUser.friends.filter((_, i) => i !== index);
      syncUserUpdate({ friends: updatedFriends }, 'Friend removed.');
    });
    friendsList.appendChild(li);
  });
}

// Profile Modal Actions
profileIconBtn.addEventListener('click', () => {
  updateUI();
  profileModal.classList.remove('hidden');
});

closeProfileBtn.addEventListener('click', () => {
  profileModal.classList.add('hidden');
});

saveUsernameBtn.addEventListener('click', () => {
  const newName = profileUsernameInput.value.trim();
  if (newName) syncUserUpdate({ username: newName }, 'Display name updated!');
});

saveBalanceBtn.addEventListener('click', () => {
  const newCoins = parseInt(editBalanceInput.value, 10);
  if (!isNaN(newCoins) && newCoins >= 0) {
    syncUserUpdate({ coins: newCoins }, 'Virtual balance updated!');
  }
});

addFriendBtn.addEventListener('click', () => {
  const friendName = addFriendInput.value.trim();
  if (!friendName) return;
  if (currentUser.friends.includes(friendName)) {
    showToast('Friend already added.');
    return;
  }
  const updatedFriends = [...currentUser.friends, friendName];
  addFriendInput.value = '';
  syncUserUpdate({ friends: updatedFriends }, `${friendName} added to friends!`);
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('store_access_key');
  currentUser = null;
  profileModal.classList.add('hidden');
  accessKeyInput.value = '';
  keyGate.classList.remove('hidden');
});

// Admin Panel Actions
function openAdminModal() {
  adminError.textContent = '';
  adminModal.classList.remove('hidden');
}

navAdminBtn.addEventListener('click', (e) => {
  e.preventDefault();
  openAdminModal();
});

openAdminFromGate.addEventListener('click', openAdminModal);

closeAdminBtn.addEventListener('click', () => {
  adminModal.classList.add('hidden');
});

adminLoginBtn.addEventListener('click', async () => {
  adminError.textContent = '';
  const name = document.getElementById('admin-name').value.trim();
  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-pass').value;

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (data.success) {
      adminSession = { name, email, password };
      adminLoginView.classList.add('hidden');
      adminDashboardView.classList.remove('hidden');
      renderAdminKeys(data.keys);
    } else {
      adminError.textContent = data.message || 'Invalid credentials.';
    }
  } catch (err) {
    adminError.textContent = 'Server error.';
  }
});

function renderAdminKeys(keys) {
  adminKeysList.innerHTML = '';
  keys.forEach((k) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>🔑 <strong>${k}</strong></span>
      <button class="remove-item-btn">Revoke</button>
    `;
    li.querySelector('button').addEventListener('click', async () => {
      const res = await fetch('/api/admin/delete-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...adminSession, targetKey: k })
      });
      const data = await res.json();
      if (data.success) {
        renderAdminKeys(data.keys);
        showToast(`Key "${k}" revoked.`);
      }
    });
    adminKeysList.appendChild(li);
  });
}

generateRandomKeyBtn.addEventListener('click', () => {
  const randomStr = 'KEY-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  newKeyInput.value = randomStr;
});

createKeyBtn.addEventListener('click', async () => {
  const newKey = newKeyInput.value.trim();
  if (!newKey || !adminSession) return;

  const res = await fetch('/api/admin/create-key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...adminSession, newKey })
  });
  const data = await res.json();
  if (data.success) {
    newKeyInput.value = '';
    renderAdminKeys(data.keys);
    showToast(`Key "${newKey}" created!`);
  }
});

// Initialize
renderPackages();
const savedKey = localStorage.getItem('store_access_key');
if (savedKey) {
  verifyKey(savedKey);
}
