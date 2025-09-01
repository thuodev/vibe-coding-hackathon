import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider, useUser } from "./contexts/UserContext";
import Login from "./login.jsx";
import Chat from "./chat.jsx";
import SubscriptionPlans from "./components/SubscriptionPlans.jsx";
import SubscriptionManager from "./components/SubscriptionManager.jsx";
import { Toaster } from "react-hot-toast";

function AppRoutes() {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-100 to-blue-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading MindMate...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/" 
        element={user ? <Navigate to="/chat" /> : <Login />} 
      />
      <Route 
        path="/chat" 
        element={user ? <Chat /> : <Navigate to="/" />} 
      />
      <Route 
        path="/subscription" 
        element={user ? <SubscriptionPlans /> : <Navigate to="/" />} 
      />
      <Route 
        path="/account" 
        element={user ? <SubscriptionManager /> : <Navigate to="/" />} 
      />
    </Routes>
  );
}

function App() {
  return (
    <UserProvider>
      <Router>
        <Toaster position="top-right" />
        <AppRoutes />
      </Router>
    </UserProvider>
  );
}

export default App;



console.log("Key:", process.env.REACT_APP_OPENAI_API_KEY);



