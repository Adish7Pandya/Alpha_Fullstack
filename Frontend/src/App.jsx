import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ForgotPage from "./pages/ForgotPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MagicPage from "./pages/MagicPage.jsx";
import ResetPage from "./pages/ResetPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import VerifyPage from "./pages/VerifyPage.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot" element={<ForgotPage />} />
        <Route path="/reset" element={<ResetPage />} />
        <Route path="/magic" element={<MagicPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
