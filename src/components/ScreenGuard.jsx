import { useEffect, useState } from "react";

export default function ScreenGuard() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const handleVisibility = () => {
      setHidden(document.hidden);
    };

    const handleBlur = () => {
      setHidden(true);
    };

    const handleFocus = () => {
      setHidden(false);
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  if (!hidden) return null;

  return <div className="screenGuard">Protected Screen</div>;
}