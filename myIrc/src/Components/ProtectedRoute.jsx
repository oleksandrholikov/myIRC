// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../hook/UserContexe.jsx";

const ProtectedRoute = ({ children }) => {
  const { loginInfo } = useContext(AuthContext);

  if (!loginInfo.username) {
    return <Navigate to="/" replace />;
  }

  return children;
};


export default ProtectedRoute;
