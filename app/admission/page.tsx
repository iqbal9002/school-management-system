"use client";
import { useState } from "react";

export default function Admission() {
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div className="container" style={{ textAlign: "center", paddingTop: "80px" }}>
        <div style={{ fontSize: "70px" }}>🎉</div>
        <h1>Application Submitted Successfully!</h1>
        <p style={{ marginTop: "10px", color: "#666" }}>Our team will contact you soon for admission confirmation.</p>
        <a href="/" className="btn" style={{ display: "inline-block", marginTop: "20px", textDecoration: "none", padding: "12px 24px" }}>Back to Home</a>
      </div>
    );
  }
  return (
    <div className="container">
      <div className="header">
        <h1>📝 Admission Form</h1>
        <p>Apply Online - Class Play to 10th</p>
        <div className="nav"><a href="/">🏠 Home</a><a href="/login">Login →</a></div>
      </div>
      <div className="card">
        <h2>Student Information</h2>
        <input placeholder="Student Full Name" style={{ width: "100%", padding: "13px", marginTop: "14px", borderRadius: "12px", border: "1px solid #ddd" }} />
        <input placeholder="Father / Guardian Name" style={{ width: "100%", padding: "13px", marginTop: "12px", borderRadius: "12px", border: "1px solid #ddd" }} />
        <div style={{ display: "flex", gap: "12px" }}>
          <input placeholder="Class - e.g. 10th" style={{ flex: 1, padding: "13px", marginTop: "12px", borderRadius: "12px", border: "1px solid #ddd" }} />
          <input placeholder="Age" style={{ flex: 1, padding: "13px", marginTop: "12px", borderRadius: "12px", border: "1px solid #ddd" }} />
        </div>
        <input placeholder="Phone Number - e.g. 0300-1234567" style={{ width: "100%", padding: "13px", marginTop: "12px", borderRadius: "12px", border: "1px solid #ddd" }} />
        <input placeholder="Address" style={{ width: "100%", padding: "13px", marginTop: "12px", borderRadius: "12px", border: "1px solid #ddd" }} />
        <button onClick={() => setDone(true)} className="btn" style={{ width: "100%", padding: "14px", marginTop: "18px", fontSize: "16px" }}>Submit Application →</button>
      </div>
    </div>
  );
}