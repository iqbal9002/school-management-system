"use client";
import { useEffect, useState } from "react";

export default function Fees() {
  const [tab, setTab] = useState<"collect" | "structure" | "defaulters" | "report">("collect");
  const [list, setList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [structures, setStructures] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterMonth, setFilterMonth] = useState("All");
  const [filterDate, setFilterDate] = useState("");
  const [viewFee, setViewFee] = useState<any>(null);
  const [viewHistory, setViewHistory] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("2026");
  const [totalFee, setTotalFee] = useState("");
  const [discount, setDiscount] = useState("0");
  const [fine, setFine] = useState("0");
  const [paid, setPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("Unpaid");
  const [remarks, setRemarks] = useState("");
  const [receiptNo, setReceiptNo] = useState("");

  // Fee Structure Form
  const [sClass, setSClass] = useState("");
  const [sTuition, setSTuition] = useState("");
  const [sExam, setSExam] = useState("0");
  const [sTransport, setSTransport] = useState("0");
  const [sOther, setSOther] = useState("0");

  const load = async () => {
    try { setList(await (await fetch("/api/fees")).json()); } catch {}
    try { setStudents(await (await fetch("/api/students")).json()); } catch {}
    try { setStructures(await (await fetch("/api/fee-structure")).json()); } catch {}
  };
  useEffect(() => {
    const d = new Date();
    setDate(d.toISOString().split("T")[0]);
    setMonth(d.toLocaleString("en-US", { month: "long" }));
    setYear(String(d.getFullYear()));
    setReceiptNo(`R-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`);
    load();
  }, []);

  const selectStudent = (name: string) => {
    setStudentName(name);
    const s: any = students.find((x: any) => x.name === name);
    if (s) {
      setStudentClass(s.class || "");
      // Auto load fee from structure + previous due
      const st: any = structures.find((x: any) => x.class === s.class);
      if (st) setTotalFee(String((st.tuition || 0) + (st.exam || 0) + (st.transport || 0) + (st.other || 0)));
      const prevDue = list.filter((f: any) => f.student_name === name && f.status !== "Paid").reduce((a: any, b: any) => a + (b.due_amount || 0), 0);
      if (prevDue > 0) { setFine(String(prevDue)); setRemarks(`Previous Due: Rs. ${prevDue} added as Fine / Arrears`); }
    }
  };

  const calcDue = () => {
    const total = parseInt(totalFee || "0");
    const disc = parseInt(discount || "0");
    const fn = parseInt(fine || "0");
    const pd = parseInt(paid || "0");
    const payable = total - disc + fn;
    return { payable, due: payable - pd };
  };
  const { payable, due } = calcDue();
  const resetForm = () => { setStudentName(""); setStudentClass(""); setTotalFee(""); setDiscount("0"); setFine("0"); setPaid(""); setPaymentMethod("Cash"); setStatus("Unpaid"); setRemarks(""); setEditId(null); setReceiptNo(`R-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`); };

  const save = async () => {
  if (!studentName.trim()) return alert("Please select student!");
  if (!totalFee) return alert("Please enter total fee!");
  if (saving) return; setSaving(true);
  const data = { student_name: studentName.trim(), class: studentClass, month, year, total_fee: parseInt(totalFee || "0"), discount: parseInt(discount || "0"), fine: parseInt(fine || "0"), payable, paid_amount: parseInt(paid || "0"), due_amount: due, payment_method: paymentMethod, date, status, remarks, receipt_no: receiptNo };
  try {
    if (editId) {
      await fetch("/api/fees", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
      alert("Fee Updated Successfully!");
    } else {
      const res = await fetch("/api/fees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const text = await res.text();
      const j = text ? JSON.parse(text) : { ok: false };
      if (j.duplicate) { alert("Fee already exists for this student, month and year!"); setSaving(false); return; }
      if (!j.ok) { alert("Error: " + (j.error || "Please run SQL in Neon first!")); setSaving(false); return; }
      alert("Fee Added Successfully!");
    }
  } catch (e: any) { alert("Server Error. Please run SQL in Neon first, then restart server."); }
  resetForm(); await load(); setSaving(false);
};

  const startEdit = (f: any) => { setEditId(f.id); setStudentName(f.student_name); setStudentClass(f.class || ""); setMonth(f.month || ""); setYear(f.year || "2026"); setTotalFee(String(f.total_fee || "")); setDiscount(String(f.discount || 0)); setFine(String(f.fine || 0)); setPaid(String(f.paid_amount || "")); setPaymentMethod(f.payment_method || "Cash"); setDate(f.date || ""); setStatus(f.status || "Unpaid"); setRemarks(f.remarks || ""); setReceiptNo(f.receipt_no || ""); setTab("collect"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const markPaid = async (f: any) => {
  if (!confirm(`Mark ${f.student_name} fee as Fully Paid?`)) return;
  try {
    const res = await fetch("/api/fees", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: f.id, student_name: f.student_name, class: f.class, month: f.month, year: f.year, total_fee: f.total_fee, discount: f.discount || 0, fine: f.fine || 0, payable: f.payable, paid_amount: f.payable, due_amount: 0, payment_method: f.payment_method || "Cash", date: f.date, status: "Paid", remarks: f.remarks || "", receipt_no: f.receipt_no || "" }) });
    const text = await res.text();
    const j = text ? JSON.parse(text) : { ok: false };
    if (!j.ok) { alert("Error: " + (j.error || "Please run SQL in Neon first!")); return; }
    alert("Marked as Paid!");
    await load();
  } catch (e: any) { alert("Server Error. Please run SQL in Neon first, then restart server."); }
};
  const del = async (id: number, n: string) => { if (!confirm(`Delete fee record of ${n}?`)) return; await fetch(`/api/fees?id=${id}`, { method: "DELETE" }); await load(); };

  // Save Fee Structure
  const saveStructure = async () => {
    if (!sClass) return alert("Please select class!");
    const total = parseInt(sTuition || "0") + parseInt(sExam || "0") + parseInt(sTransport || "0") + parseInt(sOther || "0");
    await fetch("/api/fee-structure", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ class: sClass, tuition: parseInt(sTuition || "0"), exam: parseInt(sExam || "0"), transport: parseInt(sTransport || "0"), other: parseInt(sOther || "0"), total }) });
    setSClass(""); setSTuition(""); setSExam("0"); setSTransport("0"); setSOther("0"); await load(); alert("Fee Structure Saved!");
  };
  const delStructure = async (id: number) => { if (!confirm("Delete this structure?")) return; await fetch(`/api/fee-structure?id=${id}`, { method: "DELETE" }); await load(); };

  // WhatsApp Reminder
  const sendWhatsApp = (f: any) => {
    const s: any = students.find((x: any) => x.name === f.student_name);
    const phone = s?.guardian_phone || s?.phone || "";
    const msg = `Dear Parent, Fee Reminder - ${f.student_name} (Class ${f.class}) - ${f.month} ${f.year} - Payable Rs. ${f.payable}, Paid Rs. ${f.paid_amount}, Due Rs. ${f.due_amount}. Please pay as soon as possible. - Smart School Pro`;
    if (phone) window.open(`https://wa.me/92${phone.replace(/^0/, "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(msg)}`, "_blank");
    else { navigator.clipboard.writeText(msg); alert("Phone not found. Message copied. Paste in WhatsApp."); }
  };

  // Print Receipt + Challan
  const printReceipt = (f: any) => {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><title>Receipt ${f.receipt_no || ""}</title></head><body style="font-family:sans-serif;padding:20px"><div style="border:2px solid #22c55e;border-radius:12px;padding:20px;max-width:420px;margin:0 auto"><h2 style="text-align:center;margin:0">Smart School Pro</h2><p style="text-align:center;color:#666;font-size:13px">Fee Receipt • Receipt No: ${f.receipt_no || "-"}</p><hr><p><b>Student:</b> ${f.student_name}</p><p><b>Class:</b> ${f.class}</p><p><b>Month:</b> ${f.month} ${f.year}</p><p><b>Date:</b> ${f.date} • <b>Method:</b> ${f.payment_method}</p><hr><p>Total Fee: Rs. ${f.total_fee}</p><p>Discount: - Rs. ${f.discount || 0}</p><p>Fine / Arrears: + Rs. ${f.fine || 0}</p><p><b>Payable: Rs. ${f.payable}</b></p><p>Paid: Rs. ${f.paid_amount}</p><p><b>Due: Rs. ${f.due_amount}</b></p><p><b>Status: ${f.status}</b></p><p>Remarks: ${f.remarks || "-"}</p><hr><div style="display:flex;justify-content:space-between;margin-top:30px;font-size:12px"><span>Accountant Sign</span><span>Principal Sign</span></div><p style="text-align:center;font-size:12px;color:#888;margin-top:20px">Thank You • Keep this receipt safe</p></div><script>window.print()</script></body></html>`);
    w.document.close();
  };
  const printChallan = (f: any) => {
    const w = window.open("", "_blank"); if (!w) return;
    let html = `<html><head><title>Challan - ${f.student_name}</title></head><body style="font-family:sans-serif;padding:10px">`;
    ["Bank Copy", "School Copy", "Student Copy"].forEach((copy) => {
      html += `<div style="border:2px solid #000;padding:14px;margin-bottom:14px;max-width:600px"><h3 style="text-align:center;margin:0">Smart School Pro - Fee Challan (${copy})</h3><p style="font-size:13px">Student: <b>${f.student_name}</b> | Class: ${f.class} | Month: ${f.month} ${f.year} | Receipt: ${f.receipt_no || "-"}</p><p style="font-size:13px">Total: Rs. ${f.total_fee} | Discount: Rs. ${f.discount || 0} | Fine: Rs. ${f.fine || 0} | <b>Payable: Rs. ${f.payable}</b> | Due: Rs. ${f.due_amount}</p><p style="font-size:12px">Bank: ___________ | Account: ___________ | Date: ___________ | Signature: ___________</p></div>`;
    });
    html += `<script>window.print()</script></body></html>`;
    w.document.write(html); w.document.close();
  };
  const printAllDefaulters = () => {
    const w = window.open("", "_blank"); if (!w) return;
    const rows = defaulters.map((f: any) => `<tr><td>${f.student_name}</td><td>${f.class}</td><td>${f.month} ${f.year}</td><td>Rs. ${f.due_amount}</td><td>${f.status}</td></tr>`).join("");
    w.document.write(`<html><body style="font-family:sans-serif;padding:20px"><h2>Defaulters List - Total Due Rs. ${totalDue}</h2><table border="1" cellpadding="8" style="border-collapse:collapse;width:100%"><tr><th>Student</th><th>Class</th><th>Month</th><th>Due</th><th>Status</th></tr>${rows}</table><script>window.print()</script></body></html>`);
    w.document.close();
  };

  const exportCSV = () => {
    const header = "Receipt,Student,Class,Month,Year,Total,Discount,Fine,Payable,Paid,Due,Method,Date,Status\n";
    const rows = filtered.map((f: any) => `"${f.receipt_no || ""}","${f.student_name}","${f.class}","${f.month}","${f.year}","${f.total_fee}","${f.discount || 0}","${f.fine || 0}","${f.payable}","${f.paid_amount}","${f.due_amount}","${f.payment_method}","${f.date}","${f.status}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "fees.csv"; a.click();
  };

  const classes = [...new Set(students.map((s: any) => s.class).filter(Boolean))];
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  let filtered = list.filter((f: any) => {
    const ms = (f.student_name || "").toLowerCase().includes(search.toLowerCase());
    const mc = filterClass === "All" || f.class === filterClass;
    const mst = filterStatus === "All" || f.status === filterStatus;
    const mm = filterMonth === "All" || f.month === filterMonth;
    const md = !filterDate || f.date === filterDate;
    return ms && mc && mst && mm && md;
  });
  const defaulters = list.filter((f: any) => (f.due_amount || 0) > 0);
  const totalPayable = filtered.reduce((a: any, b: any) => a + (b.payable || 0), 0);
  const totalCollected = filtered.reduce((a: any, b: any) => a + (b.paid_amount || 0), 0);
  const totalDue = filtered.reduce((a: any, b: any) => a + (b.due_amount || 0), 0);
  const totalDiscount = filtered.reduce((a: any, b: any) => a + (b.discount || 0), 0);
  const totalFine = filtered.reduce((a: any, b: any) => a + (b.fine || 0), 0);
  const paidCount = filtered.filter((x: any) => x.status === "Paid").length;
  const unpaidCount = filtered.filter((x: any) => x.status === "Unpaid").length;
  const partialCount = filtered.filter((x: any) => x.status === "Partial").length;
  const todayCollected = list.filter((x: any) => x.date === date).reduce((a: any, b: any) => a + (b.paid_amount || 0), 0);
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, boxSizing: "border-box", background: "white" };

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)", color: "white", padding: "24px 18px", borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42, lineHeight: 1 }}>💰</div>
        <h1 style={{ margin: "6px 0 4px 0", fontSize: 28 }}>Fees Management System</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Today Collected: Rs. {todayCollected} | Total Due: Rs. {totalDue} | Defaulters: {defaulters.length}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14, background: "white", padding: 6, borderRadius: 14 }}>
        {[
          { k: "collect", l: "Collect Fee" },
          { k: "structure", l: "Fee Structure" },
          { k: "defaulters", l: `Defaulters (${defaulters.length})` },
          { k: "report", l: "Report" },
        ].map((t: any) => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{ background: tab === t.k ? "#22c55e" : "transparent", color: tab === t.k ? "white" : "#475569", border: "none", padding: "12px 8px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 13 }}>{t.l}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 12 }}>
        {[
          { v: `Rs. ${totalPayable}`, l: "Total Payable", c: "#6366f1", i: "📋" },
          { v: `Rs. ${totalCollected}`, l: "Collected", c: "#22c55e", i: "✅" },
          { v: `Rs. ${totalDue}`, l: "Pending Due", c: "#ef4444", i: "⏰" },
          { v: `${paidCount} / ${filtered.length}`, l: "Paid Records", c: "#f59e0b", i: "🧾" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: 104, boxSizing: "border-box" }}>
            <div style={{ fontSize: 22 }}>{x.i}</div>
            <div style={{ fontSize: 18, fontWeight: "800", color: x.c, marginTop: 5 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{x.l}</div>
          </div>
        ))}
      </div>

      {tab === "collect" && (
        <>
          <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
            <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Fee Record" : "Add New Fee Record"} - Receipt No: {receiptNo}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <select value={studentName} onChange={(e) => selectStudent(e.target.value)} style={inputStyle}><option value="">Select Student *</option>{students.map((s: any) => <option key={s.id} value={s.name}>{s.name} - Class {s.class}</option>)}</select>
              <input placeholder="Class" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} style={inputStyle} />
              <select value={month} onChange={(e) => setMonth(e.target.value)} style={inputStyle}>{months.map((m: any) => <option key={m} value={m}>{m}</option>)}</select>
              <select value={year} onChange={(e) => setYear(e.target.value)} style={inputStyle}><option>2025</option><option>2026</option><option>2027</option></select>
              <input placeholder="Total Fee *" type="number" value={totalFee} onChange={(e) => setTotalFee(e.target.value)} style={inputStyle} />
              <input placeholder="Discount" type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} style={inputStyle} />
              <input placeholder="Fine / Arrears" type="number" value={fine} onChange={(e) => setFine(e.target.value)} style={inputStyle} />
              <input placeholder="Paid Amount" type="number" value={paid} onChange={(e) => setPaid(e.target.value)} style={inputStyle} />
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={inputStyle}><option>Cash</option><option>Bank Transfer</option><option>JazzCash</option><option>EasyPaisa</option><option>Card</option></select>
              <div><label style={{ fontSize: 12, color: "#64748b" }}>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} /></div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}><option>Paid</option><option>Partial</option><option>Unpaid</option></select>
              <input placeholder="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ background: "#f0fdf4", padding: 12, borderRadius: 10, marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: "bold" }}>
              <span>Payable: Rs. {payable}</span><span style={{ color: due > 0 ? "#ef4444" : "#22c55e" }}>Due: Rs. {due}</span>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={save} disabled={saving} style={{ background: editId ? "#f59e0b" : "#22c55e", color: "white", padding: "14px 18px", border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", cursor: "pointer", fontSize: 15, flex: 1 }}>{saving ? "Saving..." : editId ? "Update Fee" : "Add Fee"}</button>
              {editId && <button onClick={resetForm} style={{ background: "#e5e7eb", border: "none", padding: "0 20px", borderRadius: 12, fontWeight: "bold", cursor: "pointer" }}>Cancel</button>}
            </div>
          </div>

          <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input placeholder="Search Student..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 160 }} />
            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Classes</option>{classes.map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Status</option><option>Paid</option><option>Partial</option><option>Unpaid</option></select>
            <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Months</option>{months.map((m: any) => <option key={m} value={m}>{m}</option>)}</select>
            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} style={{ ...inputStyle, width: 145 }} />
            <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
          </div>

          <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
            <h3 style={{ margin: 0 }}>All Fee Records ({filtered.length}) - Paid: {paidCount} | Partial: {partialCount} | Unpaid: {unpaidCount}</h3>
            {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 20 }}>No fee records found.</p>}
            {filtered.map((f: any) => (
              <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 200 }}>
                  <div style={{ width: 48, height: 48, minWidth: 48, borderRadius: "50%", background: f.status === "Paid" ? "#22c55e" : f.status === "Partial" ? "#f59e0b" : "#ef4444", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>{f.student_name.charAt(0).toUpperCase()}</div>
                  <div>
                    <b style={{ fontSize: 15 }}>{f.student_name} <span style={{ fontSize: 11, background: f.status === "Paid" ? "#dcfce7" : f.status === "Partial" ? "#fef9c3" : "#fee2e2", padding: "2px 8px", borderRadius: 10 }}>{f.status}</span></b>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Class {f.class} • {f.month} {f.year} • {f.payment_method} • {f.date} • Receipt: {f.receipt_no || "-"}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>Payable: Rs. {f.payable} • Paid: Rs. {f.paid_amount} • Due: Rs. {f.due_amount}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  <button onClick={() => setViewFee(f)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>View</button>
                  <button onClick={() => setViewHistory(f.student_name)} style={{ background: "#e0e7ff", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>History</button>
                  <button onClick={() => startEdit(f)} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Edit</button>
                  <button onClick={() => printReceipt(f)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Receipt</button>
                  <button onClick={() => printChallan(f)} style={{ background: "#ccfbf1", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Challan</button>
                  <button onClick={() => sendWhatsApp(f)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>WhatsApp</button>
                  {f.status !== "Paid" && <button onClick={() => markPaid(f)} style={{ background: "#22c55e", color: "white", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Mark Paid</button>}
                  <button onClick={() => del(f.id, f.student_name)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "structure" && (
        <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
          <h3 style={{ margin: "0 0 12px 0" }}>Fee Structure - Per Class</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <select value={sClass} onChange={(e) => setSClass(e.target.value)} style={inputStyle}><option value="">Select Class</option>{["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
            <input placeholder="Tuition Fee" type="number" value={sTuition} onChange={(e) => setSTuition(e.target.value)} style={inputStyle} />
            <input placeholder="Exam Fee" type="number" value={sExam} onChange={(e) => setSExam(e.target.value)} style={inputStyle} />
            <input placeholder="Transport Fee" type="number" value={sTransport} onChange={(e) => setSTransport(e.target.value)} style={inputStyle} />
            <input placeholder="Other Fee" type="number" value={sOther} onChange={(e) => setSOther(e.target.value)} style={inputStyle} />
            <div style={{ background: "#f0fdf4", padding: 12, borderRadius: 10, fontWeight: "bold", display: "flex", alignItems: "center" }}>Total: Rs. {(parseInt(sTuition || "0") + parseInt(sExam || "0") + parseInt(sTransport || "0") + parseInt(sOther || "0"))}</div>
          </div>
          <button onClick={saveStructure} style={{ background: "#22c55e", color: "white", padding: 13, border: "none", borderRadius: 10, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>Save Structure</button>
          <div style={{ marginTop: 16 }}>
            {structures.map((st: any) => (
              <div key={st.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                <span><b>Class {st.class}</b> - Tuition Rs. {st.tuition} + Exam Rs. {st.exam} + Transport Rs. {st.transport} + Other Rs. {st.other} = <b>Rs. {st.total}</b></span>
                <button onClick={() => delStructure(st.id)} style={{ background: "#fee2e2", border: "none", padding: "6px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
              </div>
            ))}
            {structures.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No structure saved yet.</p>}
          </div>
        </div>
      )}

      {tab === "defaulters" && (
        <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ margin: 0 }}>Defaulters List ({defaulters.length}) - Total Due: Rs. {defaulters.reduce((a: any, b: any) => a + (b.due_amount || 0), 0)}</h3>
            <button onClick={printAllDefaulters} style={{ background: "#ef4444", color: "white", border: "none", padding: "10px 14px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Print Defaulters List</button>
          </div>
          {defaulters.map((f: any) => (
            <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
              <div><b>{f.student_name}</b> <span style={{ fontSize: 12, color: "#64748b" }}>Class {f.class} • {f.month} {f.year} • Due Rs. {f.due_amount} • {f.status}</span></div>
              <div style={{ display: "flex", gap: 5 }}>
                <button onClick={() => sendWhatsApp(f)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>WhatsApp Reminder</button>
                <button onClick={() => markPaid(f)} style={{ background: "#22c55e", color: "white", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Mark Paid</button>
                <button onClick={() => printChallan(f)} style={{ background: "#ccfbf1", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Challan</button>
              </div>
            </div>
          ))}
          {defaulters.length === 0 && <p style={{ textAlign: "center", color: "#22c55e", padding: 20, fontWeight: "bold" }}>No Defaulters - All Fees Clear!</p>}
        </div>
      )}

      {tab === "report" && (
        <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
          <h3 style={{ margin: "0 0 12px 0" }}>Collection Report</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: "#f0fdf4", padding: 14, borderRadius: 12 }}><b>Today Collection</b><div style={{ fontSize: 20, fontWeight: "800", color: "#22c55e" }}>Rs. {todayCollected}</div></div>
            <div style={{ background: "#fef2f2", padding: 14, borderRadius: 12 }}><b>Total Due</b><div style={{ fontSize: 20, fontWeight: "800", color: "#ef4444" }}>Rs. {totalDue}</div></div>
            <div style={{ background: "#eff6ff", padding: 14, borderRadius: 12 }}><b>Total Discount Given</b><div style={{ fontSize: 20, fontWeight: "800" }}>Rs. {totalDiscount}</div></div>
            <div style={{ background: "#fefce8", padding: 14, borderRadius: 12 }}><b>Total Fine Collected</b><div style={{ fontSize: 20, fontWeight: "800" }}>Rs. {totalFine}</div></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <h4>Month Wise Collection</h4>
            {months.map((m: any) => {
              const amt = list.filter((x: any) => x.month === m).reduce((a: any, b: any) => a + (b.paid_amount || 0), 0);
              const dueAmt = list.filter((x: any) => x.month === m).reduce((a: any, b: any) => a + (b.due_amount || 0), 0);
              if (amt === 0 && dueAmt === 0) return null;
              return <div key={m} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}><span>{m} {year}</span><span>Collected: Rs. {amt} • Due: Rs. {dueAmt}</span></div>;
            })}
          </div>
          <div style={{ marginTop: 16 }}>
            <h4>Method Wise Collection</h4>
            {["Cash", "Bank Transfer", "JazzCash", "EasyPaisa", "Card"].map((mm: any) => {
              const amt = list.filter((x: any) => x.payment_method === mm).reduce((a: any, b: any) => a + (b.paid_amount || 0), 0);
              if (amt === 0) return null;
              return <div key={mm} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}><span>{mm}</span><span>Rs. {amt}</span></div>;
            })}
          </div>
          <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", width: "100%", marginTop: 16 }}>Export Full Report CSV</button>
        </div>
      )}

      {viewFee && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 500 }}>
            <h2 style={{ margin: "0 0 4px 0", textAlign: "center" }}>{viewFee.student_name}</h2>
            <p style={{ textAlign: "center", color: "#64748b", margin: 0 }}>Class {viewFee.class} • {viewFee.month} {viewFee.year} • {viewFee.status} • Receipt {viewFee.receipt_no || "-"}</p>
            <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, marginTop: 14, fontSize: 14, lineHeight: 1.9 }}>
              <div><b>Total Fee:</b> Rs. {viewFee.total_fee}</div>
              <div><b>Discount:</b> Rs. {viewFee.discount || 0}</div>
              <div><b>Fine:</b> Rs. {viewFee.fine || 0}</div>
              <div><b>Payable:</b> Rs. {viewFee.payable}</div>
              <div><b>Paid:</b> Rs. {viewFee.paid_amount}</div>
              <div><b>Due:</b> Rs. {viewFee.due_amount}</div>
              <div><b>Method:</b> {viewFee.payment_method}</div>
              <div><b>Date:</b> {viewFee.date}</div>
              <div><b>Remarks:</b> {viewFee.remarks || "-"}</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={() => printReceipt(viewFee)} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Print Receipt</button>
              <button onClick={() => setViewFee(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {viewHistory && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={{ margin: "0 0 4px 0", textAlign: "center" }}>Fee History - {viewHistory}</h2>
            <p style={{ textAlign: "center", color: "#64748b", margin: 0 }}>Total Paid: Rs. {list.filter((x: any) => x.student_name === viewHistory).reduce((a: any, b: any) => a + (b.paid_amount || 0), 0)} • Total Due: Rs. {list.filter((x: any) => x.student_name === viewHistory).reduce((a: any, b: any) => a + (b.due_amount || 0), 0)}</p>
            {list.filter((x: any) => x.student_name === viewHistory).map((f: any) => (
              <div key={f.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: 14 }}>
                <span>{f.month} {f.year} • {f.status}</span><span>Paid Rs. {f.paid_amount} / Due Rs. {f.due_amount}</span>
              </div>
            ))}
            <button onClick={() => setViewHistory(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", width: "100%", marginTop: 14 }}>Close</button>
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