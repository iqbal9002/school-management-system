"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function Page() {
  const r = useRouter();
  useEffect(() => { r.push("/dashboard"); }, [r]);
  return <div style={{ padding: 40, textAlign: "center", fontFamily: "sans-serif" }}>Loading Smart School Pro...</div>;
}