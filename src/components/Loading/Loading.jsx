
import { WalletCards, LoaderCircle } from "lucide-react";
import "./Loading.css";

function Loading() {
  return (
    <div className="loading-page">
      <div className="loading-content">

        <div className="loading-logo">
          <WalletCards size={48} color="#FF6B5B" />
        </div>

        <h1>ExpenseFlow</h1>

        <p>Preparing your dashboard...</p>

        <LoaderCircle
          size={36}
          color="#FF6B5B"
          className="loading-icon"
        />

        <span>Please wait a moment</span>

      </div>
    </div>
  );
}

export default Loading;
