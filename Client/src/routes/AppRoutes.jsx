
import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Chat from "../pages/Chat";
import ProtectedRoute from "../components/ProtectedRoute";
import Register from "../pages/Register";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/chat" element={<Chat />} />
      </Route>

    </Routes>
  );
}

export default AppRoutes;
