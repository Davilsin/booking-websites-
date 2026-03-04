// ===== STATE =====
let selectedBike = null;
let pricePerDay = 0;

// ===== ACTIVE NAV HIGHLIGHT =====
function setActiveNav(page) {
  document.querySelectorAll('.nav-links a[data-page], .mobile-nav-links a').forEach(link => {
    const href = link.getAttribute('href') || '';
    const dataPage = link.dataset.page;
    const match = dataPage ? dataPage === page : href.includes(page === 'home' ? 'index' : page);
    if (match) link.classList.add('active');
  });
}

// ===== NAVBAR SCROLL EFFECT =====
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== MOBILE NAV TOGGLE =====
function toggleMobileNav() {
  const nav  = document.getElementById('mobileNav');
  const btn  = document.getElementById('navHamburger');
  if (!nav) return;
  const isOpen = nav.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function closeMobileNav() {
  const nav = document.getElementById('mobileNav');
  const btn = document.getElementById('navHamburger');
  if (!nav) return;
  nav.classList.remove('open');
  if (btn) btn.classList.remove('open');
  document.body.style.overflow = '';
}

// Close mobile nav on outside click
document.addEventListener('click', (e) => {
  const nav = document.getElementById('mobileNav');
  const btn = document.getElementById('navHamburger');
  if (!nav || !nav.classList.contains('open')) return;
  if (!nav.contains(e.target) && (!btn || !btn.contains(e.target))) {
    closeMobileNav();
  }
});

// Close mobile nav on resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 640) closeMobileNav();
});

// ===== SET MIN DATE & READ URL PARAMS =====
window.addEventListener('DOMContentLoaded', () => {
  createAuthModals();
  const todayStr = new Date().toISOString().split('T')[0];
  const pickupEl = document.getElementById('pickupDate');
  const returnEl = document.getElementById('returnDate');
  if (pickupEl) pickupEl.min = todayStr;
  if (returnEl) returnEl.min = todayStr;

  const params = new URLSearchParams(window.location.search);
  if (params.has('bike') && params.has('price')) {
    const bikeName = decodeURIComponent(params.get('bike'));
    const bikePrice = parseFloat(params.get('price'));
    const select = document.getElementById('bikeSelect');
    if (select) {
      for (let opt of select.options) {
        if (opt.value === bikeName + '|' + bikePrice) {
          select.value = opt.value;
          selectedBike = bikeName;
          pricePerDay = bikePrice;
          break;
        }
      }
    }
  }
});

// ===== HOW IT WORKS TABS =====
function switchTab(type) {
  document.querySelectorAll('.hiw-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.hiw-content').forEach(c => c.classList.add('hidden'));
  if (type === 'rider') {
    document.querySelector('.hiw-tab:first-child').classList.add('active');
    document.getElementById('tab-rider').classList.remove('hidden');
  } else {
    document.querySelector('.hiw-tab:last-child').classList.add('active');
    document.getElementById('tab-passenger').classList.remove('hidden');
  }
}

// ===== NAVIGATE TO BOOKING WITH BIKE PRE-SELECTED =====
function goBook(name, price) {
  window.location.href = 'booking.html?bike=' + encodeURIComponent(name) + '&price=' + price;
}

// ===== FLEET PAGE FILTER =====
function filterBikes(category) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  document.querySelectorAll('.bike-card').forEach(card => {
    card.style.display = (category === 'all' || card.dataset.category === category) ? '' : 'none';
  });
}

// ===== SELECT BIKE (legacy / single-page fallback) =====
function selectBike(name, price) { goBook(name, price); }

// ===== UPDATE BIKE FROM FORM DROPDOWN =====
function updateBikeFromForm() {
  const val = document.getElementById('bikeSelect').value;
  if (!val) return;
  const parts = val.split('|');
  selectedBike = parts[0];
  pricePerDay = parseFloat(parts[1]);
  calculateTotal();
}

// ===== CALCULATE TOTAL =====
function calculateTotal() {
  const pickupVal = document.getElementById('pickupDate').value;
  const returnVal = document.getElementById('returnDate').value;
  if (!pickupVal || !returnVal || !selectedBike) return;
  const pickup = new Date(pickupVal);
  const ret = new Date(returnVal);
  if (ret <= pickup) {
    document.getElementById('returnDate').setCustomValidity('Return date must be after pick-up date.');
    document.getElementById('summaryBox').style.display = 'none';
    return;
  }
  document.getElementById('returnDate').setCustomValidity('');
  const days = Math.round((ret - pickup) / (1000 * 60 * 60 * 24));
  const total = days * pricePerDay;
  document.getElementById('sumBike').textContent = selectedBike;
  document.getElementById('sumDays').textContent = days + ' day' + (days > 1 ? 's' : '');
  document.getElementById('sumRate').textContent = '$' + pricePerDay + ' / day';
  document.getElementById('sumTotal').textContent = '$' + total.toFixed(2);
  const box = document.getElementById('summaryBox');
  box.style.display = 'block';
  box.style.animation = 'none';
  box.offsetHeight;
  box.style.animation = 'fadeIn 0.3s ease';
}

// ===== SUBMIT BOOKING =====
function submitBooking(e) {
  e.preventDefault();
  if (!selectedBike) { alert('Please select a motorbike before confirming.'); return; }
  const name = document.getElementById('fullName').value.trim();
  const pickup = document.getElementById('pickupDate').value;
  const ret = document.getElementById('returnDate').value;
  const location = document.getElementById('pickupLocation').value;
  const days = Math.round((new Date(ret) - new Date(pickup)) / (1000 * 60 * 60 * 24));
  const total = days * pricePerDay;
  const bookingRef = 'MB-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const fmtPickup = new Date(pickup).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const fmtReturn = new Date(ret).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('modalMessage').innerHTML =
    '<strong>Ref: ' + bookingRef + '</strong><br/><br/>Hi <strong>' + name + '</strong>, your <strong>' + selectedBike +
    '</strong> is booked from <strong>' + fmtPickup + '</strong> to <strong>' + fmtReturn + '</strong> (' +
    days + ' day' + (days > 1 ? 's' : '') + ') from <strong>' + location + '</strong>.<br/><br/>' +
    'Total charged: <strong style="color:#e8460a">$' + total.toFixed(2) + '</strong>';
  document.getElementById('modalOverlay').style.display = 'flex';
  document.getElementById('bookingForm').reset();
  selectedBike = null;
  pricePerDay = 0;
  document.getElementById('summaryBox').style.display = 'none';
}

// ===== SUBMIT CONTACT FORM =====
function submitContact(e) {
  e.preventDefault();
  document.getElementById('contactModalOverlay').style.display = 'flex';
  document.getElementById('contactForm').reset();
}

// ===== CLOSE MODAL =====
function closeModal() {
  const m = document.getElementById('modalOverlay');
  if (m) m.style.display = 'none';
  window.location.href = 'index.html';
}

function closeContactModal() {
  const m = document.getElementById('contactModalOverlay');
  if (m) m.style.display = 'none';
}

document.addEventListener('click', function(e) {
  const overlay = document.getElementById('modalOverlay');
  const contactOverlay = document.getElementById('contactModalOverlay');
  if (overlay && e.target === overlay) overlay.style.display = 'none';
  if (contactOverlay && e.target === contactOverlay) contactOverlay.style.display = 'none';
});

// ===== AUTH MODALS =====
function createAuthModals() {
  const html = `
  <!-- SIGN IN MODAL -->
  <div class="auth-overlay" id="signInOverlay" style="display:none;">
    <div class="auth-modal">
      <button class="auth-close" onclick="closeAuthModal('signInOverlay')">✕</button>
      <div class="auth-logo">🏍️ MotoBook</div>
      <h2 class="auth-title">Welcome back</h2>
      <p class="auth-sub">Sign in to manage your bookings and profile.</p>
      <form class="auth-form" onsubmit="handleSignIn(event)">
        <p id="siError" class="auth-error" style="display:none;"></p>
        <div class="auth-field">
          <label>Email address</label>
          <input type="email" id="siEmail" placeholder="you@example.com" required />
        </div>
        <div class="auth-field">
          <label>Password</label>
          <div class="auth-pwd-wrap">
            <input type="password" id="siPassword" placeholder="••••••••" required />
            <button type="button" class="auth-toggle-pwd" onclick="togglePwd('siPassword', this)">👁</button>
          </div>
        </div>
        <div class="auth-row">
          <label class="auth-check"><input type="checkbox" /> Remember me</label>
          <a href="#" class="auth-link">Forgot password?</a>
        </div>
        <button type="submit" class="btn-primary btn-full auth-submit">Sign In →</button>
      </form>
      <p class="auth-switch">Don't have an account? <a href="#" onclick="switchAuth('signInOverlay','getStartedOverlay');return false;">Create one free</a></p>
    </div>
  </div>

  <!-- GET STARTED MODAL -->
  <div class="auth-overlay" id="getStartedOverlay" style="display:none;">
    <div class="auth-modal">
      <button class="auth-close" onclick="closeAuthModal('getStartedOverlay')">✕</button>
      <div class="auth-logo">🏍️ MotoBook</div>
      <h2 class="auth-title">Create your account</h2>
      <p class="auth-sub">Join 50,000+ riders and passengers today.</p>
      <div class="auth-role-toggle">
        <button type="button" class="auth-role-btn active" id="roleRider" onclick="selectRole('rider')">🏍️ I'm a Rider</button>
        <button type="button" class="auth-role-btn" id="rolePassenger" onclick="selectRole('passenger')">🎒 I'm a Passenger</button>
      </div>
      <form class="auth-form" onsubmit="handleGetStarted(event)">
        <p id="gsError" class="auth-error" style="display:none;"></p>
        <div class="auth-form-row">
          <div class="auth-field">
            <label>First name</label>
            <input type="text" id="gsFirst" placeholder="Jane" required />
          </div>
          <div class="auth-field">
            <label>Last name</label>
            <input type="text" id="gsLast" placeholder="Doe" required />
          </div>
        </div>
        <div class="auth-field">
          <label>Email address</label>
          <input type="email" id="gsEmail" placeholder="you@example.com" required />
        </div>
        <div class="auth-field">
          <label>Password</label>
          <div class="auth-pwd-wrap">
            <input type="password" id="gsPassword" placeholder="At least 8 characters" required minlength="8" />
            <button type="button" class="auth-toggle-pwd" onclick="togglePwd('gsPassword', this)">👁</button>
          </div>
        </div>
        <div class="auth-field">
          <label>Confirm password</label>
          <div class="auth-pwd-wrap">
            <input type="password" id="gsConfirm" placeholder="Repeat password" required minlength="8" />
            <button type="button" class="auth-toggle-pwd" onclick="togglePwd('gsConfirm', this)">👁</button>
          </div>
        </div>
        <label class="auth-check auth-terms"><input type="checkbox" required /> I agree to the <a href="#" class="auth-link">Terms of Service</a> & <a href="#" class="auth-link">Privacy Policy</a></label>
        <button type="submit" class="btn-primary btn-full auth-submit">Create Account →</button>
      </form>
      <p class="auth-switch">Already have an account? <a href="#" onclick="switchAuth('getStartedOverlay','signInOverlay');return false;">Sign in</a></p>
    </div>
  </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
}

let selectedRole = 'rider';

function selectRole(role) {
  selectedRole = role;
  document.getElementById('roleRider').classList.toggle('active', role === 'rider');
  document.getElementById('rolePassenger').classList.toggle('active', role === 'passenger');
}

function openSignIn() {
  document.getElementById('signInOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function openGetStarted() {
  document.getElementById('getStartedOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeAuthModal(id) {
  document.getElementById(id).style.display = 'none';
  document.body.style.overflow = '';
}

function switchAuth(closeId, openId) {
  closeAuthModal(closeId);
  document.getElementById(openId).style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function togglePwd(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
  else { input.type = 'password'; btn.textContent = '👁'; }
}

// ===== AUTH STORAGE HELPERS =====
function mbGetUsers() {
  return JSON.parse(localStorage.getItem('mbUsers') || '[]');
}
function mbSaveUsers(users) {
  localStorage.setItem('mbUsers', JSON.stringify(users));
}
function mbSetCurrentUser(user) {
  localStorage.setItem('mbCurrentUser', JSON.stringify(user));
}
function mbGetCurrentUser() {
  return JSON.parse(localStorage.getItem('mbCurrentUser') || 'null');
}
function mbLogout() {
  localStorage.removeItem('mbCurrentUser');
  window.location.href = 'index.html';
}

function handleSignIn(e) {
  e.preventDefault();
  const email = document.getElementById('siEmail').value.trim().toLowerCase();
  const pwd = document.getElementById('siPassword').value;
  const users = mbGetUsers();
  const user = users.find(u => u.email === email && u.password === pwd);
  if (!user) {
    const errEl = document.getElementById('siError');
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Incorrect email or password.'; }
    return;
  }
  mbSetCurrentUser(user);
  closeAuthModal('signInOverlay');
  if (user.role === 'passenger') {
    window.location.href = 'passenger-dashboard.html';
  } else {
    window.location.href = 'rider-dashboard.html';
  }
}

function handleGetStarted(e) {
  e.preventDefault();
  const pwd = document.getElementById('gsPassword').value;
  const confirm = document.getElementById('gsConfirm').value;
  if (pwd !== confirm) {
    const errEl = document.getElementById('gsError');
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Passwords do not match.'; }
    return;
  }
  const first = document.getElementById('gsFirst').value.trim();
  const last = document.getElementById('gsLast').value.trim();
  const email = document.getElementById('gsEmail').value.trim().toLowerCase();
  const users = mbGetUsers();
  if (users.find(u => u.email === email)) {
    const errEl = document.getElementById('gsError');
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'An account with this email already exists.'; }
    return;
  }
  const newUser = {
    id: 'u' + Date.now(),
    firstName: first,
    lastName: last,
    email: email,
    password: pwd,
    role: selectedRole,
    phone: '',
    joinDate: new Date().toISOString(),
    bookings: [],
    loyaltyPoints: 0,
    notifications: [
      { id: 1, text: 'Welcome to MotoBook! Your account is ready.', time: 'Just now', read: false },
      { id: 2, text: 'Complete your profile to unlock loyalty rewards.', time: '1 min ago', read: false }
    ]
  };
  users.push(newUser);
  mbSaveUsers(users);
  mbSetCurrentUser(newUser);
  closeAuthModal('getStartedOverlay');
  if (selectedRole === 'passenger') {
    window.location.href = 'passenger-dashboard.html';
  } else {
    window.location.href = 'rider-dashboard.html';
  }
}

function showAuthSuccess(title, msg) {
  const div = document.createElement('div');
  div.className = 'auth-overlay';
  div.style.display = 'flex';
  div.innerHTML = '<div class="auth-modal auth-success-modal"><div class="modal-icon">✅</div><h2>' + title + '</h2><p>' + msg + '</p><button class="btn-primary btn-full" style="margin-top:1.5rem" onclick="this.closest(\'.auth-overlay\').remove();document.body.style.overflow=\'\'">Continue</button></div>';
  document.body.appendChild(div);
}

// Close auth modal on overlay click
document.addEventListener('click', function(e) {
  ['signInOverlay', 'getStartedOverlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el && e.target === el) closeAuthModal(id);
  });
});

// ===== INJECT FADE-IN ANIMATION =====
const style = document.createElement('style');
style.textContent = '@keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }';
document.head.appendChild(style);
