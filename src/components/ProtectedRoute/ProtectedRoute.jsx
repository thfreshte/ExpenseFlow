
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import Loading from "../Loading/Loading";
import LoginRequired from "../LoginRequired/LoginRequired";

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <LoginRequired />;
  }

  return children;
}

export default ProtectedRoute;
