
import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  WalletCards,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  House,
} from "lucide-react";

import { AuthContext } from "../../context/AuthContext";

import "./SignUp.css";

function SignUp() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!auth || typeof auth.signUp !== "function") {
    return (
      <p>
        Authentication context is not connected correctly.
      </p>
    );
  }

  const { signUp } = auth;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setIsLoading(true);

    try {
      await signUp(name, email, password);

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.message || "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">

        <Link to="/" className="home-button" title="Go to Dashboard">
          <House size={20} />
        </Link>

        <div className="signup-logo">
          <WalletCards size={36} color="#FF6B5B" />
          <h1>ExpenseFlow</h1>
        </div>

        <div className="signup-heading">
          <h2>Create Account</h2>
          <p>Start managing your money today.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="signup-field">
            <label>Full Name</label>

            <div className="signup-input">
              <User size={18} />
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="signup-field">
            <label>Email Address</label>

            <div className="signup-input">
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

          <div className="signup-field">
            <label>Password</label>

            <div className="signup-input">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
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

          <div className="signup-field">
            <label>Confirm Password</label>

            <div className="signup-input">
              <Lock size={18} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="signup-error">{error}</p>
          )}

          <button
            type="submit"
            className="signup-button"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="signup-footer">
          Already have an account?{" "}
          <Link to="/signin">Sign In</Link>
        </p>

      </div>
    </div>
  );
}

export default SignUp;
