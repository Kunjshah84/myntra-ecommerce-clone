import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { userSLiceActions } from "../../store/Slices/userSlice";
import { loginUserService } from "../../services/authService";
import "./LoginDialog.css";

const LoginDialog = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [returnTo, setReturnTo] = useState("/");

  useEffect(() => {
    if (open) setReturnTo(location.pathname + location.search);
  }, [open, location]);

  const handleLogin = async () => {
  setLoading(true);
  setError("");
  try {
    const { access, user } = await loginUserService({ email, password });

    // localStorage.setItem("accessToken", access);
    dispatch(userSLiceActions.loginUser({ userInfo: user, token: access }));

    setLoading(false);
    onClose();          
    navigate("/bag");  
  } catch (err) {
    console.error("Login error:", err);
    setError("Invalid credentials. Please try again.");
    setLoading(false);
  }
};

  if (!open) return null;

  return (
    <div className="login-dialog-overlay">
      <div className="login-dialog-backdrop" onClick={onClose} />

      <div className="login-dialog-container">
        <div className="login-dialog-content">
          <button className="close-btn" onClick={onClose} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="dialog-header">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your account</p>
          </div>

          <form
            className="login-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!loading) handleLogin();
            }}
          >
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                <a href="#" className="forgot-link">Forgot password?</a>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && <div className="error-text">{error}</div>}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="dialog-footer">
            <p>
              Don’t have an account?{" "}
              <button
                type="button"
                className="signup-link"
                onClick={() => {
                  onClose();
                  navigate("/auth/register");
                }}
              >
                Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LoginDialog;