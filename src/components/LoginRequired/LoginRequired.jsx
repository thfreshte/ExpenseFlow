
import { useNavigate } from "react-router-dom";
import { LockKeyhole, LogIn } from "lucide-react";

function LoginRequired() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface border border-muted-blue/20 rounded-2xl p-8 text-center shadow-xl">

        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-coral/10 flex items-center justify-center">
          <LockKeyhole size={32} className="text-coral" />
        </div>

        <h2 className="text-2xl font-bold text-cream mb-3">
          Login Required
        </h2>

        <p className="text-muted-blue leading-7 mb-8">
          Please log in to your account to access this feature.
        </p>

        <button
          
onClick={() => navigate("/signin")}

          className="w-full flex items-center justify-center gap-2 bg-coral hover:bg-soft-coral text-white font-semibold py-3 rounded-xl transition-all"
        >
          <LogIn size={19} />
          Go to Login
        </button>

        <button
          onClick={() => navigate("/")}
          className="mt-4 text-muted-blue hover:text-cream transition-colors text-sm"
        >
          Back to Dashboard
        </button>

      </div>
    </div>
  );
}

export default LoginRequired;
