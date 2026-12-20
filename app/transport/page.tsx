"use client";
import { useEffect, useState } from "react";
export default function Transport() {
  const [list, setList] = useState<any[]>([]); const [search, setSearch] = useState("");
  const [bus, setBus] = useState(""); const [route, setRoute] = useState(""); const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState(""); const [capacity, setCapacity] = useState(""); const [fee, setFee] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const load = async () => { try { setList(await (await fetch("/api/transport")).json()); } catch {} };
  useEffect(() => { load(); }, []);
  const save = async () => { if (!bus.trim() || !route.trim()) return alert("Please enter bus and route!"); const data = { bus_no: bus, route, driver_name: driver, driver_phone: phone, capacity: parseInt(capacity || "0"), fee: parseInt(fee || "0"), status: "Active" }; if (editId) await fetch("/api/transport", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) }); else await fetch("/api/transport", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); setBus(""); setRoute(""); setDriver(""); setPhone(""); setCapacity(""); setFee(""); setEditId(null); await load(); };
  const del = async (id: number) => { if (!confirm("Delete?")) return; await fetch(`/api/transport?id=${id}`, { method: "DELETE" }); await load(); };
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.bus_no || "").toLowerCase().includes(search.toLowerCase()) || (x.route || "").toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}><div style={{ fontSize: 42 }}>🚌</div><h1 style={{ margin: "6px 0" }}>Transport System</h1><p style={{ margin: 0 }}>Total Buses: {list.length} | Total Capacity: {list.reduce((a: any, b: any) => a + (b.capacity || 0), 0)}</p></div>
      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Bus" : "Add New Bus"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Bus No * - e.g. Bus 1" value={bus} onChange={(e) => setBus(e.target.value)} style={inputStyle} />
          <input placeholder="Route * - e.g. City to School" value={route} onChange={(e) => setRoute(e.target.value)} style={inputStyle} />
          <input placeholder="Driver Name" value={driver} onChange={(e) => setDriver(e.target.value)} style={inputStyle} />
          <input placeholder="Driver Phone" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
          <input placeholder="Capacity" type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={inputStyle} />
          <input placeholder="Monthly Fee" type="number" value={fee} onChange={(e) => setFee(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#f59e0b", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Bus" : "Add Bus"}</button>
      </div>
      <input placeholder="Search Bus / Route..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />
      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((b: any) => (
          <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
            <div><b>{b.bus_no} - {b.route}</b><div style={{ fontSize: 12, color: "#64748b" }}>Driver: {b.driver_name} • {b.driver_phone} • Capacity: {b.capacity} • Fee: Rs. {b.fee}</div></div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => { setEditId(b.id); setBus(b.bus_no); setRoute(b.route); setDriver(b.driver_name || ""); setPhone(b.driver_phone || ""); setCapacity(String(b.capacity || "")); setFee(String(b.fee || "")); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
              <button onClick={() => del(b.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No buses found.</p>}
      </div>
    </div>
  );
}