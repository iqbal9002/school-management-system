"use client";
import { useEffect, useState } from "react";
export default function Canteen() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Snacks");
  const [stock, setStock] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const load = async () => { try { setList(await (await fetch("/api/canteen")).json()); } catch {} };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!item.trim()) return alert("Please enter item name!");
    const data = { item: item.trim(), price: parseInt(price || "0"), category, stock: parseInt(stock || "0"), status: "Available" };
    if (editId) await fetch("/api/canteen", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
    else await fetch("/api/canteen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setItem(""); setPrice(""); setStock(""); setEditId(null); await load();
    alert(editId ? "Item Updated!" : "Item Added!");
  };

  const sellOne = async (c: any) => {
    if ((c.stock || 0) <= 0) return alert("Stock finished!");
    await fetch("/api/canteen", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, ...c, stock: (c.stock || 0) - 1 }) });
    await load();
  };

  const del = async (id: number) => { if (!confirm("Delete this item?")) return; await fetch(`/api/canteen?id=${id}`, { method: "DELETE" }); await load(); };

  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.item || "").toLowerCase().includes(search.toLowerCase()));
  const totalValue = list.reduce((a: any, b: any) => a + ((b.price || 0) * (b.stock || 0)), 0);

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #f97316, #ef4444)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>🍔</div>
        <h1 style={{ margin: "6px 0" }}>Canteen System</h1>
        <p style={{ margin: 0 }}>Total Items: {list.length} | Stock Value: Rs. {totalValue}</p>
      </div>

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Item" : "Add New Item"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Item Name * - e.g. Samosa" value={item} onChange={(e) => setItem(e.target.value)} style={inputStyle} />
          <input placeholder="Price * - e.g. 50" type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
            <option>Snacks</option><option>Drinks</option><option>Fast Food</option><option>Lunch</option><option>Sweet</option>
          </select>
          <input placeholder="Stock - e.g. 100" type="number" value={stock} onChange={(e) => setStock(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#f97316", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Item" : "Add Item"}</button>
      </div>

      <input placeholder="Search Item - e.g. Samosa..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((c: any) => (
          <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
            <div><b>{c.item}</b><div style={{ fontSize: 12, color: "#64748b" }}>{c.category} • Price: Rs. {c.price} • Stock: {c.stock} {c.stock === 0 ? "- FINISHED!" : ""}</div></div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => sellOne(c)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Sell 1</button>
              <button onClick={() => { setEditId(c.id); setItem(c.item); setPrice(String(c.price || "")); setCategory(c.category || "Snacks"); setStock(String(c.stock || "")); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
              <button onClick={() => del(c.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No items found.</p>}
      </div>
    </div>
  );
}