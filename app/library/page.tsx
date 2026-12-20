"use client";
import { useEffect, useState } from "react";
export default function Library() {
  const [list, setList] = useState<any[]>([]); const [search, setSearch] = useState("");
  const [title, setTitle] = useState(""); const [author, setAuthor] = useState(""); const [category, setCategory] = useState("");
  const [copies, setCopies] = useState("1"); const [issuedTo, setIssuedTo] = useState(""); const [editId, setEditId] = useState<number | null>(null);
  const load = async () => { try { setList(await (await fetch("/api/library")).json()); } catch {} };
  useEffect(() => { load(); }, []);
  const save = async () => { if (!title.trim()) return alert("Please enter book title!"); const data = { title, author, category, copies: parseInt(copies || "1"), available: parseInt(copies || "1"), issued_to: issuedTo, status: "Available" }; if (editId) await fetch("/api/library", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) }); else await fetch("/api/library", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); setTitle(""); setAuthor(""); setCategory(""); setCopies("1"); setIssuedTo(""); setEditId(null); await load(); };
  const issue = async (b: any) => { const name = prompt("Enter student name to issue this book:"); if (!name) return; const avail = (b.available || 0) - 1; if (avail < 0) return alert("No copies available!"); await fetch("/api/library", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: b.id, ...b, available: avail, issued_to: name, status: avail === 0 ? "Issued" : "Available" }) }); await load(); };
  const returnBook = async (b: any) => { await fetch("/api/library", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: b.id, ...b, available: (b.available || 0) + 1, issued_to: "", status: "Available" }) }); await load(); };
  const del = async (id: number) => { if (!confirm("Delete book?")) return; await fetch(`/api/library?id=${id}`, { method: "DELETE" }); await load(); };
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.title || "").toLowerCase().includes(search.toLowerCase()) || (x.author || "").toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #8b5cf6, #6366f1)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}><div style={{ fontSize: 42 }}>📖</div><h1 style={{ margin: "6px 0" }}>Library System</h1><p style={{ margin: 0 }}>Total Books: {list.length} | Total Copies: {list.reduce((a: any, b: any) => a + (b.copies || 0), 0)} | Available: {list.reduce((a: any, b: any) => a + (b.available || 0), 0)}</p></div>
      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Book" : "Add New Book"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Book Title *" value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
          <input placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} style={inputStyle} />
          <input placeholder="Category - e.g. Science" value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle} />
          <input placeholder="Copies" type="number" value={copies} onChange={(e) => setCopies(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#8b5cf6", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Book" : "Add Book"}</button>
      </div>
      <input placeholder="Search Book / Author..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />
      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((b: any) => (
          <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
            <div><b>{b.title}</b><div style={{ fontSize: 12, color: "#64748b" }}>{b.author} • {b.category} • Copies: {b.copies} • Available: {b.available} {b.issued_to ? `• Issued To: ${b.issued_to}` : ""}</div></div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => issue(b)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Issue</button>
              <button onClick={() => returnBook(b)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Return</button>
              <button onClick={() => { setEditId(b.id); setTitle(b.title); setAuthor(b.author || ""); setCategory(b.category || ""); setCopies(String(b.copies || 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
              <button onClick={() => del(b.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No books found.</p>}
      </div>
    </div>
  );
}