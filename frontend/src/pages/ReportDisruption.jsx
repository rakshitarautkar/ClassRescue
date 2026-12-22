import { useState } from "react";
import { useApp } from "../context/AppContext";
import MessageBox from "../components/MessageBox";
import ResultPanel from "../components/ResultPanel";

export default function ReportDisruption({ go }) {
  const { report } = useApp();
  const [result, setResult] = useState(null);
  return (
    <>
      <MessageBox onSubmit={(f) => report(f.message, f.type, f.date).then((r) => setResult(r))} onClear={() => setResult(null)} />
      {result && <ResultPanel result={result} go={go} />}
    </>
  );
}
