import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function TwoFactorPage() {
  const { verifyCode, resendCode, pendingUser, sending } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timer, setTimer] = useState(300);

  useEffect(() => {
    if (!pendingUser) { navigate("/login"); return; }
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [pendingUser, navigate]);

  const minutes = String(Math.floor(timer / 60)).padStart(2, "0");
  const seconds = String(timer % 60).padStart(2, "0");
  const timerError = timer === 0 ? "The code has expired. Log in again to request a new one." : "";

  function submit(e) {
    e.preventDefault();
    setError("");
    const result = verifyCode(code);
    if (!result.ok) { setError(result.error); return; }
    navigate("/");
  }

  async function handleResend() {
    setError("");
    setSuccess("");
    const result = await resendCode();
    if (result.ok) { setSuccess("Code sent again."); setTimer(300); }
    else setError(result.error);
  }

  return (
    <div className="authPage">
      <div className="authCard card">
        <div className="authLogo">Task Manager</div>
        <form className="authForm" onSubmit={submit}>
          <h2 className="authTitle">Two-factor verification</h2>
          <p className="authSub">
            We sent a code to <strong>{pendingUser?.email}</strong>
          </p>

          {(error || timerError) && <div className="authError">{error || timerError}</div>}
          {success && <div className="authSuccess">{success}</div>}

          <label className="label">
            Verification code
            <input
              className="input authCodeInput"
              value={code}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(digits);
              }}
              placeholder="000000"
              maxLength={6}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              autoFocus
            />
          </label>

          <div className={`authTimer ${timer < 60 ? "authTimerWarn" : ""}`}>
            Code expires in {minutes}:{seconds}
          </div>

          <button className="btn primary authBtn" type="submit" disabled={!code || timer === 0}>
            Verify
          </button>

          <p className="authSwitch">
            Did not get a code?{" "}
            <button type="button" className="authLink" onClick={handleResend} disabled={sending}>
              {sending ? "Sending..." : "Send again"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
