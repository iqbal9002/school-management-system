"use client";
import { useEffect, useState } from "react";
export default function Hostel() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [type, setType] = useState("2 Bed");
  const [capacity, setCapacity] = useState("");
  const [occupied, setOccupied] = useState("");
  const [fee, setFee] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const load = async () => { try { setList(await (await fetch("/api/hostel")).json()); } catch {} };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!roomNo.trim()) return alert("Please enter room no!");
    const data = { room_no: roomNo.trim(), type, capacity: parseInt(capacity || "0"), occupied: parseInt(occupied || "0"), fee: parseInt(fee || "0"), status: "Available" };
    if (editId) await fetch("/api/hostel", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
    else await fetch("/api/hostel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setRoomNo(""); setCapacity(""); setOccupied(""); setFee(""); setEditId(null); await load();
    alert("Room Saved!");
  };

  const del = async (id: number) => { if (!confirm("Delete this room?")) return; await fetch(`/api/hostel?id=${id}`, { method: "DELETE" }); await load(); };
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.room_no || "").toLowerCase().includes(search.toLowerCase()));
  const totalBeds = list.reduce((a: any, b: any) => a + (b.capacity || 0), 0);
  const totalOccupied = list.reduce((a: any, b: any) => a + (b.occupied || 0), 0);

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #0ea5e9, #6366f1)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>🏠</div>
        <h1 style={{ margin: "6px 0" }}>Hostel System</h1>
        <p style={{ margin: 0 }}>Total Rooms: {list.length} | Total Beds: {totalBeds} | Occupied: {totalOccupied} | Empty: {totalBeds - totalOccupied}</p>
      </div>

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Room" : "Add New Room"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Room No * - e.g. Room 101" value={roomNo} onChange={(e) => setRoomNo(e.target.value)} style={inputStyle} />
          <select value={type} onChange={(e) => setType(e.target.value)} style={inputStyle}><option>2 Bed</option><option>3 Bed</option><option>4 Bed</option><option>Single</option></select>
          <input placeholder="Capacity - e.g. 2" type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={inputStyle} />
          <input placeholder="Occupied - e.g. 1" type="number" value={occupied} onChange={(e) => setOccupied(e.target.value)} style={inputStyle} />
          <input placeholder="Monthly Fee - e.g. 5000" type="number" value={fee} onChange={(e) => setFee(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#0ea5e9", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Room" : "Add Room"}</button>
      </div>

      <input placeholder="Search Room No..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((h: any) => {
          const empty = (h.capacity || 0) - (h.occupied || 0);
          return (
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
              <div><b>{h.room_no} - {h.type}</b><div style={{ fontSize: 12, color: "#64748b" }}>Capacity: {h.capacity} • Occupied: {h.occupied} • Empty: {empty} • Fee: Rs. {h.fee}</div></div>
              <div style={{ display: "flex", gap: 5 }}>
                <span style={{ background: empty > 0 ? "#dcfce7" : "#fee2e2", padding: "7px 10px", borderRadius: 8, fontSize: 12, fontWeight: "bold" }}>{empty > 0 ? `${empty} Bed Empty` : "Full"}</span>
                <button onClick={() => { setEditId(h.id); setRoomNo(h.room_no); setType(h.type || "2 Bed"); setCapacity(String(h.capacity || "")); setOccupied(String(h.occupied || "")); setFee(String(h.fee || "")); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
                <button onClick={() => del(h.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No rooms found.</p>}
      </div>
    </div>
  );
}