"use client";
import { useState } from "react";
export default function Settings() {
  const [school, setSchool] = useState("Smart School Pro");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [principal, setPrincipal] = useState("");
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white", boxSizing: "border-box" };
  return (
    <div style={{ padding: 16, maxWidth: 700, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #334155, #64748b)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>⚙️</div>
        <h1 style={{ margin: "6px 0" }}>Settings</h1>
        <p style={{ margin: 0 }}>School Information</p>
      </div>
      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 13, fontWeight: "bold" }}>School Name</label>
        <input value={school} onChange={(e) => setSchool(e.target.value)} style={inputStyle} />
        <label style={{ fontSize: 13, fontWeight: "bold" }}>Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} placeholder="e.g. 0300-1234567" />
        <label style={{ fontSize: 13, fontWeight: "bold" }}>Address</label>
        <input value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} placeholder="School Address" />
        <label style={{ fontSize: 13, fontWeight: "bold" }}>Principal Name</label>
        <input value={principal} onChange={(e) => setPrincipal(e.target.value)} style={inputStyle} placeholder="Principal Name" />
        <button onClick={() => { localStorage.setItem("school_name", school); localStorage.setItem("school_phone", phone); localStorage.setItem("school_address", address); alert("Settings Saved!"); }} style={{ background: "#334155", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", cursor: "pointer", marginTop: 6 }}>Save Settings</button>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
        <a href="/dashboard" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Back to Dashboard</a>
      </div>
    </div>
  );
}