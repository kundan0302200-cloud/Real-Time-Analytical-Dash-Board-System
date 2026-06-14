import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Dashboard from "../pages/Dashboard";
import Users from "../pages/Users";
import Profile from "../pages/Profile";
import Tasks from "../pages/Tasks";
import FeatureTablePage from "../pages/FeatureTablePage";
import { FEATURES } from "../utils/permissions";

// Layout for authenticated pages
function AppLayout() {
    return (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Navbar />
            <div style={{ display: "flex", flex: 1 }}>
                <Sidebar />
                <main style={{ flex: 1, overflowX: "hidden" }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function AppRoutes() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<PublicRoute><Login /></PublicRoute>} />
                    <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

                    {/* Protected routes inside shared layout */}
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                        <Route path="/dashboard" element={<ProtectedRoute feature={FEATURES.DASHBOARD}><Dashboard /></ProtectedRoute>} />
                        <Route path="/analytics" element={
                            <ProtectedRoute feature={FEATURES.ANALYTICS}>
                                <FeatureTablePage
                                    title="Analytics"
                                    description="Performance and usage analytics"
                                    endpoint="/features/analytics/1/50"
                                    dataKey="metrics"
                                    columns={[
                                        { key: "id", label: "#" },
                                        { key: "cpuUsage", label: "CPU" },
                                        { key: "memoryUsage", label: "Memory" },
                                        { key: "activeUsers", label: "Active Users" },
                                        { key: "requestCount", label: "Requests" },
                                        { key: "errorCount", label: "Errors" },
                                        { key: "timestamp", label: "Timestamp" },
                                    ]}
                                />
                            </ProtectedRoute>
                        } />
                        <Route path="/tasks" element={<ProtectedRoute feature={FEATURES.TASKS}><Tasks /></ProtectedRoute>} />
                        <Route path="/users" element={<ProtectedRoute feature={FEATURES.USERS}><Users /></ProtectedRoute>} />
                        <Route path="/logs" element={
                            <ProtectedRoute feature={FEATURES.LOGS}>
                                <FeatureTablePage
                                    title="Logs"
                                    description="Service and system log monitoring"
                                    endpoint="/features/logs/1/50"
                                    dataKey="logs"
                                    columns={[
                                        { key: "id", label: "#" },
                                        { key: "serviceName", label: "Service" },
                                        { key: "logLevel", label: "Level" },
                                        { key: "message", label: "Message" },
                                        { key: "createdAt", label: "Created" },
                                    ]}
                                />
                            </ProtectedRoute>
                        } />
                        <Route path="/alerts" element={
                            <ProtectedRoute feature={FEATURES.ALERTS}>
                                <FeatureTablePage
                                    title="Alerts"
                                    description="Operational alerts and incidents"
                                    endpoint="/features/alerts/1/50"
                                    dataKey="alerts"
                                    columns={[
                                        { key: "id", label: "#" },
                                        { key: "title", label: "Title" },
                                        { key: "severity", label: "Severity" },
                                        { key: "message", label: "Message" },
                                        { key: "createdAt", label: "Created" },
                                    ]}
                                />
                            </ProtectedRoute>
                        } />
                        <Route path="/settings" element={
                            <ProtectedRoute feature={FEATURES.CONFIG}>
                                <FeatureTablePage
                                    title="System Configuration"
                                    description="Administrative configuration controls"
                                    endpoint="/features/configuration/1/50"
                                    dataKey="configuration"
                                    columns={[
                                        { key: "id", label: "#" },
                                        { key: "configKey", label: "Key" },
                                        { key: "configValue", label: "Value" },
                                        { key: "description", label: "Description" },
                                        { key: "updatedAt", label: "Updated" },
                                    ]}
                                />
                            </ProtectedRoute>
                        } />
                        <Route path="/profile" element={<Profile />} />
                    </Route>

                    {/* 404 fallback */}
                    <Route path="*" element={
                        <div style={{
                            minHeight: "100vh", display: "flex",
                            alignItems: "center", justifyContent: "center",
                            flexDirection: "column", gap: 12,
                            background: "var(--bg-base)", color: "var(--text-secondary)",
                        }}>
                            <span style={{ fontSize: 64, fontWeight: 800, color: "var(--border-bright)" }}>404</span>
                            <p style={{ fontFamily: "var(--font-mono)" }}>Page not found</p>
                            <a href="/" style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: 13 }}>
                                ← Go home
                            </a>
                        </div>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default AppRoutes;
