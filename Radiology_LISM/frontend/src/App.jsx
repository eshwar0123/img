import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Summary from "./Summary";
import ScanRepository from "./ScanRepository";
import Profile from "./Profile";

import Viewer from "./pages/Viewer";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DicomViewer from "./pages/Dicomviewer";
import OrganizationDashboard from "./pages/OrganizationDashboard";

import "@coreui/coreui/dist/css/coreui.min.css";
import "./Header.css";

/* ================= AUTH HELPER ================= */

const getAuth = () => {
  try {
    return JSON.parse(localStorage.getItem("auth"));
  } catch {
    return null;
  }
};

/* ================= PROTECTED ROUTE ================= */

const PrivateRoute = ({ children }) => {
  const auth = getAuth();

  if (!auth || !auth.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/* ================= ROLE REDIRECT ================= */

const DashboardRedirect = () => {
  const auth = getAuth();

  if (!auth || !auth.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (auth.role === "organization")
    return <Navigate to="/dashboard/organization" replace />;

  return <Navigate to="/dashboard/radiology" replace />;
};

/* ================= APP CONTENT ================= */

function AppContent() {
  const location = useLocation();
  const isAuthPage = ["/login", "/signup"].includes(location.pathname);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <div className="app-layout">
      {!isAuthPage && <Sidebar visible={sidebarVisible} />}

      <div className="wrapper">
        {!isAuthPage && (
          <Header
            sidebarVisible={sidebarVisible}
            setSidebarVisible={setSidebarVisible}
          />
        )}

        <div className="content">
          <Routes>

            {/* PUBLIC */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* ROOT DASHBOARD */}
            <Route path="/dashboard" element={<DashboardRedirect />} />

            {/* PROTECTED */}
            <Route path="/dashboard/radiology"
              element={<PrivateRoute><Summary /></PrivateRoute>} />

            <Route path="/dashboard/organization"
              element={<PrivateRoute><OrganizationDashboard /></PrivateRoute>} />

            <Route path="/repository"
              element={<PrivateRoute><ScanRepository /></PrivateRoute>} />

            <Route path="/viewer/:scanId"
              element={<PrivateRoute><Viewer /></PrivateRoute>} />

            <Route path="/dcmviewer"
              element={<PrivateRoute><DicomViewer /></PrivateRoute>} />

            <Route path="/profile"
              element={<PrivateRoute><Profile /></PrivateRoute>} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />

          </Routes>
        </div>
      </div>
    </div>
  );
}

/* ================= APP WRAPPER ================= */

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
