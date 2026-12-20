type StudentProps = { name: string; age: number; className?: string; };
export default function Student({ name, age, className }: StudentProps) {
  return (
    <div className="student-card">
      <div style={{ width: "48px", height: "48px", background: "linear-gradient(135deg,#667eea,#764ba2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "20px", fontWeight: "bold" }}>{name[0]}</div>
      <h3 style={{ marginTop: "12px" }}>{name}</h3>
      <p style={{ color: "#666", fontSize: "14px" }}>Age: {age} • Class: {className || "10th"}</p>
      <span className="badge">Present ✅</span>
    </div>
  );
}