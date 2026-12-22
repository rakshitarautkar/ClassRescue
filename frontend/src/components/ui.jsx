const tones = { green: "bg-emerald-100 text-emerald-800", amber: "bg-amber-100 text-amber-800", red: "bg-red-100 text-red-800", blue: "bg-blue-100 text-blue-800" };
export const Badge = ({ tone = "blue", children }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
export const Empty = ({ children }) => <div className="card text-center text-sm text-slate-500">{children}</div>;
export const DemoNote = () => <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">Suggestions come from the rule-based scheduler. Nothing changes until you apply.</p>;
