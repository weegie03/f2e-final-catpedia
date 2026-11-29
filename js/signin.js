/* =========================================================
   signin.js — 會員登入 / 註冊頁互動
   流程：選擇（Log in / Sign up）→ 填表單 → 登入成功顯示會員資訊
   功能：即時欄位驗證、顯示密碼、載入中狀態、錯誤訊息、示範帳號、中英文切換
   ========================================================= */

import { authService, authErrorKey, getCurrentUser, isDemoMode, DEMO_ACCOUNT } from './firebase-init.js';

const C = window.Catpedia;
const { toast, catSVG, t } = C;

const $ = (id) => document.getElementById(id);
const views = { choose: $('viewChoose'), form: $('viewForm'), profile: $('viewProfile') };
const form = $('authForm');
const fields = {
  name: { input: $('inputName'), error: $('errName'), wrap: $('fieldName') },
  email: { input: $('inputEmail'), error: $('errEmail') },
  password: { input: $('inputPassword'), error: $('errPassword') },
};
const submitBtn = $('authSubmit');
const formError = $('formError');
const pwToggle = $('pwToggle');

let mode = 'login'; // 'login' 或 'signup'
let profile = null;

// 設定一段文字的字典 key，切換語言時 common.js 會自動重新翻譯
const setKey = (el, key, html = false) => {
  el.removeAttribute(html ? 'data-i18n' : 'data-i18n-html');
  el.setAttribute(html ? 'data-i18n-html' : 'data-i18n', key);
  if (html) el.innerHTML = t(key); else el.textContent = t(key);
};
// 錯誤訊息：存 key 和變數，換語言時可以重新產生
const setError = (el, key = '', vars = {}) => {
  el.dataset.errKey = key;
  el.dataset.errVars = JSON.stringify(vars);
  el.textContent = key ? t(key, vars) : '';
};

/* ---------- 畫面切換 ---------- */
const showView = (name, { focus = true } = {}) => {
  Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
  if (!focus) return;
  // 切換後把焦點移到新畫面的標題，鍵盤與螢幕閱讀器使用者才知道畫面變了
  const heading = views[name].querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
};

const setMode = (next) => {
  mode = next;
  const isSignup = mode === 'signup';
  setKey($('formTitle'), isSignup ? 'signin.signupTitle' : 'signin.loginTitle');
  setKey(submitBtn, isSignup ? 'signin.submitSignup' : 'signin.submitLogin');
  setKey($('switchText'), isSignup ? 'signin.toLogin' : 'signin.toSignup', true);
  fields.name.wrap.hidden = !isSignup;
  fields.password.input.autocomplete = isSignup ? 'new-password' : 'current-password';
  clearErrors();
};

const renderProfile = () => {
  if (!profile) return;
  $('profileTitle').textContent = t('signin.hi', { name: profile.name });
  $('profileEmail').textContent = profile.email;
};

const showProfile = (user, opts) => {
  profile = user;
  renderProfile();
  document.querySelector('.profile-avatar').innerHTML = catSVG({ color: 'var(--accent-primary)', pattern: 'tabby' });
  C.updateNavUser();
  showView('profile', opts);
};

/* ---------- 驗證 ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 回傳 [字典 key, 變數]；沒有錯就回傳 ['']
const rules = {
  name: (v) => [mode === 'signup' && !v.trim() ? 'v.name' : ''],
  email: (v) => [!v.trim() ? 'v.email' : !EMAIL_RE.test(v.trim()) ? 'v.emailFormat' : ''],
  password: (v) => (!v ? ['v.pw'] : v.length < 6 ? ['v.pwShort', { n: v.length }] : ['']),
};

const validateField = (key) => {
  const { input, error } = fields[key];
  const [msgKey, vars] = rules[key](input.value);
  setError(error, msgKey, vars);
  input.setAttribute('aria-invalid', String(Boolean(msgKey)));
  return !msgKey;
};

const clearErrors = () => {
  Object.values(fields).forEach(({ input, error }) => {
    setError(error);
    input.removeAttribute('aria-invalid');
  });
  setError(formError);
};

// 離開欄位時檢查；已經出錯的欄位邊打字邊重新檢查，改對了錯誤就消失
Object.keys(fields).forEach((key) => {
  const { input } = fields[key];
  input.addEventListener('blur', () => { if (input.value) validateField(key); });
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') validateField(key);
    setError(formError);
  });
});

/* ---------- 送出 ---------- */
const setLoading = (loading) => {
  submitBtn.classList.toggle('is-loading', loading);
  submitBtn.disabled = loading;
  const key = loading
    ? (mode === 'signup' ? 'signin.loadingSignup' : 'signin.loadingLogin')
    : (mode === 'signup' ? 'signin.submitSignup' : 'signin.submitLogin');
  setKey(submitBtn, key);
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setError(formError);

  const keys = mode === 'signup' ? ['name', 'email', 'password'] : ['email', 'password'];
  const results = keys.map(validateField);
  if (results.includes(false)) {
    fields[keys[results.indexOf(false)]].input.focus(); // 跳到第一個錯誤欄位
    return;
  }

  const name = fields.name.input.value.trim();
  const email = fields.email.input.value.trim();
  const password = fields.password.input.value;

  setLoading(true);
  try {
    const user = mode === 'signup'
      ? await authService.signUp(name, email, password)
      : await authService.signIn(email, password);
    toast(t(mode === 'signup' ? 'signin.okSignup' : 'signin.okLogin', { name: user.name }), 'success');
    form.reset();
    showProfile(user);
  } catch (err) {
    console.error(err);
    setError(formError, authErrorKey(err));
  } finally {
    setLoading(false);
  }
});

/* ---------- 其他按鈕 ---------- */
document.querySelector('.signin-card').addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go;
  if (!go) return;
  if (go === 'choose') showView('choose');
  if (go === 'login' || go === 'signup') { setMode(go); showView('form'); }
  if (go === 'demo') {
    setMode('login');
    showView('form');
    fields.email.input.value = DEMO_ACCOUNT.email;
    fields.password.input.value = DEMO_ACCOUNT.password;
    submitBtn.focus();
    toast(t('signin.demoFilled'));
  }
});

// 顯示 / 隱藏密碼
pwToggle.addEventListener('click', () => {
  const show = pwToggle.getAttribute('aria-pressed') !== 'true';
  pwToggle.setAttribute('aria-pressed', String(show));
  pwToggle.dataset.i18nAttr = `aria-label:${show ? 'signin.hidePw' : 'signin.showPw'}`;
  pwToggle.setAttribute('aria-label', t(show ? 'signin.hidePw' : 'signin.showPw'));
  fields.password.input.type = show ? 'text' : 'password';
});

// 登出
$('logoutBtn').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.classList.add('is-loading');
  try {
    await authService.signOut();
    profile = null;
    C.updateNavUser();
    toast(t('signin.bye'));
    showView('choose');
  } catch (err) {
    toast(t(authErrorKey(err)), 'error');
  } finally {
    btn.classList.remove('is-loading');
  }
});

/* ---------- 切換語言時，重新翻譯錯誤訊息與動態文字 ---------- */
const renderModeNote = () => {
  const note = $('modeNote');
  note.hidden = false;
  note.textContent = t(isDemoMode ? 'signin.demoMode' : 'signin.demoAccount', { email: DEMO_ACCOUNT.email, pw: DEMO_ACCOUNT.password });
};

document.addEventListener('catpedia:langchange', () => {
  document.querySelectorAll('[data-err-key]').forEach((el) => {
    if (el.dataset.errKey) el.textContent = t(el.dataset.errKey, JSON.parse(el.dataset.errVars || '{}'));
  });
  renderProfile();
  renderModeNote();
});

/* ---------- 啟動 ---------- */
renderModeNote();
const current = getCurrentUser();
if (current) showProfile(current, { focus: false });
