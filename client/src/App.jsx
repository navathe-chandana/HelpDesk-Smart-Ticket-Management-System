
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import TicketDetails from "./pages/TicketDetails";
import AdminManagement from "./pages/AdminManagement";
import UserManagement from "./pages/UserManagement";

const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
          
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/tickets/:id" element={<TicketDetails />} />
          </Route>
          <Route
  path="/users"
  element={<ProtectedRoute allowedRoles={["Admin"]} />}
>
  <Route index element={<UserManagement />} />
</Route>
          <Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={["Admin"]} />
  }
>
  <Route index element={<AdminManagement />} />
</Route>

          <Route path="*" element={<HomeRedirect />} />
         
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
