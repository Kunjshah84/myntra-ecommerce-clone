// RegisterForm.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";


import "./RegisterForm.css";
import { registerUser } from "../../services/authService";
import { userSLiceActions } from "../../store/Slices/userSlice";

const RegisterForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Password match validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        phone: formData.phone,
        role : "customer"
      };

      const data = await registerUser(payload);
      Cookies.set("refreshToken", data.refresh, {
        expires: 7,
        secure: true,
        sameSite: "Strict",
      });
      dispatch(
        userSLiceActions.loginUser({
          userInfo: data.user,
          token: data.access,
        })
      );
      navigate("/");

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="myntra-register-page">
      <div className="myntra-register-card">
        <div className="myntra-brand-side">
          <h1>Join Myntra</h1>
          <p>
            Discover fashion trends, exclusive deals and personalized
            recommendations curated just for you.
          </p>
        </div>

        <div className="myntra-form-side">
          <form onSubmit={handleSubmit} className="myntra-form">
            <h2>Create Account</h2>

            {error && <div className="myntra-error">{error}</div>}

            <div className="myntra-input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="myntra-input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>

            <div className="myntra-input-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                pattern="[0-9]{10}"
                maxLength="10"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit number"
              />
            </div>

            {/* Password Field */}
            <div className="myntra-input-group password-group">
              <label>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                minLength="6"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {/* Confirm Password Field */}
            <div className="myntra-input-group password-group">
              <label>Confirm Password</label>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="submit"
              className={`myntra-btn ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading ? "" : "CONTINUE"}
            </button>

            <p className="myntra-login-text">
              Already have an account?{" "}
              <Link to="/auth/login">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
