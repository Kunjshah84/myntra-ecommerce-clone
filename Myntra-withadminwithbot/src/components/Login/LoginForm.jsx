import './LoginForm.css';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { userSLiceActions } from '../../store/Slices/userSlice';
import { loginUserService } from '../../services/authService';

const LoginForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const credentials = {
      email: formData.get('email'),
      password: formData.get('password'),
    };

    

    try {
      const { access, refresh, user } = await loginUserService(credentials);

      dispatch(
        userSLiceActions.loginUser({
          userInfo: user,
          token: access,
        })
      );

      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
      alert('Invalid login credentials. Please try again.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="logo">MYNTRA</div>

          <h1 className="title">Login </h1>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                required
              />
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" name="rememberMe" />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="login-btn">
              LOGIN
            </button>
          </form>

          <div className="register-section">
            New to Myntra?{' '}
            <Link to="/auth/register" className="register-link">
              Create an account
            </Link>
          </div>

          <p className="terms">
            By continuing, you agree to Myntra's{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer">
              Terms of Use
            </a>{' '}
            and{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;