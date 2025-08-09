import Hero2 from "../../components/Hero/Hero2";
import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {

  Button,
  Modal,
  message,

  Tag,
  Descriptions,
  Badge,

} from "antd";
import {
  FilePdfOutlined,
  MailOutlined,
  RobotOutlined
} from "@ant-design/icons";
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
const AdminHome = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  useEffect(() => {
    fetchGeneratedPapers();
  }, []);

  const fetchGeneratedPapers = async () => {
    try {
      const response = await axios.get("/api/admin/generated-papers", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setPapers(response.data);
      setLoading(false);
    } catch (error) {
      message.error("Failed to fetch generated papers");
      setLoading(false);
    }
  };

  const firstRowExams = papers.slice(0, 3);
  const getRoleTagColor = (role) => {
    switch (role) {
      case "Doctor":
        return "blue";
      case "Administrator":
        return "red";
      case "System":
        return "gray";
      default:
        return "default";
    }
  };
  const downloadPaper = (filePath) => {
    // Implement download logic
    window.open(filePath, "_blank");
  };
  return (
    <>
      <Hero2 />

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
            <Link to="/admin/allexams"> Show More</Link>
          </button>
        </div>

        <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {firstRowExams.map((paper) => (
            <motion.div
              variants={FadeUp(0.8)}
              initial="initial"
              animate="animate"
              key={paper.PaperID}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300"
            >
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800">
                  {paper.Name}
                </h2>
                <div className="mt-2 space-y-2">
                  <p className="text-gray-600">
                    <span className="font-medium">Subject:</span> {paper.subject?.Name}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Department:</span> {paper.subject?.course?.department?.Name}
                  </p>
                  <Tag
                    color={
                      paper.Difficulty === "Hard"
                        ? "red"
                        : paper.Difficulty === "Medium"
                          ? "orange"
                          : "green"
                    }
                    className="mt-2"
                  >
                    {paper.Difficulty}
                  </Tag>
                  <Badge
                    status={paper.Status === "Approved" ? "success" : "processing"}
                    text={paper.Status || "Pending"}
                    className="ml-2"
                  />
                </div>
                <button
                  onClick={() => {
                    setSelectedPaper(paper);
                    setIsModalVisible(true);
                  }}
                  className="mt-4 bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary-dark transition-all"
                >
                  View Details
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <Modal
          title="Paper Details"
          visible={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
          width={800}
        >
          {selectedPaper && (
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Paper ID">
                {selectedPaper.PaperID}
              </Descriptions.Item>
              <Descriptions.Item label="Name">
                {selectedPaper.Name}
              </Descriptions.Item>
              <Descriptions.Item label="Subject">
                {selectedPaper.subject?.Name} (
                {selectedPaper.subject?.course?.department?.Name})
              </Descriptions.Item>
              <Descriptions.Item label="Generated By">
                {selectedPaper.creator ? (
                  <>
                    {selectedPaper.creator.Name} ({selectedPaper.creator.Email})
                    <br />
                    <Tag color={getRoleTagColor(selectedPaper.creator.Role)}>
                      {selectedPaper.creator.Role}
                    </Tag>
                  </>
                ) : selectedPaper.CreatedBy ? (
                  <>
                    Doctor ID: {selectedPaper.CreatedBy}
                    <br />
                    <Tag color="blue">Doctor</Tag>
                  </>
                ) : (
                  <>
                    <RobotOutlined /> System Generated
                  </>
                )}
              </Descriptions.Item>
              {selectedPaper.approvedByAdmin && (
                <Descriptions.Item label="Approved By">
                  {selectedPaper.approvedByAdmin?.Name} (
                  {selectedPaper.approvedByAdmin?.Email})
                  <br />
                  Role: Administrator
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Date Generated">
                {new Date(selectedPaper.DateGenerated).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Difficulty">
                <Tag
                  color={
                    selectedPaper.Difficulty === "Hard"
                      ? "red"
                      : selectedPaper.Difficulty === "Medium"
                        ? "orange"
                        : "green"
                  }
                >
                  {selectedPaper.Difficulty}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Badge
                  status={
                    selectedPaper.Status === "Approved" ? "success" : "processing"
                  }
                  text={selectedPaper.Status || "Pending"}
                />
              </Descriptions.Item>
              {selectedPaper.FilePath && (
                <Descriptions.Item label="Document">
                  <Button
                    icon={<FilePdfOutlined />}
                    onClick={() => downloadPaper(selectedPaper.FilePath)}
                  >
                    Download PDF
                  </Button>
                </Descriptions.Item>
              )}
              {selectedPaper.recipientEmails &&
                selectedPaper.recipientEmails.length > 0 && (
                  <Descriptions.Item label="Sent To">
                    <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                      {selectedPaper.recipientEmails.map((email, index) => (
                        <Tag key={index} icon={<MailOutlined />}>
                          {email.EmailAddress} (Sent:{" "}
                          {new Date(email.SentDate).toLocaleDateString()})
                        </Tag>
                      ))}
                    </div>
                  </Descriptions.Item>
                )}
            </Descriptions>
          )}
        </Modal>
      </div>
    </>
  );
};

export default AdminHome;
