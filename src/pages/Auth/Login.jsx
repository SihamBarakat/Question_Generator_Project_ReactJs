import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useContext } from "react";
import { AppContext } from "../../Context/AppContext";

const Login = () => {
  const { setToken } = useContext(AppContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setErrors({ general: [data.message || "Login failed"] });
        }
        return;
      }

      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("userID", data.user.userID);

      switch (data.user.role) {
        case "Admin":
          navigate("/admin/home");
          break;
        case "Doctor":
          navigate("/doctor/home");
          break;
        case "Administrator":
          navigate("/administ/home");
          break;
        default:
          navigate("/");
      }
    } catch (error) {
      console.error("Error during login:", error);
      setErrors({ general: ["An error occurred. Please try again later."] });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg"
      >
        <h2 className="text-3xl font-bold text-center text-gray-800">
          Login
        </h2>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              email
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
              placeholder="Enter your username"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password[0]}</p>
            )}
          </div>

          {errors.general && (
            <p className="text-red-500 text-sm">{errors.general[0]}</p>
          )}

          <div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-full px-4 py-2 text-white bg-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-secondary disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </motion.button>
          </div>
        </form>

        <p className="text-sm text-center text-gray-600">
          Don't have an account?{" "}
          <Link to="/register" className="text-secondary hover:underline">
            Register
          </Link>
        </p>
        <div className="text-center mt-4">
          <Link
            to="/"
            className="text-secondary underline hover:text-secondary-dark"
          >
            Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;