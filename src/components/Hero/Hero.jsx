
import Navbar from "../Navbar/Navbar";
import { IoIosArrowRoundForward } from "react-icons/io";
import Blob from "../../assets/blob.svg";
import HeroPng from "../../assets/bg1.png";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Role-based navigation function
const getRedirectPath = () => {
  const role = localStorage.getItem("role"); // Retrieve role from localStorage
  switch (role) {
    case "doctor":
      return "/dashboard/doctor";
    case "admin":
      return "/dashboard/admin";
    case "administrator":
      return "/dashboard/administrator";
    default:
      return "/register"; // Default fallback
  }
};

export const FadeUp = (delay) => ({
  initial: { opacity: 0, y: 50 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      duration: 0.5,
      delay: delay,
      ease: "easeInOut",
    },
  },
});

const Hero = () => {
  return (
    <section className="bg-light overflow-hidden relative">
      <Navbar />
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 items-center min-h-[650px] px-4 lg:px-0">
        <div className="flex flex-col justify-center py-14 md:py-0 relative z-20">
          <div className="text-center md:text-left space-y-6 lg:max-w-[450px]">
            <motion.h1
              variants={FadeUp(0.6)}
              initial="initial"
              animate="animate"
              className="text-3xl lg:text-5xl font-bold leading-snug"
            >
              Let’s Learn to build a{" "}
              <span className="text-secondary">Website</span> for your business
            </motion.h1>
            <motion.p
              variants={FadeUp(0.7)}
              initial="initial"
              animate="animate"
              className="text-gray-700 text-base lg:text-lg"
            >
              Discover how you can create a professional website tailored for
              your needs in just a few easy steps.
            </motion.p>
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
                Get Started
                <IoIosArrowRoundForward className="text-xl group-hover:translate-x-2 group-hover:-rotate-45 duration-300" />
              </Link>
            </motion.div>
          </div>
        </div>
        <div className="flex justify-center items-center relative">
          <motion.img
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeInOut" }}
            src={HeroPng}
            alt="Hero Illustration"
            className="w-[400px] xl:w-[600px] relative z-10 drop-shadow"
          />
          <motion.img
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeInOut" }}
            src={Blob}
            alt="Decorative Blob"
            className="absolute -bottom-32 w-[800px] md:w-[1500px] z-[1] hidden md:block"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
