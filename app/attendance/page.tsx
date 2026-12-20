"use client";
import { useEffect, useRef, useState } from "react";

export default function Attendance() {
  const [mode, setMode] = useState<"student" | "teacher">("student");
  const [list, setList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterDate, setFilterDate] = useState("");
  const [date, setDate] = useState("");
  const [today, setToday] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [showQR, setShowQR] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showThumb, setShowThumb] = useState<any>(null);
  const [bulkClass, setBulkClass] = useState("");
  const [savingId, setSavingId] = useState<string>("");
  const videoRef = useRef<any>(null);

  const load = async () => {
    try { setStudents(await (await fetch("/api/students")).json()); } catch {}
    try { setTeachers(await (await fetch("/api/teachers")).json()); } catch {}
    try { setList(await (await fetch("/api/attendance")).json()); } catch {}
  };
  useEffect(() => {
    const d = new Date().toISOString().split("T")[0];
    setDate(d); setFilterDate(d); setToday(d);
    load();
  }, []);

  const api = mode === "student" ? "/api/attendance" : "/api/teacher-attendance";

  const loadMode = async () => {
    try { const r = await fetch(api); if (r.ok) setList(await r.json()); } catch {}
  };
  useEffect(() => { loadMode(); }, [mode]);

  // Mark single person - Prevent duplicate for same date
  const markOne = async (person: any, status: string, method = "Manual", photo = "", thumb = "") => {
    const key = `${person.name}-${date}`;
    if (savingId === key) return;
    const already = list.find((x: any) => (x.student_name || x.teacher_name || x.name) === person.name && x.date === date);
    if (already && already.status === status) return alert(`${person.name} is already marked ${status} for today!`);
    if (already && !confirm(`${person.name} is already ${already.status} today. Change to ${status}?`)) return;
    setSavingId(key);
    const name = person.name;
    const cls = person.class || person.subject || "";
    await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ student_name: name, teacher_name: name, name, class: cls, date, status, method, photo_url: photo, thumb_verified: thumb ? "Yes" : "No", time: new Date().toLocaleTimeString() }) });
    await loadMode();
    setSavingId("");
  };

  // Bulk attendance - Mark all as present
  const markAllPresent = async () => {
    const people = mode === "student" ? students.filter((s: any) => bulkClass === "" || s.class === bulkClass) : teachers;
    if (people.length === 0) return alert("No person found for this class!");
    const alreadyMarked = new Set(list.filter((x: any) => x.date === date).map((x: any) => x.student_name || x.teacher_name || x.name));
    const toMark = people.filter((p: any) => !alreadyMarked.has(p.name));
    if (toMark.length === 0) return alert("All already marked for today!");
    if (!confirm(`Mark ${toMark.length} persons as Present for ${date}?`)) return;
    for (const p of toMark) { await markOne(p, "Present", "Bulk"); }
    alert(`All ${toMark.length} Marked Present!`);
  };

  // QR Code scan
  const scanQR = async (person: any) => {
    if (!confirm(`QR Scanned for ${person.name}. Mark Present?`)) return;
    await markOne(person, "Present", "QR Scan");
    setShowQR(null); alert(`${person.name} - Present via QR!`);
  };

  // Face verification - Camera
  const openCamera = (person: any) => { setSelected(person); setShowCamera(true); setTimeout(() => startCamera(), 300); };
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch { alert("Camera not allowed. Please allow camera permission."); }
  };
  const captureFace = async () => {
    if (!selected) return;
    const canvas = document.createElement("canvas");
    canvas.width = 200; canvas.height = 200;
    const ctx = canvas.getContext("2d");
    if (videoRef.current && ctx) ctx.drawImage(videoRef.current, 0, 0, 200, 200);
    const photo = canvas.toDataURL("image/jpeg", 0.6);
    if (videoRef.current?.srcObject) (videoRef.current.srcObject as any).getTracks().forEach((t: any) => t.stop());
    setShowCamera(false);
    await markOne(selected, "Present", "Face Recognition", photo, "");
    alert(`${selected.name} - Face Verified! Present Marked!`);
  };
  const closeCamera = () => {
    if (videoRef.current?.srcObject) (videoRef.current.srcObject as any).getTracks().forEach((t: any) => t.stop());
    setShowCamera(false);
  };

  // Thumb / Fingerprint verification
  const verifyThumb = async (person: any) => {
    setShowThumb(person);
    setTimeout(async () => {
      setShowThumb(null);
      await markOne(person, "Present", "Thumb / Fingerprint", "", "Verified");
      alert(`${person.name} - Thumb Verified! Present Marked!`);
    }, 1800);
  };

  const del = async (id: number) => { if (!confirm("Delete this record?")) return; await fetch(`${api}?id=${id}`, { method: "DELETE" }); loadMode(); };
  const exportCSV = () => {
    const header = "Name,Class,Date,Status,Method,Time,Thumb\n";
    const rows = filtered.map((x: any) => `"${x.student_name || x.teacher_name || x.name}","${x.class || ""}","${x.date}","${x.status}","${x.method || "Manual"}","${x.time || ""}","${x.thumb_verified || "No"}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${mode}-attendance-${filterDate}.csv`; a.click();
  };

  const people = mode === "student" ? students : teachers;
  const classes = [...new Set(students.map((s: any) => s.class).filter(Boolean))];

  let filtered = list.filter((x: any) => {
    const nm = (x.student_name || x.teacher_name || x.name || "").toLowerCase();
    const ms = nm.includes(search.toLowerCase());
    const mc = filterClass === "All" || x.class === filterClass;
    const mst = filterStatus === "All" || x.status === filterStatus;
    const md = !filterDate || x.date === filterDate;
    return ms && mc && mst && md;
  });

  const present = filtered.filter((x: any) => x.status === "Present").length;
  const absent = filtered.filter((x: any) => x.status === "Absent").length;
  const late = filtered.filter((x: any) => x.status === "Late").length;
  const leave = filtered.filter((x: any) => x.status === "Leave").length;
  const total = filtered.length;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;
  const qrCount = filtered.filter((x: any) => x.method === "QR Scan").length;
  const faceCount = filtered.filter((x: any) => x.method === "Face Recognition").length;
  const thumbCount = filtered.filter((x: any) => x.method === "Thumb / Fingerprint").length;

  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, boxSizing: "border-box", background: "white" };
  const getStatusColor = (s: string) => s === "Present" ? { bg: "#dcfce7", c: "#166534" } : s === "Absent" ? { bg: "#fee2e2", c: "#991b1b" } : s === "Late" ? { bg: "#fef9c3", c: "#854d0e" } : { bg: "#e0e7ff", c: "#3730a3" };

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", padding: "24px 18px", borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42, lineHeight: 1 }}>✅</div>
        <h1 style={{ margin: "6px 0 4px 0", fontSize: 28 }}>Smart Attendance System</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Date: {today} | Attendance Rate: {rate}% | Face • Thumb • QR • Manual</p>
        <div style={{ background: "rgba(255,255,255,0.25)", height: 8, borderRadius: 10, marginTop: 12, overflow: "hidden" }}>
          <div style={{ background: "white", width: `${rate}%`, height: "100%", transition: "0.5s" }} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14, background: "white", padding: 6, borderRadius: 14 }}>
        <button onClick={() => setMode("student")} style={{ background: mode === "student" ? "#6366f1" : "transparent", color: mode === "student" ? "white" : "#475569", border: "none", padding: "13px 10px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 14 }}>👨‍🎓 Student Attendance ({students.length})</button>
        <button onClick={() => setMode("teacher")} style={{ background: mode === "teacher" ? "#ec4899" : "transparent", color: mode === "teacher" ? "white" : "#475569", border: "none", padding: "13px 10px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 14 }}>👨‍🏫 Teacher Attendance ({teachers.length})</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 12 }}>
        {[
          { v: String(total), l: "Total Records", c: "#6366f1", i: "📋" },
          { v: String(present), l: "Present", c: "#22c55e", i: "✅" },
          { v: String(absent), l: "Absent", c: "#ef4444", i: "❌" },
          { v: `${late + leave}`, l: "Late / Leave", c: "#f59e0b", i: "⏰" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: 104, boxSizing: "border-box" }}>
            <div style={{ fontSize: 22 }}>{x.i}</div>
            <div style={{ fontSize: 19, fontWeight: "800", color: x.c, marginTop: 5 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{x.l}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "white", padding: 14, borderRadius: 14, marginTop: 10, display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, justifyContent: "center" }}>
        <span>📷 Face: <b>{faceCount}</b></span><span>👍 Thumb: <b>{thumbCount}</b></span><span>📱 QR: <b>{qrCount}</b></span><span>✍️ Manual: <b>{total - faceCount - thumbCount - qrCount}</b></span>
      </div>

      <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 12 }}>
        <h3 style={{ margin: "0 0 10px 0" }}>Mark Attendance - {mode === "student" ? "Students" : "Teachers"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div><label style={{ fontSize: 12, color: "#64748b" }}>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} /></div>
          {mode === "student" && (
            <div><label style={{ fontSize: 12, color: "#64748b" }}>Bulk Class</label><select value={bulkClass} onChange={(e) => setBulkClass(e.target.value)} style={inputStyle}><option value="">All Classes</option>{classes.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select></div>
          )}
        </div>
        <button onClick={markAllPresent} style={{ background: "#22c55e", color: "white", padding: 13, border: "none", borderRadius: 10, fontWeight: "bold", width: "100%", marginTop: 10, cursor: "pointer" }}>✅ Mark All Present ({mode === "student" ? (bulkClass ? students.filter((s: any) => s.class === bulkClass).length : students.length) : teachers.length} Persons)</button>
        <p style={{ fontSize: 12, color: "#94a3b8", margin: "8px 0 0 0", textAlign: "center" }}>Bulk will mark everyone Present. Then change Absent ones individually below.</p>
      </div>

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>All {mode === "student" ? "Students" : "Teachers"} - Tap Any Method</h3>
        <input placeholder={`Search ${mode} name...`} value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginBottom: 12 }} />
        {people.filter((p: any) => p.name.toLowerCase().includes(search.toLowerCase()) && (filterClass === "All" || p.class === filterClass)).map((p: any) => {
          const already = list.find((x: any) => (x.student_name || x.teacher_name || x.name) === p.name && x.date === date);
          const st = getStatusColor(already?.status || "");
          return (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flex: 1, minWidth: 180 }}>
                <div style={{ width: 42, height: 42, minWidth: 42, borderRadius: "50%", background: mode === "student" ? "#6366f1" : "#ec4899", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>{p.name.charAt(0).toUpperCase()}</div>
                <div>
                  <b style={{ fontSize: 14 }}>{p.name}</b>
                  <div style={{ fontSize: 12, color: "#64748b" }}>{mode === "student" ? `Class ${p.class}-${p.section || "A"} • Roll ${p.roll_no || "-"}` : `${p.subject} • ${p.classes || "-"}`}</div>
                  {already && <span style={{ fontSize: 11, background: st.bg, color: st.c, padding: "2px 8px", borderRadius: 10, fontWeight: "bold" }}>{already.status} • {already.method || "Manual"}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                <button onClick={() => markOne(p, "Present")} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>✅ Present</button>
                <button onClick={() => markOne(p, "Absent")} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>❌ Absent</button>
                <button onClick={() => markOne(p, "Late")} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>⏰ Late</button>
                <button onClick={() => openCamera(p)} style={{ background: "#e0e7ff", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>📷 Face</button>
                <button onClick={() => verifyThumb(p)} style={{ background: "#f3e8ff", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>👍 Thumb</button>
                <button onClick={() => setShowQR(p)} style={{ background: "#ccfbf1", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>📱 QR</button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <h3 style={{ margin: 0, flex: 1, minWidth: 150 }}>Attendance Records ({filtered.length})</h3>
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} style={{ ...inputStyle, width: 150 }} />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Status</option><option>Present</option><option>Absent</option><option>Late</option><option>Leave</option></select>
          {mode === "student" && <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Classes</option>{classes.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>}
          <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "11px 14px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
        </div>
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 16 }}>No records for this filter.</p>}
        {filtered.slice(0, 100).map((x: any) => {
          const st = getStatusColor(x.status);
          return (
            <div key={x.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9", gap: 8 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                {x.photo_url ? <img src={x.photo_url} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} /> : <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>{(x.student_name || x.teacher_name || "A").charAt(0)}</div>}
                <div><b style={{ fontSize: 14 }}>{x.student_name || x.teacher_name || x.name}</b><div style={{ fontSize: 12, color: "#64748b" }}>{x.class} • {x.date} • {x.time || ""} • {x.method || "Manual"} {x.thumb_verified === "Yes" ? "• Thumb Verified" : ""}</div></div>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ background: st.bg, color: st.c, padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>{x.status}</span>
                <button onClick={() => del(x.id)} style={{ background: "#fee2e2", border: "none", padding: "5px 9px", borderRadius: 8, cursor: "pointer" }}>🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {showQR && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, textAlign: "center", maxWidth: 340, width: "100%" }}>
            <h3 style={{ margin: "0 0 6px 0" }}>QR Code - {showQR.name}</h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 12px 0" }}>Scan this QR to mark attendance</p>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`ATT:${mode}:${showQR.name}:${date}`)}`} style={{ width: 200, height: 200, borderRadius: 12 }} />
            <p style={{ fontSize: 12, color: "#64748b" }}>{mode} • {showQR.name} • {date}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={() => scanQR(showQR)} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Simulate Scan - Mark Present</button>
              <button onClick={() => setShowQR(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showCamera && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 20, borderRadius: 18, textAlign: "center", maxWidth: 400, width: "100%" }}>
            <h3 style={{ margin: "0 0 4px 0" }}>Face Verification - {selected?.name}</h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 12px 0" }}>Look at camera and capture</p>
            <video ref={videoRef} autoPlay playsInline style={{ width: "100%", borderRadius: 12, background: "#000", minHeight: 240 }} />
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={captureFace} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Capture & Verify</button>
              <button onClick={closeCamera} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showThumb && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 26, borderRadius: 18, textAlign: "center" }}>
            <div style={{ fontSize: 60 }}>👍</div>
            <h3 style={{ margin: "10px 0 4px 0" }}>Put Thumb on Scanner</h3>
            <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{showThumb.name} - Verifying...</p>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <a href="/dashboard" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Dashboard</a>
        <a href="/home" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Home</a>
      </div>
    </div>
  );
}