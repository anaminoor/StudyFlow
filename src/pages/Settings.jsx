import { useContext, useState } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import { ConfirmContext } from '../context/ConfirmContext.js';
import { useLogout } from '../hooks/useLogout.js';
import { ACCENT_OPTIONS, PREFERENCE_TOGGLES, THEME_OPTIONS } from '../data/options.js';
import { DEMO_ACCOUNT } from '../data/defaults.js';
import { applyProfileEdits, normalizeUser } from '../utils/user.js';
import { exportStudyData } from '../utils/storage.js';
import { formatStatus } from '../utils/tasks.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import PageTitle from '../components/PageTitle.jsx';

// "Reset" puts the signed-in account's workspace back to how it started: the sample data for
// the demo account, an empty workspace for everyone else. Other accounts are not touched.
const DEMO_RESET = {
  title: 'Reset Demo Workspace',
  hint: 'Undo your changes and restore the sample data',
  question: 'Reset the demo workspace?',
  detail: 'Your tasks, exams, notes, team, study history and settings are replaced with the sample data. Other accounts are not affected. This cannot be undone.',
  done: 'Workspace reset to the demo data.',
};
const ACCOUNT_RESET = {
  title: 'Reset Workspace',
  hint: 'Delete your tasks, exams, notes and study history and start fresh',
  question: 'Reset your workspace?',
  detail: 'This deletes your tasks, exams, notes, team, study history and settings. Your account and login stay. This cannot be undone.',
  done: 'Workspace reset. Fresh start! ✨',
};

const FIELD_STYLE = { marginBottom: 16 };
const HINT_STYLE = { color: 'var(--muted)' };

// The Settings form shows these values (as strings, like the inputs give back).
// `theme` starts as null, meaning "show the current theme": the 🌙 button in the header can
// change the theme while this page is open, and the Theme box should follow it until you
// pick something in the box yourself.
const userToForm = (user) => ({
  name: user.name,
  email: user.email,
  dailyGoal: String(user.dailyGoal || 4),
  theme: null,
  accent: user.preferences.accent || 'royalblue',
});

function SettingRow({ title, hint, className = 'setting-row', children }) {
  return (
    <div className={className}>
      <div>
        <strong>{title}</strong>
        <br />
        <small style={HINT_STYLE}>{hint}</small>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  usePageTitle('Settings — StudyFlow');
  const { user, accountId, tasks, exams, notes, teams, studyHistory, updateProfile, togglePreference, resetAllData } =
    useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const { confirm } = useContext(ConfirmContext);
  const handleLogout = useLogout();
  const [form, setForm] = useState(() => userToForm(user));
  const themeShown = form.theme ?? (user.preferences.theme || 'light');
  const reset = accountId === DEMO_ACCOUNT.id ? DEMO_RESET : ACCOUNT_RESET;

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  // updateProfile() returns a Promise: your name and email are also your login, so they are
  // checked (e.g. the email isn't used by another account) before anything is saved.
  const handleSubmit = (event) => {
    event.preventDefault();
    const values = { ...form, theme: themeShown };
    updateProfile(values)
      .then((account) => {
        // Show the saved values (e.g. goal capped at 12, email in lower case).
        setForm(userToForm(applyProfileEdits(user, { ...values, name: account.name, email: account.email })));
        showToast('Settings saved successfully! ⚙');
      })
      .catch((error) => showToast(`⚠ ${error.message}`));
  };

  const handleToggle = (key) => {
    const enabled = !user.preferences[key];
    togglePreference(key);
    showToast(`${formatStatus(key)} ${enabled ? 'enabled' : 'disabled'}.`);
  };

  const handleExport = () => {
    exportStudyData({ user, tasks, exams, notes, teams, studyHistory });
    showToast('Study data exported.');
  };

  // confirm() is a Promise: resolves on "Delete", rejects on "Cancel".
  const handleReset = () => {
    confirm(reset.question, reset.detail)
      .then(() => {
        resetAllData();
        // The profile goes back to the default settings; your name and email (your login) stay.
        setForm(userToForm(normalizeUser({ name: user.name, email: user.email })));
        showToast(reset.done);
      })
      .catch(() => {});
  };

  return (
    <>
      <PageTitle title="Settings" subtitle="Update your profile, theme and reminders, or back up your data." />
      <div className="settings-card">
        <div className="settings-section">
          <h3>Profile Information</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={FIELD_STYLE}>
              <label htmlFor="setting-name">Full Name</label>
              <input type="text" className="form-input" id="setting-name" required value={form.name} onChange={update('name')} />
            </div>
            <div className="form-group" style={FIELD_STYLE}>
              <label htmlFor="setting-email">Email Address (used to log in)</label>
              <input type="email" className="form-input" id="setting-email" required value={form.email} onChange={update('email')} />
            </div>
            <div className="form-grid-compact">
              <div className="form-group">
                <label htmlFor="setting-daily-goal">Daily Study Goal (hours)</label>
                <input type="number" className="form-input" id="setting-daily-goal" min="1" max="12" value={form.dailyGoal} onChange={update('dailyGoal')} />
              </div>
              <div className="form-group">
                <label htmlFor="setting-theme">Theme</label>
                <select className="form-input" id="setting-theme" value={themeShown} onChange={update('theme')}>
                  {THEME_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="setting-accent">Accent</label>
                <select className="form-input" id="setting-accent" value={form.accent} onChange={update('accent')}>
                  {ACCENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="button button-primary button-small">Save Changes</button>
              <button type="button" className="button button-danger-soft button-small" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          </form>
        </div>

        <div className="settings-section" style={{ border: 0, margin: 0, padding: 0 }}>
          <h3>Preferences</h3>
          {PREFERENCE_TOGGLES.map((toggle) => {
            const on = user.preferences[toggle.key] !== false;
            return (
              <SettingRow key={toggle.key} title={toggle.title} hint={toggle.hint}>
                <button
                  type="button"
                  className={`toggle-switch${on ? ' active' : ''}`}
                  role="switch"
                  aria-checked={on}
                  aria-label={toggle.label}
                  onClick={() => handleToggle(toggle.key)}
                />
              </SettingRow>
            );
          })}
          <SettingRow title="Backup Your Data" hint="Download tasks, notes, exams, teams, and study sessions">
            <button className="button button-secondary button-small" type="button" onClick={handleExport}>Export JSON</button>
          </SettingRow>
          <SettingRow className="setting-row danger-row" title={reset.title} hint={reset.hint}>
            <button className="button button-danger-soft button-small" type="button" onClick={handleReset}>Reset</button>
          </SettingRow>
        </div>
      </div>
    </>
  );
}
