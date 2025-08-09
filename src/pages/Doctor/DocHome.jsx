
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Hero2 from "../../components/Hero/Hero2";
export const FadeUp = (delay) => {
  return {
    initial: {
      opacity: 0,
      y: 50,
    },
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
  };
};
const DocHome = () => {
  
 
  const products = [
    {
      id: 1,
      name: "Exam 1",
      price: "$10",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 2,
      name: "Exam 2",
      price: "$20",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 3,
      name: "Exam 3",
      price: "$30",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 4,
      name: "Exam 1",
      price: "$10",
      image: "https://via.placeholder.com/150",
    },
    // Add more exams if needed
  ];
  const firstRowExams = products.slice(0, 3);

  return (
    <>
      <Hero2  />

      <div className="bg-gray-50 min-h-screen p-6">
        <div className="flex justify-between items-center mb-8 mt-8">
          <motion.h1
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-center flex-1"
          >
            Exams
          </motion.h1>
          <button className="bg-primary text-white px-4 py-2 rounded hover:bg-secondary">
            <Link to="/doctor/allexams"> Show More</Link>
          </button>
        </div>

        <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {firstRowExams.map((product) => (
            <motion.div
                variants={FadeUp(0.8)}
                          initial="initial"
                          animate="animate"
              key={product.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800">
                  {product.name}
                </h2>
                <p className="text-secondary font-medium mt-2">
                  {product.price}
                </p>
                <button className="mt-4 bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary-dark transition-all">
                  Register Now
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </>
  );
};

export default DocHome;
