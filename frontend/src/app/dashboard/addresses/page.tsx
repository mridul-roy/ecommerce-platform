// frontend/src/app/dashboard/addresses/page.tsx
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Plus, Trash2, Edit2, Check } from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

const EMPTY_FORM = {
  full_name: "", phone_number: "", address_line1: "",
  address_line2: "", city: "", state_province: "",
  postal_code: "", country: "Bangladesh",
  address_type: "both", is_default: false,
};

export default function AddressesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const { data, isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await api.get("/auth/addresses/");
      return res.data.data || [];
    },
  });

  const saveAddress = useMutation({
    mutationFn: async () => {
      if (editId) {
        return api.put(`/auth/addresses/${editId}/`, form);
      }
      return api.post("/auth/addresses/", form);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      toast.success(editId ? "Address updated!" : "Address added!");
      setShowForm(false);
      setEditId(null);
      setForm({ ...EMPTY_FORM });
    },
    onError: () => toast.error("Could not save address"),
  });

  const deleteAddress = useMutation({
    mutationFn: async (id: number) => api.delete(`/auth/addresses/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address removed");
    },
  });

  const setDefault = useMutation({
    mutationFn: async (id: number) => api.post(`/auth/addresses/${id}/set-default/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Default address updated");
    },
  });

  const handleEdit = (addr: any) => {
    setForm({
      full_name: addr.full_name, phone_number: addr.phone_number,
      address_line1: addr.address_line1, address_line2: addr.address_line2 || "",
      city: addr.city, state_province: addr.state_province || "",
      postal_code: addr.postal_code, country: addr.country,
      address_type: addr.address_type, is_default: addr.is_default,
    });
    setEditId(addr.id);
    setShowForm(true);
  };

  const addresses = data || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
            My Addresses
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            Manage your shipping and billing addresses
          </p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ ...EMPTY_FORM }); }}
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            padding: "0.625rem 1.25rem",
            background: "#FFD700", color: "#0A0A0A",
            border: "none", borderRadius: "8px",
            fontWeight: 700, fontSize: "0.875rem",
            cursor: "pointer",
          }}
        >
          <Plus size={15} /> Add Address
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div style={{
          background: "#111111", border: "1px solid rgba(255,215,0,0.2)",
          borderRadius: "12px", padding: "1.5rem",
        }}>
          <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1.25rem" }}>
            {editId ? "Edit Address" : "New Address"}
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="af-grid">
              <AddrField label="Full Name *" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
              <AddrField label="Phone Number" value={form.phone_number} onChange={(v) => setForm({ ...form, phone_number: v })} placeholder="+8801..." />
            </div>
            <AddrField label="Address Line 1 *" value={form.address_line1} onChange={(v) => setForm({ ...form, address_line1: v })} placeholder="House/Road/Area" />
            <AddrField label="Address Line 2" value={form.address_line2} onChange={(v) => setForm({ ...form, address_line2: v })} placeholder="Apartment, suite (optional)" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="af-grid">
              <AddrField label="City *" value={form.city} onChange={(v) => setForm({ ...form, city: v })} placeholder="Dhaka" />
              <AddrField label="Division/State" value={form.state_province} onChange={(v) => setForm({ ...form, state_province: v })} placeholder="Dhaka Division" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="af-grid">
              <AddrField label="Postal Code" value={form.postal_code} onChange={(v) => setForm({ ...form, postal_code: v })} placeholder="1200" />
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                  Address Type
                </label>
                <select
                  value={form.address_type}
                  onChange={(e) => setForm({ ...form, address_type: e.target.value })}
                  className="input"
                  style={{ cursor: "pointer" }}
                >
                  <option value="shipping" style={{ background: "#1A1A1A" }}>Shipping</option>
                  <option value="billing"  style={{ background: "#1A1A1A" }}>Billing</option>
                  <option value="both"     style={{ background: "#1A1A1A" }}>Both</option>
                </select>
              </div>
            </div>

            {/* Default checkbox */}
            <label style={{ display: "flex", alignItems: "center", gap: "0.625rem", cursor: "pointer" }}>
              <div
                onClick={() => setForm({ ...form, is_default: !form.is_default })}
                style={{
                  width: "18px", height: "18px",
                  borderRadius: "4px",
                  border: `2px solid ${form.is_default ? "#FFD700" : "#3F3F46"}`,
                  background: form.is_default ? "#FFD700" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", flexShrink: 0,
                }}
              >
                {form.is_default && <Check size={11} color="#0A0A0A" strokeWidth={3} />}
              </div>
              <span style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>
                Set as default address
              </span>
            </label>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={() => saveAddress.mutate()}
                disabled={saveAddress.isPending}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: saveAddress.isPending ? "#B8960C" : "#FFD700",
                  color: "#0A0A0A", border: "none", borderRadius: "8px",
                  fontWeight: 700, cursor: "pointer",
                }}
              >
                {saveAddress.isPending ? "Saving..." : editId ? "Update Address" : "Save Address"}
              </button>
              <button
                onClick={() => { setShowForm(false); setEditId(null); setForm({ ...EMPTY_FORM }); }}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "transparent",
                  border: "1px solid #27272A",
                  color: "#A1A1AA", borderRadius: "8px",
                  fontWeight: 600, cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Address list */}
      {isLoading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {[1,2].map(i => (
            <div key={i} style={{
              height: "120px", borderRadius: "12px",
              background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
              backgroundSize: "200% 100%",
              animation: "adsk 1.5s infinite",
            }} />
          ))}
          <style>{`@keyframes adsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
        </div>
      ) : addresses.length === 0 ? (
        <div style={{
          background: "#111111", border: "1px solid #1F1F1F",
          borderRadius: "12px", padding: "3rem",
          textAlign: "center",
        }}>
          <MapPin size={40} color="#27272A" style={{ margin: "0 auto 0.875rem", display: "block" }} />
          <p style={{ color: "#71717A", marginBottom: "1.25rem" }}>
            No addresses saved yet
          </p>
          <button
            onClick={() => setShowForm(true)}
            style={{
              padding: "0.625rem 1.25rem",
              background: "#FFD700", color: "#0A0A0A",
              border: "none", borderRadius: "8px",
              fontWeight: 700, cursor: "pointer",
            }}
          >
            Add Your First Address
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {addresses.map((addr: any) => (
            <div
              key={addr.id}
              style={{
                background: "#111111",
                border: `1px solid ${addr.is_default ? "rgba(255,215,0,0.25)" : "#1F1F1F"}`,
                borderRadius: "12px",
                padding: "1.25rem",
                position: "relative",
              }}
            >
              {addr.is_default && (
                <span style={{
                  position: "absolute", top: "12px", right: "12px",
                  padding: "2px 8px",
                  background: "rgba(255,215,0,0.1)",
                  color: "#FFD700",
                  fontSize: "0.7rem", fontWeight: 700,
                  borderRadius: "4px",
                }}>
                  DEFAULT
                </span>
              )}

              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                <div style={{
                  width: "36px", height: "36px",
                  background: addr.is_default ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                  border: `1px solid ${addr.is_default ? "rgba(255,215,0,0.2)" : "#27272A"}`,
                  borderRadius: "8px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <MapPin size={16} color={addr.is_default ? "#FFD700" : "#71717A"} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.25rem" }}>
                    {addr.full_name}
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "#A1A1AA", lineHeight: 1.6 }}>
                    {addr.address_line1}
                    {addr.address_line2 && `, ${addr.address_line2}`}
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>
                    {addr.city}{addr.state_province ? `, ${addr.state_province}` : ""}, {addr.country}
                    {addr.postal_code ? ` - ${addr.postal_code}` : ""}
                  </p>
                  {addr.phone_number && (
                    <p style={{ fontSize: "0.8125rem", color: "#71717A", marginTop: "0.125rem" }}>
                      {addr.phone_number}
                    </p>
                  )}
                  <span style={{
                    display: "inline-block", marginTop: "0.5rem",
                    padding: "2px 8px",
                    background: "#1A1A1A",
                    color: "#71717A",
                    fontSize: "0.7rem", fontWeight: 600,
                    borderRadius: "4px", textTransform: "capitalize",
                  }}>
                    {addr.address_type}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", paddingTop: "0.875rem", borderTop: "1px solid #1A1A1A" }}>
                <button
                  onClick={() => handleEdit(addr)}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.375rem",
                    padding: "0.5rem 0.875rem",
                    background: "transparent",
                    border: "1px solid #27272A",
                    borderRadius: "6px",
                    fontSize: "0.8125rem", color: "#A1A1AA",
                    cursor: "pointer",
                  }}
                >
                  <Edit2 size={12} /> Edit
                </button>
                {!addr.is_default && (
                  <button
                    onClick={() => setDefault.mutate(addr.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.375rem",
                      padding: "0.5rem 0.875rem",
                      background: "transparent",
                      border: "1px solid rgba(255,215,0,0.2)",
                      borderRadius: "6px",
                      fontSize: "0.8125rem", color: "#FFD700",
                      cursor: "pointer",
                    }}
                  >
                    <Check size={12} /> Set Default
                  </button>
                )}
                <button
                  onClick={() => {
                    if (confirm("Remove this address?")) deleteAddress.mutate(addr.id);
                  }}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.375rem",
                    padding: "0.5rem 0.875rem",
                    background: "transparent",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "6px",
                    fontSize: "0.8125rem", color: "#EF4444",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .af-grid { grid-template-columns: 1fr 1fr; }
        @media (max-width: 480px) { .af-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

function AddrField({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
}