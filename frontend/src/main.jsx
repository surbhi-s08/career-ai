import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./AuthContext.jsx";

import Landing from "./landing.jsx";
import Login from "./login.jsx";
import Register from "./register.jsx";
import Dashboard from "./dashboard.jsx";
import CareerProfile from "./careerprofile.jsx";
import ProtectedRoute from "./protectedroute.jsx";

import "./style.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/career-profile"
            element={
              <ProtectedRoute>
                <CareerProfile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
