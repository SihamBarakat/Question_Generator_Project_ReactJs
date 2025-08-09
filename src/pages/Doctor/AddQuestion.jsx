import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  Select,
  Divider,
  message,
  Card,
  Space,
  InputNumber,
  Radio,
  Row,
  Col,
  Spin,
  Checkbox,
} from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
import axios from "axios";

const { Option } = Select;
const { TextArea } = Input;

const AddQuestion = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [fetchingChapters, setFetchingChapters] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const token = localStorage.getItem("token");
 
  const api = axios.create({
    baseURL: "/api",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setFetching(true);
        const response = await api.get("/doctor/allsubjects");

        // Debug the response structure
        console.log("API Response:", response);
        console.log("Response Data:", response.data);

        // Handle different response structures
        let subjectData = [];

        if (Array.isArray(response.data)) {
          // Case 1: Direct array response
          subjectData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          // Case 2: Wrapped in data property
          subjectData = response.data.data;
        } else if (response.data && Array.isArray(response.data.subjects)) {
          // Case 3: Wrapped in subjects property
          subjectData = response.data.subjects;
        } else {
          console.error("Unexpected response structure:", response.data);
          message.error("Unexpected data format from server");
          return;
        }

        const processedSubjects = subjectData.map((sub) => ({
          id: sub.id || sub._id,
          name: sub.name || sub.subject_name || sub.Name || `Subject ${sub.id}`,
        }));

        console.log("Processed Subjects:", processedSubjects);
        setSubjects(processedSubjects);

        // Load saved subject if exists
        const savedSubjectId = localStorage.getItem("selectedSubjectId");
        if (savedSubjectId) {
          setSelectedSubject(savedSubjectId);
          form.setFieldsValue({ subject: savedSubjectId });
          await fetchChapters(savedSubjectId);
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
        message.error("Failed to load subjects");
      } finally {
        setFetching(false);
      }
    };
    fetchInitialData();
  }, []);

  const fetchChapters = async (subjectId) => {
    if (!subjectId) return;

    try {
      setFetchingChapters(true);
      const response = await api.get(
        `/doctor/chapters?subject_id=${subjectId}`
      );

      const chapterData = response.data?.data || [];
      setChapters(
        chapterData.map((chapter) => ({
          id: chapter.id,
          name: chapter.name || "Unnamed Chapter",
        }))
      );
    } catch (error) {
      console.error("Chapter fetch error:", error);
      message.error(
        error.response?.data?.message || "Failed to fetch chapters"
      );
    } finally {
      setFetchingChapters(false);
    }
  };

  const handleSubjectChange = async (subjectId) => {
    console.log("Selected subject ID:", subjectId);
    console.log("Type of subjectId:", typeof subjectId);

    // Save to localStorage
    localStorage.setItem("selectedSubjectId", subjectId);

    // Debug form values before reset
    console.log("Form values before reset:", form.getFieldsValue());

    form.setFieldsValue({
      subject: subjectId, // Make sure to set the form field
      chapters: undefined,
    });

    // Debug form values after reset
    console.log("Form values after reset:", form.getFieldsValue());

    setChapters([]);
    setSelectedSubject(subjectId);

    if (!subjectId) {
      localStorage.removeItem("selectedSubjectId");
      return;
    }

    await fetchChapters(subjectId);
  };

  const handleSelectAllChapters = () => {
    const allChapterIds = chapters.map((chapter) => chapter.id);
    form.setFieldsValue({ chapters: allChapterIds });
  };

  const handleTypeChange = (type) => {
    if (type !== "MCQ") form.setFieldsValue({ options: [] });
    if (type !== "TrueFalse")
      form.setFieldsValue({ trueFalseCorrect: undefined });
    if (type !== "FillInBlank") form.setFieldsValue({ blanks: [] });
  };

  const onFinish = async (values) => {
    try {
      setLoading(true);

      const payload = {
        text: values.text,
        weightage: values.weightage,
        complexity: values.complexity,
        type: values.type,
        subject_id: values.subject,
        chapter_ids: values.chapters || [],
      };

      if (values.type === "MCQ") {
        payload.options = values.options || [];
      } else if (values.type === "TrueFalse") {
        payload.correct_answer = values.trueFalseCorrect;
      } else if (values.type === "FillInBlank") {
        payload.blanks = values.blanks || [];
      }

      await api.post("/doctor/questions/addquestion", payload);
      message.success("Question added successfully");
      form.resetFields();
      navigate("/doctor/questions");
    } catch (error) {
      console.error("Submission error:", error);
      message.error(error.response?.data?.message || "Failed to add question");
    } finally {
      setLoading(false);
    }
  };

  if (fetching && subjects.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" tip="Loading initial data..." />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Button
        onClick={() => navigate(-1)}
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 16 }}
      >
        Back to Questions
      </Button>

      <Card title="Add New Question" bordered={false}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="text"
            label="Question Text"
            rules={[{ required: true, message: "Please input question text!" }]}
          >
            <TextArea rows={4} placeholder="Enter question text" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="weightage"
                label="Weightage"
                rules={[{ required: true, message: "Please input weightage!" }]}
              >
                <InputNumber min={1} max={10} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="complexity"
                label="Complexity"
                rules={[
                  { required: true, message: "Please select complexity!" },
                ]}
              >
                <Select placeholder="Select complexity">
                  <Option value="Easy">Easy</Option>
                  <Option value="Medium">Medium</Option>
                  <Option value="Hard">Hard</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="type"
                label="Question Type"
                rules={[
                  { required: true, message: "Please select question type!" },
                ]}
              >
                <Select placeholder="Select type" onChange={handleTypeChange}>
                  <Option value="MCQ">Multiple Choice</Option>
                  <Option value="TrueFalse">True/False</Option>
                  <Option value="ShortAnswer">Short Answer</Option>
                  <Option value="FillInBlank">Fill in the Blank</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Subject Information</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="subject"
                label="المادة"
                rules={[
                  {
                    required: true,
                    message: "الرجاء اختيار المادة",
                  },
                ]}
              >
                <Select
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={handleSubjectChange}
                >
                  {subjects.map((subject) => (
                    <Option
                      key={subject.id}
                      value={String(subject.id)} // Ensure string value
                    >
                      {subject.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="chapters"
                label="Chapters"
                rules={[
                  {
                    required: true,
                    message: "Please select at least one chapter",
                  },
                ]}
              >
                <Select
                  mode="multiple"
                  placeholder={
                    selectedSubject
                      ? fetchingChapters
                        ? "Loading chapters..."
                        : "Select chapters"
                      : "Please select a subject first"
                  }
                  loading={fetchingChapters}
                  disabled={!selectedSubject || fetchingChapters}
                  showSearch
                  optionFilterProp="children"
                  dropdownRender={(menu) => (
                    <div>
                      <div
                        style={{ padding: "4px 8px 8px", cursor: "pointer" }}
                        onClick={handleSelectAllChapters}
                      >
                        <Checkbox
                          checked={
                            form.getFieldValue("chapters")?.length ===
                              chapters.length && chapters.length > 0
                          }
                        >
                          Select All
                        </Checkbox>
                      </div>
                      {menu}
                    </div>
                  )}
                >
                  {chapters.map((chapter) => (
                    <Option key={chapter.id} value={chapter.id}>
                      {chapter.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            noStyle
            shouldUpdate={(prev, current) => prev.type !== current.type}
          >
            {({ getFieldValue }) => (
              <>
                {getFieldValue("type") === "MCQ" && (
                  <>
                    <Divider orientation="left">
                      Multiple Choice Options
                    </Divider>
                    <Form.List name="options">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space
                              key={key}
                              style={{ display: "flex", marginBottom: 8 }}
                              align="baseline"
                            >
                              <Form.Item
                                {...restField}
                                name={[name, "text"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Missing option text",
                                  },
                                ]}
                              >
                                <Input placeholder="Option text" />
                              </Form.Item>
                              <Form.Item
                                {...restField}
                                name={[name, "isCorrect"]}
                                valuePropName="checked"
                              >
                                <Checkbox>Correct</Checkbox>
                              </Form.Item>
                              <Button onClick={() => remove(name)} danger>
                                Remove
                              </Button>
                            </Space>
                          ))}
                          <Form.Item>
                            <Button type="dashed" onClick={() => add()} block>
                              Add Option
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>
                  </>
                )}

                {getFieldValue("type") === "TrueFalse" && (
                  <>
                    <Divider orientation="left">True/False Options</Divider>
                    <Form.Item
                      name="trueFalseCorrect"
                      label="Correct Answer"
                      rules={[
                        {
                          required: true,
                          message: "Please select correct answer",
                        },
                      ]}
                    >
                      <Radio.Group>
                        <Radio value={true}>True</Radio>
                        <Radio value={false}>False</Radio>
                      </Radio.Group>
                    </Form.Item>
                  </>
                )}

                {getFieldValue("type") === "FillInBlank" && (
                  <>
                    <Divider orientation="left">
                      Fill in the Blank Options
                    </Divider>
                    <Form.List name="blanks">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map(({ key, name, ...restField }) => (
                            <Space
                              key={key}
                              style={{ display: "flex", marginBottom: 8 }}
                              align="baseline"
                            >
                              <Form.Item
                                {...restField}
                                name={[name, "text"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Missing blank text",
                                  },
                                ]}
                              >
                                <Input placeholder="Correct answer for blank" />
                              </Form.Item>
                              <Button onClick={() => remove(name)} danger>
                                Remove
                              </Button>
                            </Space>
                          ))}
                          <Form.Item>
                            <Button type="dashed" onClick={() => add()} block>
                              Add Blank Answer
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Form.List>
                  </>
                )}
              </>
            )}
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<SaveOutlined />}
              >
                Save Question
              </Button>
              <Button onClick={() => form.resetFields()}>Reset</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AddQuestion;
