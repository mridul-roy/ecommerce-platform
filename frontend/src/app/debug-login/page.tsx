// frontend/src/app/debug-login/page.tsx
// TEMPORARY DEBUG PAGE - Delete after fixing login
// Visit: http://localhost:3000/debug-login
"use client";

import { useState } from "react";

export default function DebugLoginPage() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const testLogin = async () => {
    setResult(null);
    setError(null);
    try {
      const res = await fetch("http://localhost:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      setResult({ status: res.status, data });
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: "2rem", background: "#0A0A0A", minHeight: "100vh", color: "#fff" }}>
      <h1 style={{ marginBottom: "1rem", color: "#FFD700" }}>Login API Debug</h1>
      <p style={{ color: "#71717A", marginBottom: "1.5rem" }}>
        Use this to see the exact response from your Django login endpoint
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: "400px" }}>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          style={{ padding: "0.75rem", background: "#111", border: "1px solid #27272A", borderRadius: "8px", color: "#fff" }}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          style={{ padding: "0.75rem", background: "#111", border: "1px solid #27272A", borderRadius: "8px", color: "#fff" }}
        />
        <button
          onClick={testLogin}
          style={{ padding: "0.75rem", background: "#FFD700", color: "#000", borderRadius: "8px", fontWeight: 700, cursor: "pointer", border: "none" }}
        >
          Test Login API
        </button>
      </div>

      {result && (
        <div style={{ marginTop: "1.5rem" }}>
          <p style={{ color: result.status === 200 ? "#22C55E" : "#EF4444", marginBottom: "0.5rem" }}>
            Status: {result.status}
          </p>
          <pre style={{
            background: "#111", border: "1px solid #27272A", borderRadius: "8px",
            padding: "1rem", overflow: "auto",
            fontSize: "0.8125rem", color: "#A1A1AA", maxHeight: "400px",
          }}>
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}

      {error && (
        <div style={{ marginTop: "1.5rem", color: "#EF4444" }}>
          Error: {error}
        </div>
      )}
    </div>
  );
}