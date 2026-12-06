import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

// Only users with an allowed role can enter.
const RoleBaseRoute = ({ allowedRoles = [] }) => {
  const { user } = useSelector((store) => store.auth);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};

export default RoleBaseRoute;
