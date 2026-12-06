import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

// Keeps a logged-in user away from the login/register pages.
const PublicRoute = () => {
  const { user, isLoading } = useSelector((store) => store.auth);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (user) return <Navigate to="/home" replace />;

  return <Outlet />;
};

export default PublicRoute;
