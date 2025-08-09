import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useContext } from "react";
import { AppContext } from "../../Context/AppContext";

const Register = () => {
  const { setToken } = useContext(AppContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    
    console.log(
      "Submitting:",
      JSON.stringify(
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          password_confirmation: formData.password_confirmation,
          role: formData.role,
        },
        null,
        2
      )
    );

    try {
      const res = await fetch("/api/register", {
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
          setErrors({ general: [data.message || "Registration failed"] });
        }
        return;
      }

      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("userID", data.user.userID);

      switch (data.user.role) {
        case "admin":
          navigate("/admin/home");
          break;
        case "doctor":
          navigate("/doctor/home");
          break;
        case "administrator":
          navigate("/administ/home");
          break;
        default:
          navigate("/");
      }
    } catch (error) {
      console.error("Error during registration:", error);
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
          Register
        </h2>

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-gray-700"
            >
              Full Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <input
              type="email"
              className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
              placeholder="Enter your email"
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
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              minLength="6"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password_confirmation"
              className="block text-sm font-medium text-gray-700"
            >
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
              placeholder="Confirm password"
              value={formData.password_confirmation}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password_confirmation: e.target.value,
                })
              }
              required
              minLength="6"
            />
          </div>

          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700"
            >
              Select Your Role
            </label>
            <div className="flex items-center space-x-4 mt-2">
              {["admin", "doctor", "administrator"].map((role) => (
                <div key={role} className="flex items-center">
                  <input
                    type="radio"
                    id={role}
                    name="role"
                    value={role}
                    checked={formData.role === role}
                    onChange={() => setFormData({ ...formData, role })}
                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    required
                  />
                  <label
                    htmlFor={role}
                    className="ml-2 text-sm font-medium text-gray-700"
                  >
                    {role}
                  </label>
                </div>
              ))}
            </div>
            {errors.role && (
              <p className="text-red-500 text-sm">{errors.role[0]}</p>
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
              {isSubmitting ? "Registering..." : "Register"}
            </motion.button>
          </div>
        </form>

        <p className="text-sm text-center text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-secondary hover:underline">
            Login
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

export default Register;

//هذا الصحيح
// import { Link, useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import { useState, useContext } from "react";
// import { AppContext } from "../../Context/AppContext";

// const Register = () => {
//   const { setToken } = useContext(AppContext);
//   const navigate = useNavigate();
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     role: "",
//    password: "",
//     password_confirmation: "", // Changed to match Laravel's default confirmation field name
//   });
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   async function handleRegister(e) {
//     e.preventDefault();
//     setIsSubmitting(true);
//     setErrors({});
//     // Add this before your fetch call
//     console.log(
//       "Submitting:",
//       JSON.stringify(
//         {
//           name: formData.name,
//           email: formData.email,
//           password: formData.password,
//           password_confirmation: formData.password_confirmation,
//           role: formData.role,
//         },
//         null,
//         2
//       )
//     );
//     try {
//       const res = await fetch("/api/register", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//         },
//         body: JSON.stringify(formData),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         // Handle validation errors
//         if (data.errors) {
//           setErrors(data.errors);
//         } else {
//           setErrors({ general: [data.message || "Registration failed"] });
//         }
//         return;
//       }

//       // Registration successful
//       localStorage.setItem("token", data.access_token);
//       setToken(data.access_token);
//       localStorage.setItem("role", data.user.role);
//       localStorage.setItem("userID", data.user.userID);

//       // Redirect based on role
//       switch (data.user.role) {
//         case "Admin":
//           navigate("/admin/home");
//           break;
//         case "Doctor":
//           navigate("/doctor/home");
//           break;
//         case "Administrator":
//           navigate("/administ/home");
//           break;
//         default:
//           navigate("/");
//       }
//     } catch (error) {
//       console.error("Error during registration:", error);
//       setErrors({ general: ["An error occurred. Please try again later."] });
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gray-50">
//       <motion.div
//         initial={{ opacity: 0, scale: 0.8 }}
//         animate={{ opacity: 1, scale: 1 }}
//         transition={{ duration: 0.5 }}
//         className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg"
//       >
//         <h2 className="text-3xl font-bold text-center text-gray-800">
//           Register
//         </h2>

//         <form onSubmit={handleRegister} className="space-y-6">
//           {/* Full Name */}
//           <div>
//             <label
//               htmlFor="fullName"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Full Name
//             </label>
//             <input
//               type="text"
//               className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
//               placeholder="Enter your full name"
//               value={formData.name}
//               onChange={(e) =>
//                 setFormData({ ...formData, name: e.target.value })
//               }
//               required
//             />
//           </div>
//           {errors.name && (
//             <p className="text-red-500 text-sm">{errors.name[0]}</p>
//           )}

//           {/* Email */}
//           <div>
//             <label
//               htmlFor="email"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Email
//             </label>
//             <input
//               type="email"
//               className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
//               placeholder="Enter your email"
//               value={formData.email}
//               onChange={(e) =>
//                 setFormData({ ...formData, email: e.target.value })
//               }
//               required
//             />
//           </div>
//           {errors.email && (
//             <p className="text-red-500 text-sm">{errors.email[0]}</p>
//           )}

//           {/* Password */}
//           <div>
//             <label
//               htmlFor="password"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Password
//             </label>
//             <input
//               type="password"
//               className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
//               placeholder="Create a password"
//               value={formData.password}
//               onChange={(e) =>
//                 setFormData({ ...formData, password: e.target.value })
//               }
//               required
//               minLength="6"
//             />
//           </div>
//           {errors.password && (
//             <p className="text-red-500 text-sm">{errors.password[0]}</p>
//           )}

//           {/* Confirm Password */}
//           <div>
//             <label
//               htmlFor="password_confirmation"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Confirm Password
//             </label>
//             <input
//               type="password"
//               className="w-full px-4 py-2 mt-1 text-sm border rounded-lg shadow-sm focus:ring focus:ring-secondary focus:outline-none focus:border-secondary"
//               placeholder="Confirm password"
//               value={formData.password_confirmation}
//               onChange={(e) =>
//                 setFormData({
//                   ...formData,
//                   password_confirmation: e.target.value,
//                 })
//               }
//               required
//               minLength="6"
//             />
//           </div>

//           {/* Role */}
//           <div>
//             <label
//               htmlFor="role"
//               className="block text-sm font-medium text-gray-700"
//             >
//               Select Your Role
//             </label>
//             <div className="flex items-center space-x-4 mt-2">
//               {["Admin", "Doctor", "Administrator"].map((role) => (
//                 <div key={role} className="flex items-center">
//                   <input
//                     type="radio"
//                     id={role}
//                     name="role"
//                     value={role}
//                     checked={formData.role === role}
//                     onChange={() => setFormData({ ...formData, role })}
//                     className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
//                     required
//                   />
//                   <label
//                     htmlFor={role}
//                     className="ml-2 text-sm font-medium text-gray-700"
//                   >
//                     {role}
//                   </label>
//                 </div>
//               ))}
//             </div>
//           </div>
//           {errors.role && (
//             <p className="text-red-500 text-sm">{errors.role[0]}</p>
//           )}

//           {/* General errors */}
//           {errors.general && (
//             <p className="text-red-500 text-sm">{errors.general[0]}</p>
//           )}

//           {/* Submit Button */}
//           <div>
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               type="submit"
//               className="w-full px-4 py-2 text-white bg-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-secondary disabled:opacity-50"
//               disabled={isSubmitting}
//             >
//               {isSubmitting ? "Registering..." : "Register"}
//             </motion.button>
//           </div>
//         </form>

//         <p className="text-sm text-center text-gray-600">
//           Already have an account?{" "}
//           <Link to="/login" className="text-secondary hover:underline">
//             Login
//           </Link>
//         </p>
//         <div className="text-center mt-4">
//           <Link
//             to="/"
//             className="text-secondary underline hover:text-secondary-dark"
//           >
//             Back to Home
//           </Link>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default Register;
