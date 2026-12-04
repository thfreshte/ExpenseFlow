
import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  WalletCards,
  Mail,
  Lock,
  Eye,
  EyeOff,
  House,
} from "lucide-react";

import { AuthContext } from "../../context/AuthContext";

import "./SignIn.css";

function SignIn() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (!auth || typeof auth.signIn !== "function") {
    return <p>Authentication context is not connected correctly.</p>;
  }

  const { signIn } = auth;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const success = signIn(email, password);

    if (success) {
      navigate("/", { replace: true });
    } else {
      setError("Invalid email or password!");
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">

        <Link to="/" className="home-button" title="Go to Dashboard">
          <House size={20} />
        </Link>

        <div className="signin-logo">
          <WalletCards size={36} color="#FF6B5B" />
          <h1>ExpenseFlow</h1>
        </div>

        <div className="signin-heading">
          <h2>Welcome Back</h2>
          <p>Sign in to manage your money.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="signin-field">
            <label>Email Address</label>

            <div className="signin-input">
              <Mail size={18} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="signin-field">
            <label>Password</label>

            <div className="signin-input">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="signin-error">{error}</p>
          )}

          <button type="submit" className="signin-button">
            Sign In
          </button>
        </form>

        <p className="signin-footer">
          Don't have an account?{" "}
          <Link to="/signup">Create Account</Link>
        </p>

      </div>
    </div>
  );
}

export default SignIn;
