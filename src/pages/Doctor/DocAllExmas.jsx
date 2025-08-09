import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const DocAllExmas = () => {
  const [papers, setPapers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const SlideLeft = (delay) => {
    return {
      initial: {
        opacity: 0,
        x: 50,
      },
      animate: {
        opacity: 1,
        x: 0,
        transition: {
          duration: 0.3,
          delay: delay,
          ease: "easeInOut",
        },
      },
    };
  };

  const token = localStorage.getItem("token");
const userid = localStorage.getItem("userId");
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(`/doctor/exams/${userid}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch papers");

      const data = await response.json();
      setPapers(data);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching papers:", error);
      setIsLoading(false);
    }
  };

  const downloadPaper = (filePath) => {
    window.open(filePath, '_blank');
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen p-6 flex justify-center items-center">
        <div className="text-xl font-semibold">Loading your papers...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="flex justify-between items-center mb-8 mt-8">
        <h1 className="text-3xl font-bold text-center flex-1">My Generated Exam Papers</h1>
        <div className="flex space-x-4">
          <button className="bg-primary text-white px-4 py-2 rounded hover:bg-secondary">
            <Link to="/doctor/generateExam">Generate New Paper</Link>
          </button>
          <button className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
            <Link to="/doctor/home">Go Back</Link>
          </button>
        </div>
      </div>

      {papers.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">You haven't generated any exam papers yet.</p>
          <Link 
            to="/doctor/generateExam" 
            className="mt-4 inline-block bg-primary text-white px-6 py-2 rounded-lg hover:bg-secondary"
          >
            Generate Your First Paper
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {papers.map((paper, index) => (
            <motion.div
              key={paper.id}
              variants={SlideLeft(index * 0.1)}
              initial="initial"
              whileInView={"animate"}
              viewport={{ once: true }}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300 border-l-4 border-primary"
            >
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <h2 className="text-xl font-bold text-gray-800 mb-2">
                    {paper.name}
                  </h2>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    paper.status === 'Approved' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {paper.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-gray-600">
                    <span className="font-medium">Subject:</span> {paper.subject?.name || 'N/A'}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Generated:</span> {formatDate(paper.date_generated)}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Difficulty:</span> 
                    <span className={`ml-1 ${
                      paper.difficulty === 'Easy' ? 'text-green-600' :
                      paper.difficulty === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {paper.difficulty}
                    </span>
                  </p>
                </div>

                <div className="mt-6 flex justify-between">
                  <button 
                    onClick={() => downloadPaper(paper.file_path)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                  
                  {paper.status === 'Pending' && (
                    <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded">
                      Pending Approval
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocAllExmas;