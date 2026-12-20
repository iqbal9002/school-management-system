"use client";
import { useEffect, useState } from "react";

export default function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [att, setAtt] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterGender, setFilterGender] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [viewStudent, setViewStudent] = useState<any>(null);

  const [name, setName] = useState("");
  const [cls, setCls] = useState("");
  const [section, setSection] = useState("A");
  const [father, setFather] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [blood, setBlood] = useState("");
  const [roll, setRoll] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [admissionDate, setAdmissionDate] = useState("");
  const [status, setStatus] = useState("Active");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const load = async () => {
    try { setStudents(await (await fetch("/api/students")).json()); } catch {}
    try { setFees(await (await fetch("/api/fees")).json()); } catch {}
    try { setAtt(await (await fetch("/api/attendance")).json()); } catch {}
  };
  useEffect(() => { setAdmissionDate(new Date().toISOString().split("T")[0]); load(); }, []);

  const resetForm = () => {
    setName(""); setCls(""); setSection("A"); setFather(""); setPhone(""); setAddress(""); setGender("Male"); setDob(""); setBlood(""); setRoll(""); setAdmissionNo(""); setStatus("Active"); setGuardianPhone(""); setEditId(null);
  };

  const save = async () => {
    if (!name.trim()) return alert("Please enter student name!");
    if (!cls.trim()) return alert("Please enter class!");
    if (loading) return; setLoading(true);
    const data = { name: name.trim(), class: cls.trim(), section, father_name: father.trim(), phone: phone.trim(), address: address.trim(), gender, dob, blood_group: blood, roll_no: roll, admission_no: admissionNo || `ADM-${Date.now().toString().slice(-5)}`, admission_date: admissionDate, status, guardian_phone: guardianPhone };
    if (editId) {
      await fetch("/api/students", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
      alert("Student Updated Successfully!");
    } else {
      await fetch("/api/students", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      alert("Student Added Successfully!");
    }
    resetForm(); await load(); setLoading(false);
  };

  const startEdit = (s: any) => {
    setEditId(s.id); setName(s.name); setCls(s.class); setSection(s.section || "A"); setFather(s.father_name || ""); setPhone(s.phone || ""); setAddress(s.address || ""); setGender(s.gender || "Male"); setDob(s.dob || ""); setBlood(s.blood_group || ""); setRoll(s.roll_no || ""); setAdmissionNo(s.admission_no || ""); setAdmissionDate(s.admission_date || ""); setStatus(s.status || "Active"); setGuardianPhone(s.guardian_phone || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id: number, n: string) => {
    if (!confirm(`Delete ${n}?`)) return;
    await fetch(`/api/students?id=${id}`, { method: "DELETE" }); await load();
  };

  const promote = async (s: any) => {
    const newClass = prompt(`Promote ${s.name} from Class ${s.class} to:`, s.class);
    if (!newClass) return;
    await fetch("/api/students", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id, ...s, class: newClass }) });
    await load(); alert(`${s.name} promoted to Class ${newClass}!`);
  };

  const changeStatus = async (s: any) => {
    const newStatus = s.status === "Active" ? "Left" : "Active";
    if (!confirm(`Change ${s.name} status to ${newStatus}?`)) return;
    await fetch("/api/students", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id, ...s, status: newStatus }) });
    await load();
  };

  const exportCSV = () => {
    const header = "AdmissionNo,RollNo,Name,Class,Section,Father,Phone,GuardianPhone,Gender,DOB,BloodGroup,Address,AdmissionDate,Status\n";
    const rows = filtered.map((s: any) => `"${s.admission_no || ""}","${s.roll_no || ""}","${s.name}","${s.class}","${s.section || ""}","${s.father_name || ""}","${s.phone || ""}","${s.guardian_phone || ""}","${s.gender || ""}","${s.dob || ""}","${s.blood_group || ""}","${s.address || ""}","${s.admission_date || ""}","${s.status || ""}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "students.csv"; a.click();
  };

  const printID = (s: any) => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>ID Card - ${s.name}</title></head><body style="font-family:sans-serif;text-align:center;padding:20px"><div style="border:3px solid #22c55e;border-radius:15px;padding:20px;max-width:320px;margin:0 auto"><h2>Smart School Pro</h2><div style="width:80px;height:80px;border-radius:50%;background:#22c55e;color:white;display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto">${s.name.charAt(0)}</div><h2>${s.name}</h2><p>Class: ${s.class} - Section ${s.section || "A"}</p><p>Roll No: ${s.roll_no || "-"} | Adm No: ${s.admission_no || "-"}</p><p>Father: ${s.father_name || "-"}</p><p>Phone: ${s.phone || "-"}</p><p>Blood: ${s.blood_group || "-"}</p><p style="font-size:12px;color:#888">Student ID Card</p></div><script>window.print()</script></body></html>`);
    w.document.close();
  };

  const getAge = (dobStr: string) => {
    if (!dobStr) return "-";
    const age = Math.floor((new Date().getTime() - new Date(dobStr).getTime()) / (1000 * 60 * 60 * 24 * 365));
    return age + " Years";
  };

  const classes = [...new Set(students.map((s: any) => s.class).filter(Boolean))];
  const active = students.filter((s: any) => (s.status || "Active") === "Active").length;
  const left = students.filter((s: any) => s.status === "Left").length;
  const male = students.filter((s: any) => (s.gender || "Male") === "Male").length;
  const female = students.filter((s: any) => s.gender === "Female").length;

  let filtered = students.filter((s: any) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || (s.father_name || "").toLowerCase().includes(search.toLowerCase()) || (s.phone || "").includes(search) || (s.admission_no || "").toLowerCase().includes(search.toLowerCase()) || (s.roll_no || "").toLowerCase().includes(search.toLowerCase());
    const matchClass = filterClass === "All" || s.class === filterClass;
    const matchStatus = filterStatus === "All" || (s.status || "Active") === filterStatus;
    const matchGender = filterGender === "All" || (s.gender || "Male") === filterGender;
    return matchSearch && matchClass && matchStatus && matchGender;
  });
  if (sortBy === "name") filtered = [...filtered].sort((a: any, b: any) => a.name.localeCompare(b.name));
  if (sortBy === "class") filtered = [...filtered].sort((a: any, b: any) => (a.class || "").localeCompare(b.class || ""));
  if (sortBy === "new") filtered = [...filtered].sort((a: any, b: any) => b.id - a.id);

  const getStudentFees = (n: string) => fees.filter((f: any) => f.student_name === n);
  const getStudentAtt = (n: string) => att.filter((a: any) => a.student_name === n);
  const getPresent = (n: string) => getStudentAtt(n).filter((x: any) => x.status === "Present").length;
  const getAttPct = (n: string) => { const total = getStudentAtt(n).length; if (!total) return 0; return Math.round((getPresent(n) / total) * 100); };

  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, boxSizing: "border-box", background: "white" };

  return (
    <div style={{ padding: 16, maxWidth: 980, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #22c55e, #14b8a6)", color: "white", padding: "26px 18px", borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 44, lineHeight: 1 }}>👨‍🎓</div>
        <h1 style={{ margin: "6px 0 4px 0", fontSize: 28, lineHeight: 1.2 }}>Student Management System</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Manage student records, admissions and profiles</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        {[
          { v: String(students.length), l: "Total Students", c: "#22c55e", i: "👨‍🎓" },
          { v: String(active), l: "Active", c: "#6366f1", i: "✅" },
          { v: String(left), l: "Left", c: "#ef4444", i: "🚪" },
          { v: `${male} / ${female}`, l: "Male / Female", c: "#ec4899", i: "👫" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: 104, boxSizing: "border-box", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 22, lineHeight: 1 }}>{x.i}</div>
            <div style={{ fontSize: 19, fontWeight: "800", color: x.c, marginTop: 5 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{x.l}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
        <h3 style={{ margin: "0 0 12px 0", fontSize: 17 }}>{editId ? "Edit Student" : "New Admission"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Student Name *" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          <input placeholder="Class" value={cls} onChange={(e) => setCls(e.target.value)} style={inputStyle} />
          <select value={section} onChange={(e) => setSection(e.target.value)} style={inputStyle}><option value="A">Section A</option><option value="B">Section B</option><option value="C">Section C</option></select>
          <input placeholder="Roll No" value={roll} onChange={(e) => setRoll(e.target.value)} style={inputStyle} />
          <input placeholder="Admission No" value={admissionNo} onChange={(e) => setAdmissionNo(e.target.value)} style={inputStyle} />
          <div><label style={{ fontSize: 12, color: "#64748b" }}>Admission Date</label><input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} style={inputStyle} /></div>
          <input placeholder="Father Name" value={father} onChange={(e) => setFather(e.target.value)} style={inputStyle} />
          <input placeholder="Father Phone" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
          <input placeholder="Guardian Phone" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} style={inputStyle} />
          <select value={gender} onChange={(e) => setGender(e.target.value)} style={inputStyle}><option>Male</option><option>Female</option></select>
          <div><label style={{ fontSize: 12, color: "#64748b" }}>Date of Birth</label><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={inputStyle} /></div>
          <select value={blood} onChange={(e) => setBlood(e.target.value)} style={inputStyle}><option value="">Blood Group</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}><option>Active</option><option>Left</option><option>Alumni</option></select>
          <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={save} disabled={loading} style={{ background: editId ? "#f59e0b" : "#22c55e", color: "white", padding: "14px 18px", border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", cursor: "pointer", fontSize: 15, flex: 1 }}>{loading ? "Saving..." : editId ? "Update Student" : "Add Student"}</button>
          {editId && <button onClick={resetForm} style={{ background: "#e5e7eb", border: "none", padding: "0 20px", borderRadius: 12, fontWeight: "bold", cursor: "pointer" }}>Cancel</button>}
        </div>
      </div>

      <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Search Name / Father / Phone / Adm No / Roll No..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 180 }} />
        <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Classes</option>{classes.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Status</option><option>Active</option><option>Left</option><option>Alumni</option></select>
        <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Gender</option><option>Male</option><option>Female</option></select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ ...inputStyle, width: 140 }}><option value="name">Sort: Name</option><option value="class">Sort: Class</option><option value="new">Sort: Newest</option></select>
        <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
      </div>

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>All Students ({filtered.length})</h3>
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 20 }}>No students found.</p>}
        {filtered.map((s: any) => (
          <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 8 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1 }}>
              <div style={{ width: 48, height: 48, minWidth: 48, borderRadius: "50%", background: s.gender === "Female" ? "#ec4899" : "#22c55e", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>{s.name.charAt(0).toUpperCase()}</div>
              <div>
                <b style={{ fontSize: 15 }}>{s.name} <span style={{ fontSize: 11, background: (s.status || "Active") === "Active" ? "#dcfce7" : "#fee2e2", padding: "2px 8px", borderRadius: 10 }}>{s.status || "Active"}</span></b>
                <div style={{ fontSize: 12, color: "#64748b" }}>Class {s.class}-{s.section || "A"} • Roll: {s.roll_no || "-"} • Adm: {s.admission_no || "-"} • Father: {s.father_name || "-"}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>Attendance: {getAttPct(s.name)}% • Fees: Rs. {getStudentFees(s.name).reduce((a: any, b: any) => a + (b.amount || 0), 0)} • Age: {getAge(s.dob)} • {s.blood_group || "-"}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button onClick={() => setViewStudent(s)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>View</button>
              <button onClick={() => startEdit(s)} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Edit</button>
              <button onClick={() => promote(s)} style={{ background: "#e0e7ff", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Promote</button>
              <button onClick={() => printID(s)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>ID Card</button>
              <button onClick={() => del(s.id, s.name)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {viewStudent && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#22c55e", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: "bold", margin: "0 auto" }}>{viewStudent.name.charAt(0).toUpperCase()}</div>
              <h2 style={{ margin: "10px 0 4px 0" }}>{viewStudent.name}</h2>
              <p style={{ margin: 0, color: "#64748b" }}>Class {viewStudent.class}-{viewStudent.section || "A"} • Roll {viewStudent.roll_no || "-"} • {viewStudent.status || "Active"}</p>
            </div>
            <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, marginTop: 14, fontSize: 14, lineHeight: 1.9 }}>
              <div><b>Admission No:</b> {viewStudent.admission_no || "-"}</div>
              <div><b>Admission Date:</b> {viewStudent.admission_date || "-"}</div>
              <div><b>Father Name:</b> {viewStudent.father_name || "-"}</div>
              <div><b>Phone:</b> {viewStudent.phone || "-"}</div>
              <div><b>Guardian Phone:</b> {viewStudent.guardian_phone || "-"}</div>
              <div><b>Gender:</b> {viewStudent.gender || "-"}</div>
              <div><b>Date of Birth:</b> {viewStudent.dob || "-"} ({getAge(viewStudent.dob)})</div>
              <div><b>Blood Group:</b> {viewStudent.blood_group || "-"}</div>
              <div><b>Address:</b> {viewStudent.address || "-"}</div>
              <div><b>Status:</b> {viewStudent.status || "Active"}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              <div style={{ background: "#dcfce7", padding: 12, borderRadius: 12, textAlign: "center" }}><b>{getAttPct(viewStudent.name)}%</b><div style={{ fontSize: 11 }}>Attendance</div></div>
              <div style={{ background: "#dbeafe", padding: 12, borderRadius: 12, textAlign: "center" }}><b>Rs. {getStudentFees(viewStudent.name).reduce((a: any, b: any) => a + (b.amount || 0), 0)}</b><div style={{ fontSize: 11 }}>Total Fees</div></div>
              <div style={{ background: "#fef9c3", padding: 12, borderRadius: 12, textAlign: "center" }}><b>{getStudentAtt(viewStudent.name).length}</b><div style={{ fontSize: 11 }}>Total Days</div></div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={() => { const s = viewStudent; setViewStudent(null); startEdit(s); }} style={{ background: "#f59e0b", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Edit</button>
              <button onClick={() => printID(viewStudent)} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Print ID</button>
              <button onClick={() => setViewStudent(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Close</button>
            </div>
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