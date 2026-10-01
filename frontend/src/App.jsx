import { BrowserRouter, Route, Routes } from "react-router-dom"
import Layout from "./components/Layout"
import ProtectedRoute from "./components/ProtectedRoute"
import { AuthProvider } from "./context/AuthContext"
import AdminDashboardPage from "./pages/AdminDashboardPage"
import DiagnosticPage from "./pages/DiagnosticPage"
import HistoriquePage from "./pages/HistoriquePage"
import LoginPage from "./pages/LoginPage"
import ParcellesPage from "./pages/ParcellesPage"
import RegionsPage from "./pages/RegionsPage"
import RegisterPage from "./pages/RegisterPage"
import ReviewPage from "./pages/ReviewPage"
import UsersPage from "./pages/UsersPage"

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <DiagnosticPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/historique"
            element={
              <ProtectedRoute>
                <Layout>
                  <HistoriquePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/parcelles"
            element={
              <ProtectedRoute>
                <Layout>
                  <ParcellesPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <AdminDashboardPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/relecture"
            element={
              <ProtectedRoute>
                <Layout>
                  <ReviewPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/regions"
            element={
              <ProtectedRoute>
                <Layout>
                  <RegionsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/utilisateurs"
            element={
              <ProtectedRoute>
                <Layout>
                  <UsersPage />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App