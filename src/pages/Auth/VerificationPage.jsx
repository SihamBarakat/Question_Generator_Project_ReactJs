import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../Context/AppContext";
import { motion } from "framer-motion";

const VerificationPage = () => {
  const { setToken } = useContext(AppContext);
  const navigate = useNavigate();
  const [verificationCode, setVerificationCode] = useState("");
  const [email, setEmail] = useState(localStorage.getItem("verificationEmail") || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Handle verification code submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          code: verificationCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Verification failed");
      }

      // Save token and user data
      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("userId", data.user.id);
      localStorage.removeItem("verificationEmail"); // Clean up

      setSuccessMessage("Email verified successfully! Redirecting...");

      // Redirect based on role
      setTimeout(() => {
        switch (data.user.role) {
          case "Admin":
            navigate("/admin/dashboard");
            break;
          case "Doctor":
            navigate("/doctor/dashboard");
            break;
          case "Administrator":
            navigate("/administrator/dashboard");
            break;
          default:
            navigate("/");
        }
      }, 1500);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  // Handle resend verification code
  const handleResendCode = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error("Failed to resend verification code");
      }

      setSuccessMessage("New verification code sent to your email!");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800">Email Verification</h2>
          <p className="mt-2 text-gray-600">
            We`ve sent a 6-digit verification code to <span className="font-semibold">{email}</span>
          </p>
        </div>

        {successMessage && (
          <div className="p-3 text-sm text-green-700 bg-green-100 rounded-md">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700">
              Verification Code
            </label>
            <input
              type="text"
              id="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              className="w-full px-4 py-2 mt-1 text-lg text-center tracking-widest border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="123456"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
              required
              autoFocus
            />
          </div>

          <div>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading || verificationCode.length !== 6}
              className={`w-full px-4 py-2 text-white rounded-md focus:outline-none ${
                isLoading || verificationCode.length !== 6
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="w-5 h-5 mr-2 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </span>
              ) : (
                "Verify Email"
              )}
            </motion.button>
          </div>
        </form>

        <div className="text-center">
          <button
            onClick={handleResendCode}
            disabled={isLoading}
            className="text-sm text-blue-600 hover:text-blue-800 focus:outline-none disabled:text-blue-400"
          >
            Didn`t receive a code? Resend
          </button>
        </div>

        <div className="pt-4 mt-4 text-center border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Need help?{" "}
            <a href="mailto:support@example.com" className="font-medium text-blue-600 hover:text-blue-500">
              Contact support
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default VerificationPage;