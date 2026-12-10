
import { useState, useEffect } from "react";

import {
  User,
  Bell,
  Shield,
  Save,
  Lock,
  Mail
} from "lucide-react";

import {
  getSettings,
  updateSettings
} from "../Services/SettingsService.js";

function Settings() {

  // Profile details ki state
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "Student"
  });

  // Notification preferences ki state
  const [notifications, setNotifications] = useState({
    study: true,
    quiz: true,
    placement: false,
    email: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Backend se settings fetch karna
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSettings();

        setProfile(data.profile);
        setNotifications(data.notifications);

      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Profile details update karna
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  // Notification ON/OFF karna
  const handleNotification = (name) => {
    setNotifications({
      ...notifications,
      [name]: !notifications[name]
    });
  };

  // Updated settings backend par save karna
  const handleSave = async () => {
    try {
      setSaving(true);

      const data = await updateSettings({
        name: profile.name,
        email: profile.email,
        notifications
      });

      // Saved data update karna
      setProfile(data.profile);
      setNotifications(data.notifications);

      alert("Settings saved successfully!");

    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Settings load hone tak loading message show karna
  if (loading) {
    return <div className="settings-page">Loading settings...</div>;
  }

  return (
    <div className="settings-page">

      {/* Settings page heading */}
      <div className="settings-header">
        <h1>Settings ⚙️</h1>
        <p>Manage your account and application preferences.</p>
      </div>

      <div className="settings-layout">

        {/* Profile Information */}
        <div className="settings-card">

          <div className="settings-title">
            <User size={22} />

            <div>
              <h2>Profile Information</h2>
              <p>Update your personal details.</p>
            </div>
          </div>

          {/* User ka name */}
          <div className="settings-field">
            <label>Full Name</label>

            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              placeholder="Enter your name"
            />
          </div>

          {/* User ka email */}
          <div className="settings-field">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              placeholder="Enter your email"
            />
          </div>

          {/* Account role show karna */}
          <div className="settings-field">
            <label>Account Role</label>

            <input
              type="text"
              name="role"
              value={profile.role}
              disabled
            />
          </div>

        </div>

        {/* Notification Settings */}
        <div className="settings-card">

          <div className="settings-title">
            <Bell size={22} />

            <div>
              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>
            </div>
          </div>

          {/* Study reminders */}
          <div className="notification-row">
            <div>
              <h3>Study Reminders</h3>
              <p>Get reminders for your study schedule.</p>
            </div>

            <input
              type="checkbox"
              checked={notifications.study}
              onChange={() => handleNotification("study")}
            />
          </div>

          {/* Quiz notifications */}
          <div className="notification-row">
            <div>
              <h3>Quiz Updates</h3>
              <p>Receive updates about your quiz performance.</p>
            </div>

            <input
              type="checkbox"
              checked={notifications.quiz}
              onChange={() => handleNotification("quiz")}
            />
          </div>

          {/* Placement notifications */}
          <div className="notification-row">
            <div>
              <h3>Placement Alerts</h3>
              <p>Get placement and interview notifications.</p>
            </div>

            <input
              type="checkbox"
              checked={notifications.placement}
              onChange={() => handleNotification("placement")}
            />
          </div>

          {/* Email notifications */}
          <div className="notification-row">
            <div>
              <h3>Email Notifications</h3>
              <p>Receive important updates through email.</p>
            </div>

            <input
              type="checkbox"
              checked={notifications.email}
              onChange={() => handleNotification("email")}
            />
          </div>

        </div>

        {/* Security and Privacy */}
        <div className="settings-card">

          <div className="settings-title">
            <Shield size={22} />

            <div>
              <h2>Security & Privacy</h2>
              <p>Manage your account security.</p>
            </div>
          </div>

          {/* Password information */}
          <div className="security-option">

            <div className="security-icon">
              <Lock size={20} />
            </div>

            <div>
              <h3>Password</h3>
              <p>Keep your account secure with a strong password.</p>
            </div>

          </div>

          {/* Email privacy information */}
          <div className="security-option">

            <div className="security-icon">
              <Mail size={20} />
            </div>

            <div>
              <h3>Email Privacy</h3>
              <p>Your email information is used for account communication.</p>
            </div>

          </div>

        </div>

      </div>

      {/* Save Settings Button */}
      <div className="settings-save">

        <button onClick={handleSave} disabled={saving}>
          <Save size={18} />
          {saving ? "Saving..." : "Save Changes"}
        </button>

      </div>

    </div>
  );
}

export default Settings;
