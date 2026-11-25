import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { PageLoader, Tabs, Topbar, useForm } from "../components/Common";
import ComplaintsAdmin from "../components/admin/ComplaintsAdmin";
import ReportAdmin from "../components/admin/ReportAdmin";
import FoodAdmin from "../components/admin/FoodAdmin";
import SuggestionsAdmin from "../components/admin/SuggestionsAdmin";
import AttendanceAdmin from "../components/admin/AttendanceAdmin";
import AttendanceReport from "../components/admin/AttendanceReport";
import StudentsAdmin from "../components/admin/StudentsAdmin";

export default function AdminApp() {
  const { loading, profile, signOut } = useAuth();
  if (loading) return <PageLoader />;
  if (!profile) return <AdminLogin />;
  if (profile.role !== "admin") {
    return (
      <>
        <Topbar title="🛡 Hostel Admin Panel" />
        <div className="container narrow">
          <div className="card center">
            <h2>Access denied</h2>
            <p>
              This account{profile.email ? <> (<b>{profile.email}</b>)</> : ""} does not have admin access yet.
              Please ask the provost / warden to approve it. After approval, logout and login again.
            </p>
            <button className="btn" type="button" onClick={signOut}>Logout</button>
            <p className="note"><Link to="/">← Student portal</Link></p>
          </div>
        </div>
      </>
    );
  }
  return <Dashboard profile={profile} />;
}

function AdminLogin() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const [mode, setMode] = useState("login");
  const [f, , bind] = useForm({ name: "", email: "", password: "" });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: f.email.trim(),
      password: f.password,
    });
    setBusy(false);
    if (error) toast("Login failed: " + error.message, "err");
  }

  async function register(e) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: { data: { full_name: f.name.trim(), room_number: "", phone: "" } },
    });
    setBusy(false);
    if (error) return toast(error.message, "err");
    if (!data.session) {
      toast("Registered! Confirm your email, then login. Admin access must be approved by the provost.", "ok");
      setMode("login");
    }
  }

  async function sendReset(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(f.email.trim(), {
      redirectTo: window.location.origin + "/reset-password",
    });
    setBusy(false);
    if (error) return toast(error.message, "err");
    setSent(true);
  }

  function back() {
    setForgot(false);
    setSent(false);
  }

  return (
    <>
      <Topbar title="🛡 Hostel Admin Panel" />
      <div className="container narrow">
        <div className="card">
          {forgot ? (
            <>
              <h2>Reset your password</h2>
              {sent ? (
                <>
                  <p>
                    If <b>{f.email.trim()}</b> has an account, we have sent a link to reset the password.
                    Please check your inbox (and the spam folder). The link works for a limited time.
                  </p>
                  <button className="btn" type="button" onClick={back}>Back to login</button>
                </>
              ) : (
                <form onSubmit={sendReset}>
                  <p className="note" style={{ marginTop: 0 }}>
                    Enter your admin email. We will email you a link to set a new password.
                  </p>
                  <label>Email</label>
                  <input type="email" required autoComplete="email" {...bind("email")} />
                  <button className="btn" type="submit" disabled={busy}>Send reset link</button>
                  <p className="note center">
                    <button className="link" type="button" onClick={back}>Back to login</button>
                  </p>
                </form>
              )}
            </>
          ) : (
            <>
              <h2>Warden / Caretaker</h2>
              <Tabs
                tabs={[["login", "Login"], ["signup", "New Registration"]]}
                value={mode}
                onChange={setMode}
              />
              {mode === "login" ? (
                <form onSubmit={submit}>
                  <label>Email</label>
                  <input type="email" required autoComplete="email" {...bind("email")} />
                  <label>Password</label>
                  <input type="password" required autoComplete="current-password" {...bind("password")} />
                  <div className="forgot-row">
                    <button className="link" type="button" onClick={() => setForgot(true)}>
                      Forgot password?
                    </button>
                  </div>
                  <button className="btn" type="submit" disabled={busy}>Login</button>
                </form>
              ) : (
                <form onSubmit={register}>
                  <p className="note" style={{ marginTop: 0 }}>
                    Create your own login. Admin access is given only after the provost approves your email.
                  </p>
                  <label>Full Name</label>
                  <input type="text" required maxLength={80} {...bind("name")} />
                  <label>Email</label>
                  <input type="email" required autoComplete="email" {...bind("email")} />
                  <label>Password (min 6 characters)</label>
                  <input type="password" required minLength={6} autoComplete="new-password" {...bind("password")} />
                  <button className="btn" type="submit" disabled={busy}>Register</button>
                </form>
              )}
              <p className="note center"><Link to="/">← Student portal</Link></p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// Same tabs as before, but each tab is now its own page (its own link)
const TABS = [
  ["/admin", "🛠 Complaints"],
  ["/admin/report", "📊 Floor Report"],
  ["/admin/food", "🍽 Food Feedback"],
  ["/admin/suggestions", "💡 Suggestions"],
  ["/admin/attendance", "✅ Attendance"],
  ["/admin/attendance-report", "📅 Attendance Report"],
  ["/admin/students", "👩‍🎓 Students"],
];

function Dashboard({ profile }) {
  const { signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = pathname.replace(/\/+$/, "") || "/admin";
  const [tick, setTick] = useState(0);

  // Refresh the list as soon as a new complaint arrives (works on every page)
  useEffect(() => {
    const ch = supabase
      .channel("admin-complaints")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "complaints" }, () => {
        toast("New complaint received 🔔");
        setTick((t) => t + 1);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [toast]);

  return (
    <>
      <Topbar title="🛡 Hostel Admin Panel">
        <span>{profile.full_name || profile.email} (Admin)</span>
        <button className="btn" type="button" onClick={signOut}>Logout</button>
      </Topbar>
      <div className="container">
        <Tabs tabs={TABS} value={current} onChange={(to) => navigate(to)} />
        <Routes>
          <Route index element={<ComplaintsAdmin tick={tick} />} />
          <Route path="report" element={<ReportAdmin />} />
          <Route path="food" element={<FoodAdmin />} />
          <Route path="suggestions" element={<SuggestionsAdmin />} />
          <Route path="attendance" element={<AttendanceAdmin />} />
          <Route path="attendance-report" element={<AttendanceReport />} />
          <Route path="students" element={<StudentsAdmin />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </>
  );
}