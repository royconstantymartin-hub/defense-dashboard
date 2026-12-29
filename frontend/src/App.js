import { Component, lazy, Suspense, useEffect, useState, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";

// Pages
import Layout from "@/components/Layout";
import Desk from "@/pages/Desk";

const ContractTracker = lazy(() => import("@/pages/ContractTracker"));
const Home = lazy(() => import("@/pages/Home"));
const MAActivity = lazy(() => import("@/pages/MAActivity"));
const MarketData = lazy(() => import("@/pages/MarketData"));
const Expenditures = lazy(() => import("@/pages/Expenditures"));
const Products = lazy(() => import("@/pages/Products"));
const Follow = lazy(() => import("@/pages/Follow"));
const Admin = lazy(() => import("@/pages/Admin"));
const Login = lazy(() => import("@/pages/Login"));
const PrivatePlayers = lazy(() => import("@/pages/PrivatePlayers"));
const Lexicon = lazy(() => import("@/pages/Lexicon"));
const LexiconTerm = lazy(() => import("@/pages/LexiconTerm"));
const Quiz = lazy(() => import("@/pages/Quiz"));

class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (this.state.failed) {
      return <div role="alert" className="p-6">Page unavailable.{" "}
        <button className="underline" onClick={() => window.location.reload()}>Reload page</button>
      </div>;
    }
    return <Suspense fallback={<p role="status" className="p-6">Loading page…</p>}>
      {this.props.children}
    </Suspense>;
  }
}

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Global timeout: prevent requests from hanging indefinitely when backend is slow
axios.defaults.timeout = 20000;

// ── Language Context ──────────────────────────────────────────────────────────
export const LanguageContext = createContext({ lang: "en", setLang: () => {} });

export const useLang = () => useContext(LanguageContext);

/** Inline translation helper. Usage: useT({ en: "Hello" }) */
export const useT = (strings) => {
  const { lang } = useLang();
  return strings[lang] ?? strings.en;
};

// ── Auth Context ──────────────────────────────────────────────────────────────
export const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const response = await axios.get(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(response.data);
        } catch (error) {
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    const { access_token, user } = response.data;
    localStorage.setItem("token", access_token);
    setToken(access_token);
    setUser(user);
    return user;
  };

  const register = async (email, password, name) => {
    const response = await axios.post(`${API}/auth/register`, { email, password, name });
    const { access_token, user } = response.data;
    localStorage.setItem("token", access_token);
    setToken(access_token);
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const updateAuth = (access_token, updatedUser) => {
    localStorage.setItem("token", access_token);
    setToken(access_token);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, updateAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

function App() {
  // Seed data is now admin-only — auto-seeding removed.
  // Use Admin Panel > "Seed Data" button to initialize the database.
  return (
    <LanguageContext.Provider value={{ lang: "en", setLang: () => {} }}>
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<PageBoundary key="Login"><Login /></PageBoundary>} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Desk />} />
            <Route path="contracts" element={<PageBoundary key="ContractTracker"><ContractTracker /></PageBoundary>} />
            <Route path="markets" element={<Desk market />} />
            <Route path="explore" element={<PageBoundary key="MarketData"><MarketData /></PageBoundary>} />
            <Route path="home" element={<PageBoundary key="Home"><Home /></PageBoundary>} />
            <Route path="announcements" element={<Navigate to="/home" replace />} />
            <Route path="ma-activity" element={<PageBoundary key="MAActivity"><MAActivity /></PageBoundary>} />
            <Route path="expenditures" element={<PageBoundary key="Expenditures"><Expenditures /></PageBoundary>} />
            <Route path="products" element={<PageBoundary key="Products"><Products /></PageBoundary>} />
            <Route path="follow" element={<PageBoundary key="Follow"><Follow /></PageBoundary>} />
            <Route path="private-players" element={<PageBoundary key="PrivatePlayers"><PrivatePlayers /></PageBoundary>} />
            <Route path="world-monitor" element={<Navigate to="/home" replace />} />
            <Route path="lexicon" element={<PageBoundary key="Lexicon"><Lexicon /></PageBoundary>} />
            <Route path="lexicon/:slug" element={<PageBoundary key="LexiconTerm"><LexiconTerm /></PageBoundary>} />
            <Route path="quiz" element={<PageBoundary key="Quiz"><Quiz /></PageBoundary>} />
            <Route path="admin" element={<PageBoundary key="Admin"><Admin /></PageBoundary>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </LanguageContext.Provider>
  );
}

export default App;
