import { IoMdMenu } from "react-icons/io";
import { motion } from "framer-motion";
import { Link ,useNavigate} from "react-router-dom";
import { IoIosArrowRoundForward } from "react-icons/io";
// Define Navbar menus for different roles

const NavbarMenus = {
  default: [
    { id: 1, title: "Home", path: "/" },
    { id: 2, title: "Services", path: "#" },
    { id: 3, title: "About Us", path: "#" },
    { id: 4, title: "Our Team", path: "#" },
    { id: 5, title: "Contact Us", path: "#" },
  ],
  Doctor: [
    { id: 1, title: "Home", path: "/doctor/home" },
    { id: 2, title: "Question", path: "/doctor/question" },
    { id: 3, title: "Generate Exam", path: "/doctor/generateExam" },
    { id: 4, title: "All Exams", path: "/doctor/allExams" },
    { id: 5, title: "Profile", path: "/doctor/profile" },
  ],
  Admin: [
    { id: 1, title: "Admin Dashboard", path: "/admin/dashboard" },
    { id: 2, title: "Manage Users", path: "/admin/users" },
    { id: 3, title: "Manage Administrators", path: "/admin/administrators" },
    { id: 4, title: "Settings", path: "/admin/settings" },
  ],
  Administrator: [
    { id: 1, title: "Admin Panel", path: "/administrator/panel" },
    { id: 2, title: "System Logs", path: "/administrator/logs" },
    { id: 3, title: "Configuration", path: "/administrator/config" },
  ],
};

// Get menu based on role
const getMenuForRole = () => {
  const role = localStorage.getItem("role"); // Retrieve role from localStorage
  return NavbarMenus[role] || NavbarMenus.default;
};
const FadeUp = (delay) => ({
  initial: { y: 30, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { delay: delay, duration: 0.6 } },
});


const Navbar = () => {
  const menuItems = getMenuForRole();
  const navigate = useNavigate();
  const getRedirectPath = () => {
    const role = localStorage.getItem("role");
    if (!role || role === "default") return "/register"; // Default path if no role
    // Return profile path based on role
    switch(role) {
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
        return "/register";
    }
  };
  return (
    <nav className="relative z-20">
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="container py-10 flex justify-between items-center"
      >
        {/* Logo section */}
        <div>
          <h1 className="font-bold text-4xl">Examy</h1>
        </div>

        {/* Menu section */}
        {/* Menu section */}
        <div className="hidden lg:flex items-center gap-8">
          <ul className="flex items-center gap-3">
            {menuItems.map((menu) => (
              <li key={menu.id}>
                <Link
                  to={menu.path}
                  className="inline-block text-2xl py-2 px-3 hover:text-secondary cursor-pointer"
                >
                  {menu.title}
                </Link>
              </li>
            ))}
          </ul>

          {/* Profile/Get Started Button */}
          <motion.div
            variants={FadeUp(0.8)}
            initial="initial"
            animate="animate"
            className="flex justify-center md:justify-start"
          >
            <Link
              to={getRedirectPath()}
              className="primary-btn flex items-center gap-2 group"
            >
            Sign up
           <IoIosArrowRoundForward className="text-xl group-hover:translate-x-2 group-hover:-rotate-45 duration-300" />
          



              
            </Link>
          </motion.div>
        </div>

        {/* Mobile Hamburger menu section */}
        <div className="lg:hidden">
          <IoMdMenu className="text-4xl" />
        </div>
      </motion.div>
    </nav>
  );
};

export default Navbar;
