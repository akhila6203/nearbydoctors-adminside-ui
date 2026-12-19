import { useEffect, useState } from "react";

/** Re-renders the page every few seconds and when the data changes in another tab, so numbers stay live. */
export default function useLive(ms = 5000) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    const timer = setInterval(bump, ms);
    window.addEventListener("storage", bump);
    window.addEventListener("focus", bump);
    return () => { clearInterval(timer); window.removeEventListener("storage", bump); window.removeEventListener("focus", bump); };
  }, [ms]);
  return tick;
}
