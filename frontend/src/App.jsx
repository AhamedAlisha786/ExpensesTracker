import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { UserProvider } from "@/context/UserContext.jsx";
import { ToastProvider } from "@/context/ToastContext.jsx";
import ToastStack from "@/components/ToastStack.jsx";
import ProtectedRoute from "@/components/ProtectedRoute.jsx";
import AppShell from "@/components/AppShell.jsx";
import AdminRoute from "@/components/AdminRoute.jsx";
import Admin from "./pages/Admin.jsx";
import ErrorBoundary from "@/components/ErrorBoundary.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Expenses from "./pages/Expenses.jsx";
import Analytics from "./pages/Analytics.jsx";
import Budget from "./pages/Budget.jsx";
import Reports from "./pages/Reports.jsx";
import NotFound from "./pages/NotFound.jsx";

const Protected = ({ children }) => (
  <ProtectedRoute>
    <AppShell>{children}</AppShell>
  </ProtectedRoute>
);

const App = () => (
  <ErrorBoundary>
    <ToastProvider>
      <UserProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/expenses" element={<Protected><Expenses /></Protected>} />
            <Route path="/analytics" element={<Protected><Analytics /></Protected>} />
            <Route path="/budget" element={<Protected><Budget /></Protected>} />
            <Route path="/reports" element={<Protected><Reports /></Protected>} />
            <Route
              path="/admin"
              element={
                // <AdminRoute>
                //   <AppShell><Admin /></AppShell>
                // </AdminRoute>
                <Admin />
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastStack />
        </BrowserRouter>
      </UserProvider>
    </ToastProvider>
  </ErrorBoundary>
);

export default App;
