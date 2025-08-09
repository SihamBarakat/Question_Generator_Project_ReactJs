import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Table,
  Button,
  Modal,
  message,
  Space,
  Tag,
  Descriptions,
  Badge,
  Popconfirm,
} from "antd";
import {
  ArrowLeftOutlined,
  PlusOutlined,
  EyeOutlined,
  DeleteOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";
import axios from "axios";

const DocQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      let token = localStorage.getItem('token');
      
      // First attempt with current token
      const response = await axios.get("/api/doctor/questions/all", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        withCredentials: true
      });
  
      setQuestions(response.data);
      setLoading(false);
    } catch (error) {
      if (error.response?.status === 401) {
        // Token expired - attempt refresh
        try {
          const refreshResponse = await axios.post('/api/auth/refresh', {}, {
            withCredentials: true
          });
          
          // Store new token
          const newToken = refreshResponse.data.token;
          localStorage.setItem('token', newToken);
          
          // Retry original request with new token
          const retryResponse = await axios.get("/api/doctor/questions/all", {
            headers: {
              'Authorization': `Bearer ${newToken}`,
              'Accept': 'application/json'
            },
            withCredentials: true
          });
          
          setQuestions(retryResponse.data);
          setLoading(false);
        } catch (refreshError) {
          // Refresh failed - force logout
          message.error("Session expired. Please login again");
          localStorage.removeItem('token');
          // Redirect to login
          navigate('/login');
          setLoading(false);
        }
      } else {
        message.error("Failed to fetch questions");
        setLoading(false);
      }
    }
  };

  const showQuestionDetails = async (questionId) => {
    try {
      const response = await axios.get(`/api/doctor/questions/${questionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSelectedQuestion(response.data);
      setIsModalVisible(true);
    } catch (error) {
      message.error("Failed to fetch question details");
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      await axios.delete(`/api/doctor/questions/${questionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      message.success("Question deleted successfully");
      fetchQuestions();
    } catch (error) {
      message.error("Failed to delete question");
    }
  };

  const getComplexityTag = (complexity) => {
    let color = "";
    let icon = null;
    
    switch (complexity) {
      case "Easy":
        color = "green";
        break;
      case "Medium":
        color = "orange";
        break;
      case "Hard":
        color = "red";
        icon = <QuestionCircleOutlined />;
        break;
      default:
        color = "default";
    }

    return (
      <Tag color={color} icon={icon}>
        {complexity}
      </Tag>
    );
  };

  const columns = [
    {
      title: "Question ID",
      dataIndex: "QuestionID",
      key: "QuestionID",
      width: 100,
    },
    {
      title: "Question",
      dataIndex: "Text",
      key: "Text",
      render: (text) => <span className="font-medium">{text}</span>,
      width: 300,
    },
    {
      title: "Weightage",
      dataIndex: "Weightage",
      key: "Weightage",
      align: "center",
      width: 100,
    },
    {
      title: "Complexity",
      dataIndex: "Complexity",
      key: "Complexity",
      render: (complexity) => getComplexityTag(complexity),
      align: "center",
      width: 120,
      filters: [
        { text: "easy", value: "easy" },
        { text: "medium", value: "medium" },
        { text: "hard", value: "hard" },
      ],
      onFilter: (value, record) => record.Complexity === value,
    },
    {
      title: "Department",
      dataIndex: ["department", "Name"],
      key: "department",
      render: (Name) => Name || <Tag color="default">No Department</Tag>,
      align: "center",
      width: 150,
    },
    {
      title: "Subject",
      dataIndex: ["subject", "Name"],
      key: "subject",
      render: (Name) => Name || <Tag color="default">No Subject</Tag>,
      align: "center",
      width: 150,
    },
    {
      title: "Chapter",
      dataIndex: ["chapter", "Name"],
      key: "chapter",
      render: (Name) => Name || <Tag color="default">No Chapter</Tag>,
      align: "center",
      width: 150,
    },
    {
      title: "Actions",
      key: "actions",
      fixed: "right",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => showQuestionDetails(record.id)}
          >
            Details
          </Button>
          <Popconfirm
            title="Are you sure to delete this question?"
            description="This action cannot be undone."
            icon={<QuestionCircleOutlined style={{ color: "red" }} />}
            onConfirm={() => handleDeleteQuestion(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="primary" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
      align: "center",
      width: 180,
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "16px",
        }}
      >
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Space>
          <Button type="primary" ghost>
            <Link to="/doctor/filterexams">Filter Questions</Link>
          </Button>
          <Button type="primary" icon={<PlusOutlined />}>
            <Link to="/doctor/question">Add New Question</Link>
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={questions}
        loading={loading}
        rowKey="id"
        scroll={{ x: 1300 }}
        bordered
        locale={{
          emptyText: (
            <div className="text-center py-12">
              <p className="text-lg text-gray-600 mb-4">No questions found</p>
              <Button type="primary" icon={<PlusOutlined />}>
                <Link to="/doctor/question">Create Your First Question</Link>
              </Button>
            </div>
          ),
        }}
      />

      <Modal
        title="Question Details"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
        centered
      >
        {selectedQuestion && (
          <Descriptions bordered column={1} size="middle">
            <Descriptions.Item label="Question ID">
              {selectedQuestion.id}
            </Descriptions.Item>
            <Descriptions.Item label="Question Text">
              <div className="p-2 bg-gray-50 rounded">
                {selectedQuestion.text}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Weightage">
              <Badge
                count={selectedQuestion.Weightage}
                style={{ backgroundColor: "#52c41a" }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="Complexity">
              {getComplexityTag(selectedQuestion.Complexity)}
            </Descriptions.Item>
            <Descriptions.Item label="Department">
              {selectedQuestion.department?.name || (
                <Tag color="default">Not specified</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Subject">
              {selectedQuestion.subject?.name || (
                <Tag color="default">Not specified</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Chapter">
              {selectedQuestion.chapter?.name || (
                <Tag color="default">Not specified</Tag>
              )}
            </Descriptions.Item>
            {selectedQuestion.options && (
              <Descriptions.Item label="Options">
                <div className="space-y-2">
                  {selectedQuestion.options.map((option, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded ${
                        option.isCorrect
                          ? "bg-green-50 border border-green-200"
                          : "bg-gray-50"
                      }`}
                    >
                      {option.text}
                      {option.isCorrect && (
                        <Tag color="success" className="ml-2">
                          Correct Answer
                        </Tag>
                      )}
                    </div>
                  ))}
                </div>
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default DocQuestions;