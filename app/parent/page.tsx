"use client";
import { useEffect, useState } from "react";
export default function Parent() {
  const [students, setStudents] = useState<any[]>([]); const [fees, setFees] = useState<any[]>([]); const [att, setAtt] = useState<any[]>([]); const [name, setName] = useState("");
  useEffect(() => { const load = async () => { setStudents(await (await fetch("/api/students")).json()); setFees(await (await fetch("/api/fees")).json()); setAtt(await (await fetch("/api/attendance")).json()); }; load(); }, []);
  const child = students.find((s: any) => s.name.toLowerCase() === name.toLowerCase());
  const myFees = fees.filter((f: any) => f.student_name.toLowerCase() === name.toLowerCase());
  const myAtt = att.filter((a: any) => a.student_name.toLowerCase() === name.toLowerCase());
  const present = myAtt.filter((x: any) => x.status === "Present").length;
  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto", fontFamily: "sans-serif", background: "#f8f9ff", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #43e97b, #38f9d7)", color: "white", padding: "25px 20px", borderRadius: 20, textAlign: "center" }}><div style={{ fontSize: 45 }}>👪</div><h1 style={{ margin: "5px 0" }}>Parent Portal</h1><p style={{ margin: 0, opacity: 0.9 }}>Check your child progress live</p></div>
      <div style={{ background: "white", padding: 20, borderRadius: 18, marginTop: 15, boxShadow: "0 8px 25px rgba(0,0,0,0.08)" }}>
        <h3 style={{ marginTop: 0 }}>🔍 Enter Your Child Name</h3>
        <div style={{ display: "flex", gap: 10 }}><input placeholder="e.g. Muhammad" value={name} onChange={e => setName(e.target.value)} style={{ flex: 1, padding: 13, borderRadius: 10, border: "1px solid #e0e0e0" }} /><button onClick={() => { if (!child) alert("Student not found! Please check name."); }} style={{ background: "#43e97b", color: "white", border: "none", padding: "0 20px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Search</button></div>
        <p style={{ fontSize: 13, color: "#888" }}>Tip: Type exact name as in school record. Try: {students.slice(0, 3).map((s: any) => s.name).join(", ")}</p>
      </div>
      {child && (
        <div style={{ marginTop: 15 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <div style={{ background: "white", padding: 15, borderRadius: 15, textAlign: "center" }}><div style={{ fontSize: 26, fontWeight: "bold", color: "#667eea" }}>{myAtt.length}</div><div style={{ fontSize: 13, color: "#666" }}>Total Attendance</div></div>
            <div style={{ background: "white", padding: 15, borderRadius: 15, textAlign: "center" }}><div style={{ fontSize: 26, fontWeight: "bold", color: "#43e97b" }}>{present}</div><div style={{ fontSize: 13, color: "#666" }}>Present Days</div></div>
            <div style={{ background: "white", padding: 15, borderRadius: 15, textAlign: "center" }}><div style={{ fontSize: 26, fontWeight: "bold", color: "#a8c0ff" }}>Rs. {myFees.reduce((a: any, b: any) => a + (b.amount || 0), 0)}</div><div style={{ fontSize: 13, color: "#666" }}>Fees Paid</div></div>
          </div>
          <div style={{ background: "white", padding: 20, borderRadius: 18, marginTop: 15 }}><h3>👨‍🎓 {child.name} - Class {child.class}</h3><p>Father: {child.father_name} | Phone: {child.phone}</p><h4>✅ Attendance History</h4>{myAtt.length === 0 ? <p style={{ color: "#999" }}>No attendance yet.</p> : myAtt.map((a: any) => <div key={a.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" }}><span>{a.date}</span><span style={{ background: a.status === "Present" ? "#e8f5e9" : "#ffebee", padding: "3px 10px", borderRadius: 20, fontSize: 12 }}>{a.status}</span></div>)}<h4 style={{ marginTop: 15 }}>💰 Fee History</h4>{myFees.length === 0 ? <p style={{ color: "#999" }}>No fee record yet.</p> : myFees.map((f: any) => <div key={f.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" }}><span>{f.student_name}</span><span>Rs. {f.amount} - {f.status}</span></div>)}</div>
        </div>
      )}
      <a href="/home" style={{ display: "block", textAlign: "center", marginTop: 20, fontWeight: "bold" }}>← Back to Home</a>
    </div>
  );
}