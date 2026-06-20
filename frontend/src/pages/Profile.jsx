import { useState, useEffect } from "react";
import { UserCircle, Lock } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import api, { getErrorMessage } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const CURRENCIES = ["INR", "USD", "EUR", "GBP"];

const Profile = () => {
  const { updateUserInContext } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [infoForm, setInfoForm] = useState({ name: "", email: "", currency: "INR" });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/profile");
        setProfile(data.data);
        setInfoForm({
          name: data.data.name,
          email: data.data.email,
          currency: data.data.currency || "INR",
        });
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const { data } = await api.put("/profile", infoForm);
      toast.success("Profile updated");
      setProfile((p) => ({ ...p, ...data.data }));
      updateUserInContext(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingInfo(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    setSavingPassword(true);
    try {
      await api.put("/profile", passwordForm);
      toast.success("Password changed successfully");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <Layout pageTitle="Profile">
        <div className="flex h-96 items-center justify-center">
          <Loader size="lg" />
        </div>
      </Layout>
    );
  }

  const initials = profile?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Layout pageTitle="Profile">
      <div className="mx-auto max-w-xl space-y-6">
        {/* Profile summary */}
        <div className="card flex items-center gap-4 p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-200 text-lg font-semibold text-ink-700 dark:bg-ink-700 dark:text-ink-100">
            {initials || "U"}
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">
              {profile?.name}
            </h2>
            <p className="text-sm text-ink-400">{profile?.email}</p>
          </div>
        </div>

        {/* Update info */}
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-ink-500 dark:text-ink-400" />
            <h3 className="font-display text-sm font-semibold text-ink-900 dark:text-ink-50">
              Personal Information
            </h3>
          </div>

          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <div>
              <label className="label-text">Full name</label>
              <input
                type="text"
                value={infoForm.name}
                onChange={(e) => setInfoForm((f) => ({ ...f, name: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                value={infoForm.email}
                onChange={(e) => setInfoForm((f) => ({ ...f, email: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Preferred currency</label>
              <select
                value={infoForm.currency}
                onChange={(e) => setInfoForm((f) => ({ ...f, currency: e.target.value }))}
                className="input-field"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={savingInfo} className="btn-primary">
              {savingInfo ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Lock className="h-5 w-5 text-ink-500 dark:text-ink-400" />
            <h3 className="font-display text-sm font-semibold text-ink-900 dark:text-ink-50">
              Change Password
            </h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="label-text">Current password</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))
                }
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="label-text">New password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))
                }
                className="input-field"
                placeholder="At least 6 characters"
              />
            </div>

            <button type="submit" disabled={savingPassword} className="btn-primary">
              {savingPassword ? "Updating..." : "Update password"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
