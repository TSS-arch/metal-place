import React, { useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import AuthLayout from "../layouts/AuthLayout";
import HomeLayout from "../layouts/HomeLayout";
import PublicRoute from "../protectedRoutes/PublicRoute";
import ProtectedRoute from "../protectedRoutes/ProtectedRoute";
import RoleBaseRoute from "../protectedRoutes/RoleBaseRoute";

import Login from "../../features/auth/ui/pages/Login";
import Register from "../../features/auth/ui/pages/Register";
import Home from "../../features/home/ui/pages/Home";
import Forum from "../../features/home/ui/pages/Forum";
import TrainingCalendar from "../../features/home/ui/pages/TrainingCalendar";
import AdminChat from "../../features/chat/ui/pages/AdminChat";
import GroupChat from "../../features/chat/ui/pages/GroupChat";
import AdminInbox from "../../features/admin/ui/pages/AdminInbox";

import { currentUser } from "../../features/auth/state/auth/authAction";
import { logout } from "../../features/auth/state/auth/authSlice";
import { useUnreadRealtime } from "../../features/chat/hooks/useUnread";

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "", element: <Login /> },
          { path: "register", element: <Register /> },
        ],
      },
    ],
  },
  {
    path: "/home",
    element: <ProtectedRoute />,
    children: [
      {
        element: <HomeLayout />,
        children: [
          { path: "", element: <Home /> },
          { path: "training-calendar", element: <TrainingCalendar /> },
          { path: "forum", element: <Forum /> },
          { path: "chat/admin", element: <AdminChat /> },
          { path: "group", element: <GroupChat /> },
          {
            element: <RoleBaseRoute allowedRoles={["admin"]} />,
            children: [{ path: "inbox", element: <AdminInbox /> }],
          },
        ],
      },
    ],
  },
]);

const AppRoutes = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);

  // Keep unread badges live app-wide once the user is logged in.
  useUnreadRealtime(!!user);

  // On app start, load the current user from the cookie (stay logged in on reload).
  useEffect(() => {
    dispatch(currentUser());

    // The axios interceptor fires this when a token refresh finally fails.
    const onForcedLogout = () => {
      localStorage.setItem("loggedOut", "1");
      dispatch(logout());
    };
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, [dispatch]);

  return <RouterProvider router={router} />;
};

export default AppRoutes;
