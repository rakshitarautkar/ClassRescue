import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function NoticeBox({ title, text }) {
  const [copied, setCopied] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied(text); }
    catch { window.prompt("Press Ctrl+C to copy:", text); }
  }
  return (
    <article className="card space-y-3">
      <h2 className="font-semibold text-navy">{title}</h2>
      <p className="rounded-lg bg-slate-100 p-3 text-sm">{text}</p>
      <button className="btn" onClick={copy}>{copied === text ? <Check size={16} /> : <Copy size={16} />}{copied === text ? "Copied" : "Copy notice"}</button>
    </article>
  );
}
