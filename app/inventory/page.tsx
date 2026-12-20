"use client";
import { useEffect, useState } from "react";

export default function Inventory() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterStock, setFilterStock] = useState("All");
  const [item, setItem] = useState("");
  const [category, setCategory] = useState("Furniture");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [minStock, setMinStock] = useState("5");
  const [editId, setEditId] = useState<number | null>(null);
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [issueItem, setIssueItem] = useState<any>(null);
  const [issueTo, setIssueTo] = useState("");
  const [issueQty, setIssueQty] = useState("1");

  const load = async () => { try { setList(await (await fetch("/api/inventory")).json()); } catch {} };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!item.trim()) return alert("Please enter item name!");
    if (!quantity) return alert("Please enter quantity!");
    const data = { item: item.trim(), category, quantity: parseInt(quantity || "0"), price: parseInt(price || "0"), location: location.trim(), min_stock: parseInt(minStock || "5"), status: "In Stock" };
    if (editId) await fetch("/api/inventory", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
    else await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setItem(""); setQuantity(""); setPrice(""); setLocation(""); setEditId(null); await load();
    alert(editId ? "Item Updated!" : "Item Added!");
  };

  // Stock In - New Stock Aaya
  const stockIn = async (inv: any) => {
    const qty = prompt(`How many ${inv.item} arrived? Enter quantity:`);
    if (!qty) return;
    const newQty = (inv.quantity || 0) + parseInt(qty);
    await fetch("/api/inventory", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: inv.id, ...inv, quantity: newQty, status: "In Stock" }) });
    await load(); alert(`${qty} ${inv.item} Added. New Stock: ${newQty}`);
  };

  // Stock Out - Issue to Class / Teacher
  const doIssue = async () => {
    if (!issueTo.trim()) return alert("Please enter where to issue - e.g. Class 9th / Sir Ahmed");
    const q = parseInt(issueQty || "1");
    if (q > (issueItem.quantity || 0)) return alert("Not enough stock!");
    const newQty = (issueItem.quantity || 0) - q;
    await fetch("/api/inventory", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: issueItem.id, ...issueItem, quantity: newQty, status: newQty === 0 ? "Out of Stock" : "In Stock" }) });
    // Issue Record Save - History ke liye
    try { await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item: `${issueItem.item} - ISSUED to ${issueTo} (${q})`, category: issueItem.category, quantity: 0, price: 0, location: issueTo, min_stock: 0, status: "Issued" }) }); } catch {}
    setIssueItem(null); setIssueTo(""); setIssueQty("1"); await load();
    alert(`${q} ${issueItem.item} Issued to ${issueTo}`);
  };

  const del = async (id: number) => { if (!confirm("Delete this item?")) return; await fetch(`/api/inventory?id=${id}`, { method: "DELETE" }); await load(); };

  const exportCSV = () => {
    const header = "Item,Category,Quantity,Price,Total,Location,Status\n";
    const rows = filtered.map((x: any) => `"${x.item}","${x.category}","${x.quantity}","${x.price}","${(x.quantity || 0) * (x.price || 0)}","${x.location || ""}","${x.status}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "inventory.csv"; a.click();
  };

  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white", boxSizing: "border-box" };

  let filtered = list.filter((x: any) => {
    const ms = (x.item || "").toLowerCase().includes(search.toLowerCase());
    const mc = filterCat === "All" || x.category === filterCat;
    const isLow = (x.quantity || 0) <= (x.min_stock || 5);
    const ml = filterStock === "All" || (filterStock === "Low" && isLow) || (filterStock === "Out" && (x.quantity || 0) === 0) || (filterStock === "In" && (x.quantity || 0) > 0);
    const lowOnly = !showLowOnly || isLow;
    return ms && mc && ml && lowOnly;
  });

  const totalValue = list.reduce((a: any, b: any) => a + ((b.price || 0) * (b.quantity || 0)), 0);
  const lowStockList = list.filter((x: any) => (x.quantity || 0) <= (x.min_stock || 5) && (x.quantity || 0) > 0);
  const outStockList = list.filter((x: any) => (x.quantity || 0) === 0);
  const categories = ["Furniture", "Electronics", "Stationery", "Sports", "Cleaning", "Lab Items", "Other"];

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #64748b, #334155)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>📦</div>
        <h1 style={{ margin: "6px 0" }}>Inventory Management System</h1>
        <p style={{ margin: 0 }}>Total Items: {list.length} | Total Value: Rs. {totalValue} | Low Stock: {lowStockList.length} | Out of Stock: {outStockList.length}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        {[
          { v: String(list.length), l: "Total Items", c: "#334155", i: "📦" },
          { v: `Rs. ${totalValue}`, l: "Total Value", c: "#22c55e", i: "💰" },
          { v: String(lowStockList.length), l: "Low Stock", c: "#f59e0b", i: "⚠️" },
          { v: String(outStockList.length), l: "Out of Stock", c: "#ef4444", i: "❌" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}` }}>
            <div style={{ fontSize: 22 }}>{x.i}</div>
            <div style={{ fontSize: 16, fontWeight: "800", color: x.c, marginTop: 4 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b" }}>{x.l}</div>
          </div>
        ))}
      </div>

      {lowStockList.length > 0 && (
        <div style={{ background: "#fefce8", padding: 14, borderRadius: 14, marginTop: 12, border: "1px solid #fde68a" }}>
          <b style={{ color: "#92400e" }}>⚠️ Low Stock Alert - Jaldi Kharidein:</b>
          {lowStockList.slice(0, 5).map((x: any) => <div key={x.id} style={{ fontSize: 13, padding: "3px 0" }}>{x.item} - Sirf {x.quantity} bache hain! (Min: {x.min_stock}) - {x.location || ""}</div>)}
        </div>
      )}

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Item" : "Add New Item"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Item Name * - e.g. Chair" value={item} onChange={(e) => setItem(e.target.value)} style={inputStyle} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>{categories.map((c: any) => <option key={c} value={c}>{c}</option>)}</select>
          <input placeholder="Quantity * - e.g. 50" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} style={inputStyle} />
          <input placeholder="Price Per Item - e.g. 1500" type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} />
          <input placeholder="Location - e.g. Store Room / Class 9th" value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
          <input placeholder="Min Stock Alert - e.g. 5" type="number" value={minStock} onChange={(e) => setMinStock(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>Min Stock ka matlab: Jab stock is se kam ho jayega, to Low Stock Alert aa jayega. Example: Chair ka Min 5 hai, jab Chair 5 se kam ho jayenge to alert aayega.</div>
        <button onClick={save} style={{ background: "#334155", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Item" : "Add Item"}</button>
        {editId && <button onClick={() => { setEditId(null); setItem(""); setQuantity(""); setPrice(""); setLocation(""); }} style={{ background: "#e5e7eb", border: "none", padding: 10, borderRadius: 10, fontWeight: "bold", width: "100%", marginTop: 8, cursor: "pointer" }}>Cancel Edit</button>}
      </div>

      <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Search Item..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 160 }} />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Categories</option>{categories.map((c: any) => <option key={c} value={c}>{c}</option>)}</select>
        <select value={filterStock} onChange={(e) => setFilterStock(e.target.value)} style={{ ...inputStyle, width: 130 }}><option value="All">All Stock</option><option value="Low">Low Stock</option><option value="Out">Out of Stock</option><option value="In">In Stock</option></select>
        <button onClick={exportCSV} style={{ background: "#334155", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
      </div>

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        <h3 style={{ margin: "0 0 10px 0" }}>All Items ({filtered.length})</h3>
        {filtered.map((inv: any) => {
          const isLow = (inv.quantity || 0) <= (inv.min_stock || 5);
          const isOut = (inv.quantity || 0) === 0;
          return (
            <div key={inv.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{inv.item} <span style={{ fontSize: 11, background: isOut ? "#fee2e2" : isLow ? "#fef9c3" : "#dcfce7", padding: "2px 8px", borderRadius: 10 }}>{isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}</span></b>
                <div style={{ fontSize: 12, color: "#64748b" }}>{inv.category} • Qty: {inv.quantity} • Price: Rs. {inv.price} • Total: Rs. {(inv.quantity || 0) * (inv.price || 0)} • Location: {inv.location || "-"}</div>
              </div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                <button onClick={() => stockIn(inv)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>+ Stock In</button>
                <button onClick={() => setIssueItem(inv)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Issue</button>
                <button onClick={() => { setEditId(inv.id); setItem(inv.item); setCategory(inv.category || "Furniture"); setQuantity(String(inv.quantity || "")); setPrice(String(inv.price || "")); setLocation(inv.location || ""); setMinStock(String(inv.min_stock || 5)); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
                <button onClick={() => del(inv.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>Delete</button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 16 }}>No items found. Pehle upar se Add karein.</p>}
      </div>

      {issueItem && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 450 }}>
            <h3 style={{ margin: "0 0 12px 0", textAlign: "center" }}>Issue {issueItem.item}</h3>
            <p style={{ textAlign: "center", color: "#64748b", fontSize: 13, margin: "0 0 12px 0" }}>Available Stock: {issueItem.quantity}</p>
            <input placeholder="Issue To - e.g. Class 9th / Sir Ahmed" value={issueTo} onChange={(e) => setIssueTo(e.target.value)} style={{ ...inputStyle, marginBottom: 10 }} />
            <input placeholder="Quantity" type="number" value={issueQty} onChange={(e) => setIssueQty(e.target.value)} style={{ ...inputStyle, marginBottom: 12 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={doIssue} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Issue Now</button>
              <button onClick={() => setIssueItem(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}   