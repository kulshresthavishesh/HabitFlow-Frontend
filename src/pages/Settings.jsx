import { useState } from "react";
import { User, Palette, Bell, Shield } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { useModal } from "../context/ModalContext.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { getCurrentUser } from "../utils/helpers.js";

const TABS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "appearance", label: "Appearance", icon: Palette },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "account", label: "Account", icon: Shield },
];

function Switch({ defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={() => setChecked((c) => !c)} />
      <span className="switch__track">
        <span className="switch__thumb" />
      </span>
    </label>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [theme, setTheme] = useState("command");
  const [name, setName] = useState(getCurrentUser().name);
  const [avatarInitials, setAvatarInitials] = useState(getCurrentUser().initials);
  const showToast = useToast();
  const { openModal, closeModal } = useModal();

  function saveProfile() {
    if (!name.trim()) {
      showToast("Name can't be empty", "error");
      return;
    }
    const initials = name
      .trim()
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    localStorage.setItem("habitflow_user", JSON.stringify({ name: name.trim(), initials }));
    setAvatarInitials(initials);
    showToast("Profile updated", "success");
  }

  function selectTheme(key, label, disabled) {
    if (disabled) {
      showToast("This theme is coming soon", "info");
      return;
    }
    setTheme(key);
    showToast(`Theme set to ${label}`, "success");
  }

  function deleteAccount() {
    openModal(
      <ConfirmModal
        title="Delete your account?"
        message="This permanently deletes your profile, all habits, and your entire streak history. This cannot be undone."
        confirmLabel="Delete account"
        onClose={closeModal}
        onConfirm={async () => {
          localStorage.clear();
          showToast("Account deleted", "success");
          closeModal();
          setTimeout(() => (window.location.href = "/"), 900);
        }}
      />
    );
  }

  return (
    <>
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: 24 }}>Settings</h2>
          <p className="text-secondary">Profile, appearance, and notification preferences.</p>
        </div>
      </div>

      <div className="settings-grid">
        <nav className="panel settings-nav">
          {TABS.map((tab) => (
            <button key={tab.key} className={activeTab === tab.key ? "is-active" : ""} onClick={() => setActiveTab(tab.key)}>
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </nav>

        <div>
          {activeTab === "profile" && (
            <section className="panel" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>Profile Information</h3>
              <div className="flex items-center gap-4" style={{ marginBottom: 24 }}>
                <div className="avatar" style={{ width: 64, height: 64, fontSize: 20 }}>
                  {avatarInitials}
                </div>
                <div>
                  <button className="btn btn--ghost btn--sm">Change avatar</button>
                  <p className="text-muted" style={{ fontSize: 11.5, marginTop: 6 }}>
                    JPG or PNG. 1MB max.
                  </p>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="p-name">Full name</label>
                  <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="p-email">Email</label>
                  <input id="p-email" type="email" defaultValue="alex.rivera@habitflow.app" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="p-bio">Mission statement</label>
                <textarea id="p-bio" placeholder="What are you building discipline toward?" defaultValue="Training for consistency, not perfection." />
              </div>
              <button className="btn btn--primary" onClick={saveProfile}>
                Save changes
              </button>
            </section>
          )}

          {activeTab === "appearance" && (
            <section className="panel" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>Theme Preference</h3>
              <div className="theme-options">
                <div
                  className={`theme-option ${theme === "command" ? "is-selected" : ""}`}
                  onClick={() => selectTheme("command", "Command Center (dark)", false)}
                >
                  <div className="theme-option__swatch" style={{ background: "linear-gradient(135deg,#05070a,#2f8fff)" }} />
                  <div className="theme-option__label">Command Center (dark)</div>
                </div>
                <div
                  className={`theme-option ${theme === "signal" ? "is-selected" : ""}`}
                  onClick={() => selectTheme("signal", "Signal Red (dark)", false)}
                >
                  <div className="theme-option__swatch" style={{ background: "linear-gradient(135deg,#05070a,#ff3b4e)" }} />
                  <div className="theme-option__label">Signal Red (dark)</div>
                </div>
                <div className="theme-option" aria-disabled="true" onClick={() => selectTheme("light", "Daylight", true)}>
                  <div className="theme-option__swatch" style={{ background: "linear-gradient(135deg,#e9edf3,#c9d2df)" }} />
                  <div className="theme-option__label">Daylight — coming soon</div>
                </div>
              </div>
            </section>
          )}

          {activeTab === "notifications" && (
            <section className="panel" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>Notification Settings</h3>
              {[
                { label: "Daily reminder", hint: "A nudge before your day resets if missions are still open", def: true },
                { label: "Weekly report", hint: "Summary of your week, delivered every Monday", def: true },
                { label: "Streak alerts", hint: "Warn me if my streak is about to break", def: true },
                { label: "Product updates", hint: "Occasional news about new HabitFlow features", def: false },
              ].map((row) => (
                <div className="toggle-row" key={row.label}>
                  <div>
                    <div className="toggle-row__label">{row.label}</div>
                    <div className="toggle-row__hint">{row.hint}</div>
                  </div>
                  <Switch defaultChecked={row.def} />
                </div>
              ))}
            </section>
          )}

          {activeTab === "account" && (
            <section className="panel" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>Account</h3>
              <div className="field">
                <label htmlFor="a-current-pass">Current password</label>
                <input id="a-current-pass" type="password" placeholder="••••••••" />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="a-new-pass">New password</label>
                  <input id="a-new-pass" type="password" placeholder="••••••••" />
                </div>
                <div className="field">
                  <label htmlFor="a-confirm-pass">Confirm new password</label>
                  <input id="a-confirm-pass" type="password" placeholder="••••••••" />
                </div>
              </div>
              <button className="btn btn--primary">Update password</button>

              <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid var(--border-subtle)" }}>
                <h4 style={{ fontSize: 14, color: "var(--red-signal)", marginBottom: 8 }}>Danger zone</h4>
                <p className="text-secondary" style={{ fontSize: 13, marginBottom: 14 }}>
                  Deleting your account removes all habits, records, and streak history permanently.
                </p>
                <button className="btn btn--danger btn--sm" onClick={deleteAccount}>
                  Delete account
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
