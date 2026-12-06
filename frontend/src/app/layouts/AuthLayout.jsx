import React from "react";
import { Outlet } from "react-router-dom";

// Simple centered layout for the login/register pages.
const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-slate-100">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
