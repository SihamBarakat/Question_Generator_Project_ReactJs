import { useEffect } from "react";
 import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const logoutUser = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const response = await fetch("/api/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          // Clear local storage and redirect
          localStorage.removeItem("token");
          localStorage.removeItem("userID");
          localStorage.removeItem("role");
          navigate("/login");
        } else {
          console.error("Logout failed");
          navigate("/");
        }
      } catch (error) {
        console.error("Error during logout:", error);
        navigate("/");
      }
    };

    logoutUser();
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg text-center"
      >
        <h2 className="text-3xl font-bold text-gray-800">Logging out...</h2>
        <p className="text-gray-600">Please wait while we securely log you out.</p>
        <div className="flex justify-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </motion.div>
    </div>
  );
};

export default Logout;