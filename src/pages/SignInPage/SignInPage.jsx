// 會員登入 / 註冊 /signin
// ※ 功能已經可以用（登入後導到「我的貓窩」）；組員 A 可以再參考 legacy/signin.html 把版面美化
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import RandomCat from './RandomCat';
import Icon from '../../components/Icon/Icon';
import UserAvatar from '../../components/UserAvatar/UserAvatar';
import { useToast } from '../../components/Toast/ToastProvider';
import { useI18n } from '../../i18n/useI18n';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useSignIn, useSignUp, useSignOut } from '../../api/queries';
import { DEMO_ACCOUNT, authErrorKey } from '../../api/auth';
import { isDemoMode } from '../../api/firebase';
import { selectUser } from '../../store/authSlice';
import styles from './SignInPage.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 登入後可以做的事（表單上方的說明）
const PERKS = [
  { key: 'signin.perkFav', icon: 'paw' },
  { key: 'signin.perkGame', icon: 'cat' },
  { key: 'signin.perkChat', icon: 'chat' },
  { key: 'signin.perkNest', icon: 'home' },
];

// 表單檢查：回傳 { 欄位: 字典 key 與變數 }，沒錯誤就是空物件
const validate = (mode, form) => {
  const errors = {};
  if (mode === 'signup' && !form.name.trim()) errors.name = ['v.name'];
  if (!form.email.trim()) errors.email = ['v.email'];
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = ['v.emailFormat'];
  if (!form.password) errors.password = ['v.pw'];
  else if (form.password.length < 6) errors.password = ['v.pwShort', { n: form.password.length }];
  return errors;
};

export default function SignInPage() {
  const { t } = useI18n();
  usePageTitle('signin.pageTitle');
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);

  const signIn = useSignIn();
  const signUp = useSignUp();
  const signOut = useSignOut();
  const busy = signIn.isPending || signUp.isPending;

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validate(mode, form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const action = mode === 'login' ? signIn : signUp;
    action.mutate(form, {
      onSuccess: (u) => {
        toast(t(mode === 'login' ? 'signin.okLogin' : 'signin.okSignup', { name: u.name }), 'success');
        navigate(location.state?.from || '/profile', { replace: true });
      },
      onError: (err) => toast(t(authErrorKey(err)), 'error', 4000),
    });
  };

  const fillDemo = () => {
    setMode('login');
    setForm({ name: '', email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
    setErrors({});
    toast(t('signin.demoFilled'));
  };

  const errorText = (field) => errors[field] && t(...errors[field]);

  /* ---------- 已登入 ---------- */
  if (user) {
    return (
      <section className={styles.page}>
        <div className={`container ${styles.wrap}`}>
          <nav className="breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
            <span aria-current="page">{t('nav.signin')}</span>
          </nav>
          <div className={`sketch-card ${styles.card}`}>
            {/* 已登入：顯示會員自己的頭貼（在我的貓窩可以換） */}
            <UserAvatar className={styles.userAvatar} />
            <h1>{t('signin.hi', { name: user.name })}</h1>
            <div className={styles.actions}>
              <Link className="btn" to="/profile">{t('signin.toProfile')}</Link>
              <button
                type="button"
                className={`btn btn--paper ${signOut.isPending ? 'is-loading' : ''}`}
                onClick={() => signOut.mutate(undefined, { onSuccess: () => toast(t('signin.bye')) })}
              >
                {t('signin.logout')}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ---------- 登入 / 註冊表單 ---------- */
  return (
    <section className={styles.page}>
      <div className={`container ${styles.wrap}`}>
        <nav className="breadcrumb" aria-label={t('breadcrumb')}>
          <Link to="/">{t('nav.home')}</Link> <span aria-hidden="true">›</span>{' '}
          <span aria-current="page">{t('nav.signin')}</span>
        </nav>
        {/* 電腦：左邊貓＋標題＋說明、右邊表單；手機：貓＋標題 → 表單 → 說明。一進來就看得到 email、密碼 */}
        <div className={`sketch-card ${styles.card} ${styles.split}`}>
          <div className={styles.head}>
            <RandomCat fallbackLook={{ color: 'var(--accent-primary)', pattern: 'tabby' }} />
            <h1>{t(mode === 'login' ? 'signin.welcome' : 'signin.signupTitle')}</h1>
          </div>

          <div className={styles.about}>
            <p>{t('signin.intro')}</p>
            <ul className={styles.perks}>
              {PERKS.map((p) => (
                <li key={p.key} className={styles.perk}>
                  <Icon name={p.icon} />
                  <span>{t(p.key)}</span>
                </li>
              ))}
            </ul>
            <p className={styles.note}>{t('signin.noRealEmail')}</p>
          </div>

          <div className={styles.main}>
            <form className={styles.form} onSubmit={onSubmit} noValidate>
              {mode === 'signup' && (
                <div className={styles.field}>
                  <label htmlFor="name">{t('signin.name')}</label>
                  <input id="name" className={styles.input} value={form.name} onChange={update('name')}
                    autoComplete="nickname" aria-invalid={Boolean(errors.name)} aria-describedby="nameErr" />
                  <p id="nameErr" className={styles.error}>{errorText('name')}</p>
                </div>
              )}
              <div className={styles.field}>
                <label htmlFor="email">{t('signin.email')}</label>
                <input id="email" type="email" className={styles.input} value={form.email} onChange={update('email')}
                  autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby="emailErr emailHint" />
                {mode === 'signup' && <p id="emailHint" className={styles.hint}>{t('signin.emailHint')}</p>}
                <p id="emailErr" className={styles.error}>{errorText('email')}</p>
              </div>
              <div className={styles.field}>
                <label htmlFor="password">{t('signin.password')}</label>
                <div className={styles.pwRow}>
                  <input id="password" type={showPw ? 'text' : 'password'} className={styles.input} value={form.password}
                    onChange={update('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    aria-invalid={Boolean(errors.password)} aria-describedby="pwErr pwHint" />
                  {/* 眼睛圖示：密碼隱藏時是睜開的眼睛（按下顯示），顯示時是劃掉的眼睛（按下隱藏） */}
                  <button type="button" className={`tag ${styles.pwToggle}`} aria-pressed={showPw}
                    aria-label={t(showPw ? 'signin.hidePw' : 'signin.showPw')} title={t(showPw ? 'signin.hidePw' : 'signin.showPw')}
                    onClick={() => setShowPw((v) => !v)}>
                    <Icon name={showPw ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
                <p id="pwHint" className={styles.hint}>{t('signin.pwHint')}</p>
                <p id="pwErr" className={styles.error}>{errorText('password')}</p>
              </div>

              <button type="submit" className={`btn ${busy ? 'is-loading' : ''}`} disabled={busy}>
                {busy
                  ? t(mode === 'login' ? 'signin.loadingLogin' : 'signin.loadingSignup')
                  : t(mode === 'login' ? 'signin.submitLogin' : 'signin.submitSignup')}
              </button>
            </form>

            <p>
              {mode === 'login' ? (
                <button type="button" className="text-btn" onClick={() => { setMode('signup'); setErrors({}); }}>
                  {t('signin.signup')}
                </button>
              ) : (
                <button type="button" className="text-btn" onClick={() => { setMode('login'); setErrors({}); }}>
                  {t('signin.login')}
                </button>
              )}
              {' · '}
              <button type="button" className="text-btn" onClick={fillDemo}>{t('signin.fillDemo')}</button>
            </p>
            <p className={styles.hint}>
              {t(isDemoMode ? 'signin.demoMode' : 'signin.demoAccount', { email: DEMO_ACCOUNT.email, pw: DEMO_ACCOUNT.password })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
