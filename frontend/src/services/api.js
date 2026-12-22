const BASE = (import.meta.env?.VITE_API_URL || "").replace(/\/$/, "");

export async function api(path, body) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Cannot reach the backend. Check that it is running.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(res.status === 422 ? "Check the message (5 to 300 characters) and the date." : typeof data?.detail === "string" ? data.detail : `Backend error (${res.status}).`);
  return data;
}

export function findClashes(rows) {
  const seen = new Set(), clashes = [];
  for (const c of rows) for (const key of [c.teacher, c.group, "Room " + c.room]) {
    const id = `${key} at ${c.time}`;
    if (seen.has(id)) clashes.push(id);
    seen.add(id);
  }
  return clashes;
}
