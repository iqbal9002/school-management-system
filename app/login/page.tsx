"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Principal");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = () => {
    if (username === "admin" && password === "1234" && role === "Principal") {
      router.push("/home");
    } else if (username === "teacher" && password === "1234" && role === "Teacher") {
      router.push("/home");
    } else if (username === "parent" && password === "1234" && role === "Parent") {
      router.push("/parent");
    } else {
      setError("❌ Wrong Username or Password! Try Again");
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ background: 'white', padding: '35px 30px', borderRadius: '22px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', textAlign: 'center' }}>
        <div style={{ fontSize: '60px' }}>🏫</div>
        <h1 style={{ margin: '10px 0 5px 0', fontSize: '28px' }}>Smart School Pro</h1>
        <p style={{ color: '#666', margin: '0 0 20px 0' }}>Login to Continue</p>

        <div style={{ textAlign: 'left' }}>
          <label style={{ fontWeight: 'bold', fontSize: '13px' }}>Select Role</label>
          <select value={role} onChange={e => setRole(e.target.value)} style={{ width: '100%', padding: '13px', borderRadius: '12px', border: '1px solid #ddd', margin: '8px 0 15px 0', fontSize: '15px' }}>
            <option>Principal</option>
            <option>Teacher</option>
            <option>Parent</option>
          </select>

          <label style={{ fontWeight: 'bold', fontSize: '13px' }}>Username</label>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter Username" style={{ width: '100%', padding: '13px', borderRadius: '12px', border: '1px solid #ddd', margin: '8px 0 15px 0', boxSizing: 'border-box', fontSize: '15px' }} />

          <label style={{ fontWeight: 'bold', fontSize: '13px' }}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter Password" style={{ width: '100%', padding: '13px', borderRadius: '12px', border: '1px solid #ddd', margin: '8px 0 15px 0', boxSizing: 'border-box', fontSize: '15px' }} />
        </div>

        {error && <p style={{ color: 'red', fontSize: '13px', background: '#ffebee', padding: '10px', borderRadius: '10px' }}>{error}</p>}

        <button onClick={handleLogin} style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>Login →</button>

        <div style={{ background: '#f8f9ff', padding: '15px', borderRadius: '12px', marginTop: '20px', fontSize: '13px', textAlign: 'left', color: '#666' }}>
          <b>Demo Login:</b><br/>
          Principal: admin / 1234<br/>
          Teacher: teacher / 1234<br/>
          Parent: parent / 1234
        </div>
      </div>
    </div>
  );
}