import { Navigate, Route, Routes } from "react-router-dom";
import StudentApp from "./pages/StudentApp";
import AdminApp from "./pages/AdminApp";
import ResetPassword from "./pages/ResetPassword";
import InstallPage, { isInstalledApp } from "./components/InstallPage";
import { ConfigWarning } from "./components/Common";
import { configured } from "./supabaseClient";

// Website par student ko sirf download page; form installed app mein. Local dev mein form dikhta hai.
const showDownload = import.meta.env.PROD && !isInstalledApp();

export default function App() {
  if (!configured) return <ConfigWarning />;
  return (
    <Routes>
      <Route path="/" element={showDownload ? <InstallPage /> : <StudentApp />} />
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}