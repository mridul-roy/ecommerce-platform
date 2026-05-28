// frontend/src/app/dashboard/profile/page.tsx
"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { User, Lock, Save } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import api from "@/services/api";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [profile, setProfile] = useState({
    first_name:   user?.first_name || "",
    last_name:    user?.last_name  || "",
    phone_number: user?.phone_number || "",
  });

  const [passwords, setPasswords] = useState({
    old_password:         "",
    new_password:         "",
    new_password_confirm: "",
  });

  const [activeTab, setActiveTab] = useState<"info" | "password">("info");

  // Update profile
  const updateProfile = useMutation({
    mutationFn: async () => {
      const res = await api.put("/auth/profile/", profile);
      return res.data.data;
    },
    onSuccess: (data) => {
      updateUser(data);
      toast.success("Profile updated!");
    },
    onError: () => toast.error("Could not update profile"),
  });

  // Change password
  const changePassword = useMutation({
    mutationFn: async () => {
      await api.post("/auth/change-password/", passwords);
    },
    onSuccess: () => {
      toast.success("Password changed! Please login again.");
      setPasswords({ old_password: "", new_password: "", new_password_confirm: "" });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.errors?.old_password?.[0]
        || err?.response?.data?.message
        || "Could not change password";
      toast.error(msg);
    },
  });

  const TAB = (active: boolean) => ({
    padding: "0.625rem 1.25rem",
    background: active ? "rgba(255,215,0,0.1)" : "transparent",
    border: `1px solid ${active ? "rgba(255,215,0,0.3)" : "#1F1F1F"}`,
    borderRadius: "8px",
    fontSize: "0.875rem",
    fontWeight: active ? 600 : 400,
    color: active ? "#FFD700" : "#A1A1AA",
    cursor: "pointer",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div>
        <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
          Account Settings
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
          Manage your profile and security settings
        </p>
      </div>

      {/* Avatar */}
      <div style={{
        background: "#111111", border: "1px solid #1F1F1F",
        borderRadius: "12px", padding: "1.5rem",
        display: "flex", alignItems: "center", gap: "1.25rem",
      }}>
        <div style={{
          width: "72px", height: "72px",
          background: "linear-gradient(135deg,#FFD700,#FFA500)",
          borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.75rem", fontWeight: 800, color: "#0A0A0A",
          flexShrink: 0,
        }}>
          {user?.first_name?.[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <p style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.125rem" }}>
            {user?.first_name} {user?.last_name}
          </p>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>{user?.email}</p>
          {user?.is_verified && (
            <span style={{
              display: "inline-block", marginTop: "0.375rem",
              padding: "2px 8px", background: "#052E16",
              color: "#22C55E", fontSize: "0.7rem", fontWeight: 700,
              borderRadius: "4px",
            }}>
              ✓ Verified
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button style={TAB(activeTab === "info")} onClick={() => setActiveTab("info")}>
          <User size={14} style={{ display: "inline", marginRight: "0.375rem" }} />
          Personal Info
        </button>
        <button style={TAB(activeTab === "password")} onClick={() => setActiveTab("password")}>
          <Lock size={14} style={{ display: "inline", marginRight: "0.375rem" }} />
          Change Password
        </button>
      </div>

      {/* Personal Info Form */}
      {activeTab === "info" && (
        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="pf-grid">
              <Field label="First Name" value={profile.first_name}
                onChange={(v) => setProfile({ ...profile, first_name: v })} />
              <Field label="Last Name" value={profile.last_name}
                onChange={(v) => setProfile({ ...profile, last_name: v })} />
            </div>
            <Field label="Email Address" value={user?.email || ""} onChange={() => {}} disabled hint="Email cannot be changed" />
            <Field label="Phone Number" value={profile.phone_number}
              onChange={(v) => setProfile({ ...profile, phone_number: v })}
              placeholder="+8801712345678" />

            <button
              onClick={() => updateProfile.mutate()}
              disabled={updateProfile.isPending}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "0.75rem 1.5rem",
                background: updateProfile.isPending ? "#B8960C" : "#FFD700",
                color: "#0A0A0A", border: "none", borderRadius: "8px",
                fontWeight: 700, cursor: updateProfile.isPending ? "wait" : "pointer",
                alignSelf: "flex-start",
              }}
            >
              <Save size={15} />
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
          <style>{`
            .pf-grid { grid-template-columns: 1fr 1fr; }
            @media (max-width: 480px) { .pf-grid { grid-template-columns: 1fr !important; } }
          `}</style>
        </div>
      )}

      {/* Change Password Form */}
      {activeTab === "password" && (
        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <Field label="Current Password" value={passwords.old_password} type="password"
              onChange={(v) => setPasswords({ ...passwords, old_password: v })} />
            <Field label="New Password" value={passwords.new_password} type="password"
              onChange={(v) => setPasswords({ ...passwords, new_password: v })} />
            <Field label="Confirm New Password" value={passwords.new_password_confirm} type="password"
              onChange={(v) => setPasswords({ ...passwords, new_password_confirm: v })} />

            {passwords.new_password && passwords.new_password_confirm &&
              passwords.new_password !== passwords.new_password_confirm && (
              <p style={{ fontSize: "0.8125rem", color: "#EF4444" }}>Passwords do not match</p>
            )}

            <button
              onClick={() => changePassword.mutate()}
              disabled={changePassword.isPending || passwords.new_password !== passwords.new_password_confirm}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "0.75rem 1.5rem",
                background: changePassword.isPending ? "#B8960C" : "#FFD700",
                color: "#0A0A0A", border: "none", borderRadius: "8px",
                fontWeight: 700, cursor: changePassword.isPending ? "wait" : "pointer",
                alignSelf: "flex-start",
                opacity: passwords.new_password !== passwords.new_password_confirm ? 0.5 : 1,
              }}
            >
              <Lock size={15} />
              {changePassword.isPending ? "Changing..." : "Change Password"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, disabled, hint, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void;
  disabled?: boolean; hint?: string; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className="input"
        style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? "not-allowed" : "text" }}
      />
      {hint && <p style={{ fontSize: "0.75rem", color: "#52525B", marginTop: "0.25rem" }}>{hint}</p>}
    </div>
  );
}