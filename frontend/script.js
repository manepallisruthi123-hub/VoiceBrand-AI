const SESSION_KEY = 'voicebrand_session';
const USER_KEY = 'voicebrand_user';
const DEMO_EMAIL = 'admin@voicebrand.com';
const DEMO_PASSWORD = 'password';

function isAuthenticated() {
  return localStorage.getItem(SESSION_KEY) === 'true';
}

function setAuthenticated(email) {
  localStorage.setItem(SESSION_KEY, 'true');
  localStorage.setItem(USER_KEY, email);
}

function clearAuth() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
}

function getUserEmail() {
  return localStorage.getItem(USER_KEY) || '';
}

function showError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.style.display = message ? 'block' : 'none';
}

function setLoading(button, spinner, label, loading) {
  if (button) button.disabled = loading;
  if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
  if (label) label.textContent = loading ? 'Working…' : label.getAttribute('data-default');
}

function initLoginPage() {
  const form = document.getElementById('loginForm');
  const errorEl = document.getElementById('errorMsg');
  const loginBtn = document.getElementById('loginBtn');
  const btnText = document.getElementById('btnText');
  const spinner = document.getElementById('spinner');
  const togglePassword = document.getElementById('togglePassword');
  const passwordInput = document.getElementById('password');

  if (!form) return;

  if (isAuthenticated()) {
    window.location.href = 'index.html';
    return;
  }

  if (btnText && !btnText.getAttribute('data-default')) {
    btnText.setAttribute('data-default', btnText.textContent.trim());
  }

  if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      togglePassword.textContent = isPassword ? '🙈' : '👁️';
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;

    showError(errorEl, '');

    if (!email || !password) {
      showError(errorEl, 'Please fill in both email and password.');
      return;
    }

    setLoading(loginBtn, spinner, btnText, true);

    // Demo authentication logic — replace with real API call when available.
    setTimeout(() => {
      if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
        setAuthenticated(email);
        window.location.href = 'index.html';
      } else {
        showError(errorEl, 'Invalid credentials. Use the demo credentials below.');
        setLoading(loginBtn, spinner, btnText, false);
      }
    }, 600);
  });
}

function initDashboardPage() {
  const logoutBtn = document.getElementById('logoutBtn');
  const userEmailEl = document.getElementById('userEmail');
  const form = document.getElementById('voiceForm');
  const statusEl = document.getElementById('statusMessage');
  const audioContainer = document.getElementById('audioPlayer');
  const audioEl = document.getElementById('generatedAudio');
  const generateBtnText = document.getElementById('generateBtnText');
  const generateSpinner = document.getElementById('generateSpinner');

  if (!isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }

  if (userEmailEl) {
    userEmailEl.textContent = getUserEmail();
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = 'login.html';
    });
  }

  if (!form) return;

  const submitButton = form.querySelector('button[type="submit"]');

  if (generateBtnText && !generateBtnText.getAttribute('data-default')) {
    generateBtnText.setAttribute('data-default', generateBtnText.textContent.trim());
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const customerName = document.getElementById('customerName').value.trim();
    const voice = document.getElementById('voiceSelect').value;
    const message = document.getElementById('messageText').value.trim();

    showError(statusEl, '');
    if (audioContainer) audioContainer.hidden = true;

    if (!customerName || !message) {
      showError(statusEl, 'Please provide a customer name and message.');
      statusEl.className = 'status-msg status-error';
      return;
    }

    setLoading(submitButton, generateSpinner, generateBtnText, true);

    try {
      const response = await fetch('http://localhost:5000/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, voice, text: message })
      });
      console.log("Response received:",response);

      const data = await response.json();
      console.log("RESPONSE DATA:", data);

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Failed to generate voice.');
      }

      if (!data.audioUrl) {
        throw new Error('No audio URL returned from server.');
      }

      if (audioEl) {
        audioEl.src = data.audioUrl;
        audioContainer.hidden = false;
        audioEl.load();
        audioEl.focus();
      }

      showError(statusEl, '✅ Voice successfully generated. Preview it below.');
      statusEl.className = 'status-msg status-success';
    } catch (error) {
      console.error(error);
      showError(statusEl, 'Unable to generate voice at this time. Please try again later.');
      statusEl.className = 'status-msg status-error';
    } finally {
      setLoading(submitButton, generateSpinner, generateBtnText, false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('loginForm')) {
    initLoginPage();
  }

  if (document.getElementById('voiceForm')) {
    initDashboardPage();
  }
});

if (!response.ok || data.error) {
  throw new Error(data.error || 'Failed to generate voice.');
}