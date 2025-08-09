
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const GenerateExam = () => {
  const navigate = useNavigate();
  const allQuestionTypes = [
    { type: "Multiple Choice", count: 0, marks: 1 },
    { type: "True/False", count: 0, marks: 1 },
    { type: "Short Answer", count: 0, marks: 1 },
    { type: "ما جكم ما يلي", count: 0, marks: 1 },
    { type: "عددي", count: 0, marks: 1 },
    { type: "اذكري", count: 0, marks: 1 },
    { type: "رتبي", count: 0, marks: 1 },
    { type: "اكتبي", count: 0, marks: 1 }
  ];

  const [formData, setFormData] = useState({
    Name: "",
    subject: "",
    chapter_ids: [],
    department: "",
    difficulty: "medium",
    questionTypes: [],
    selectedTypes: []
  });

  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filteredChapters, setFilteredChapters] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedPaper, setGeneratedPaper] = useState(null);
  const [showTypeSelector, setShowTypeSelector] = useState(true);

  const fetchData = async (url, propertyName) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return [];
    }

    try {
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (Array.isArray(response.data)) {
        return response.data;
      } else if (response.data && Array.isArray(response.data[propertyName])) {
        return response.data[propertyName];
      } else if (response.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
      console.error(`Error fetching ${propertyName}:`, error);
      setError(`Failed to load ${propertyName}. Please try again.`);
      return [];
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const [depts, subs, chaps] = await Promise.all([
          fetchData("/api/doctor/alldepartments", "departments"),
          fetchData("/api/doctor/allsubjects", "subjects"),
          fetchData("/api/doctor/chapters", "chapters"),
        ]);

        setDepartments(depts);
        setSubjects(subs);
        setChapters(chaps);
      } catch (error) {
        console.error("Initial data loading error:", error);
        setError("Failed to initialize form. Please refresh the page.");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (formData.subject) {
      const filtered = chapters.filter(
        (chapter) => chapter.SubjectID == formData.subject
      );
      setFilteredChapters(filtered);
    } else {
      setFilteredChapters([]);
      setFormData(prev => ({ ...prev, chapter_ids: [] }));
    }
  }, [formData.subject, chapters]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.Name || !formData.subject || !formData.department) {
      setError("Please fill all required fields");
      return;
    }

    const validTypes = formData.questionTypes.filter(type => type.count > 0);
    if (validTypes.length === 0) {
      setError("Please select at least one question type with count > 0");
      return;
    }

    const invalidMarks = validTypes.some(type => type.marks < 1);
    if (invalidMarks) {
      setError("Marks per question must be at least 1");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const requestData = {
        Name: formData.Name,
        subject_id: formData.subject,
        department_id: formData.department,
        chapter_ids: formData.chapter_ids.length > 0 ? formData.chapter_ids : null,
        difficulty: formData.difficulty,
        question_types: validTypes.map(type => ({
          type: type.type,
          count: type.count,
          marks: type.marks
        }))
      };

      const response = await axios.post(
        "/api/generate-exam",
        requestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      if (response.data.success) {
        setGeneratedPaper(response.data.paper);
        setGeneratedQuestions(response.data.questions || {});
        setSuccess("Exam generated successfully!");
      }
    } catch (err) {
      console.error("Generation error:", err.response?.data);
      if (err.response?.status === 403) {
        setError("You don't have permission to perform this action.");
      } else if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        setError(err.response?.data?.message || 
               err.response?.data?.errors?.message || 
               "Failed to generate exam. Please check your inputs.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "subject" && { chapter_ids: [] }),
    }));
  };

  const handleQuestionTypeChange = (index, field, value) => {
    const updatedTypes = [...formData.questionTypes];
    updatedTypes[index][field] =
      field === "count" || field === "marks" ? Math.max(parseInt(value) || 1, 1) : value;

    setFormData((prev) => ({
      ...prev,
      questionTypes: updatedTypes,
    }));
  };

  const handleTypeSelection = (type) => {
    setFormData(prev => {
      const isSelected = prev.selectedTypes.includes(type);
      if (isSelected) {
        return {
          ...prev,
          selectedTypes: prev.selectedTypes.filter(t => t !== type),
          questionTypes: prev.questionTypes.filter(t => t.type !== type)
        };
      } else {
        const newType = allQuestionTypes.find(t => t.type === type);
        return {
          ...prev,
          selectedTypes: [...prev.selectedTypes, type],
          questionTypes: [...prev.questionTypes, { ...newType }]
        };
      }
    });
  };

  const handleChapterSelection = (chapterId) => {
    setFormData(prev => {
      const isSelected = prev.chapter_ids.includes(chapterId);
      if (isSelected) {
        return {
          ...prev,
          chapter_ids: prev.chapter_ids.filter(id => id !== chapterId)
        };
      } else {
        return {
          ...prev,
          chapter_ids: [...prev.chapter_ids, chapterId]
        };
      }
    });
  };

  const selectAllChapters = () => {
    setFormData(prev => ({
      ...prev,
      chapter_ids: filteredChapters.map(chap => chap.ChapterID)
    }));
  };

  const clearChapterSelection = () => {
    setFormData(prev => ({
      ...prev,
      chapter_ids: []
    }));
  };

  const getDisplayName = (item) => {
    return (
      item.Name ||
      item.name ||
      item.department_name ||
      item.subject_name ||
      item.chapter_name ||
      "Unnamed"
    );
  };

  const calculateTotalMarks = () => {
    return formData.questionTypes.reduce(
      (sum, type) => sum + type.count * type.marks,
      0
    );
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl p-6 bg-white rounded-xl shadow-md"
      >
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Exam Paper Generator
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Exam Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exam Name*
              </label>
              <input
                type="text"
                name="Name"
                value={formData.Name}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter exam name"
              />
            </div>

            {/* Department Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department*
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.DepartmentID} value={dept.DepartmentID}>
                    {getDisplayName(dept)}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject*
              </label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Subject</option>
                {subjects.map((sub) => (
                  <option key={sub.SubjectID} value={sub.SubjectID}>
                    {getDisplayName(sub)}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Difficulty Level*
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Chapter Selection */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chapters (Optional - Leave empty for all chapters)
            </label>
            
            {filteredChapters.length > 0 ? (
              <div className="space-y-2">
                <div className="flex space-x-2 mb-2">
                  <button
                    type="button"
                    onClick={selectAllChapters}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={clearChapterSelection}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Clear All
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {filteredChapters.map((chapter) => (
                    <div
                      key={chapter.ChapterID}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        formData.chapter_ids.includes(chapter.ChapterID)
                          ? "bg-blue-100 border-blue-500"
                          : "bg-gray-50 hover:bg-gray-100"
                      }`}
                      onClick={() => handleChapterSelection(chapter.ChapterID)}
                    >
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.chapter_ids.includes(chapter.ChapterID)}
                          readOnly
                          className="mr-2"
                        />
                        <span>{getDisplayName(chapter)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {formData.chapter_ids.length > 0 && (
                  <p className="text-sm text-gray-600 mt-2">
                    {formData.chapter_ids.length} chapter(s) selected
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                {formData.subject ? "No chapters available for the selected subject" : "Please select a subject first"}
              </p>
            )}
          </div>

          {/* Total Marks Display */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Marks
            </label>
            <div className="px-3 py-2 bg-gray-100 rounded-lg font-medium inline-block">
              {calculateTotalMarks()}
            </div>
          </div>

          {/* Question Type Selection */}
          {showTypeSelector && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">
                Select Question Types
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {allQuestionTypes.map((typeObj) => (
                  <div
                    key={typeObj.type}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.selectedTypes.includes(typeObj.type)
                        ? "bg-blue-100 border-blue-500"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                    onClick={() => handleTypeSelection(typeObj.type)}
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.selectedTypes.includes(typeObj.type)}
                        readOnly
                        className="mr-2"
                      />
                      <span>{typeObj.type}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (formData.selectedTypes.length === 0) {
                      setError("Please select at least one question type");
                      return;
                    }
                    setShowTypeSelector(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Confirm Selection
                </button>
              </div>
            </div>
          )}

          {/* Question Type Configuration */}
          {!showTypeSelector && formData.questionTypes.length > 0 && (
            <div className="mt-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-medium text-gray-900">
                  Question Types Configuration
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTypeSelector(true)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Change Types
                </button>
              </div>

              {formData.questionTypes.map((type, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Question Type
                    </label>
                    <input
                      type="text"
                      value={type.type}
                      readOnly
                      className="w-full px-3 py-2 border rounded-lg bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of Questions
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={type.count}
                      onChange={(e) =>
                        handleQuestionTypeChange(index, "count", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Marks per Question
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={type.marks}
                      onChange={(e) =>
                        handleQuestionTypeChange(index, "marks", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!showTypeSelector && (
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading || formData.questionTypes.length === 0}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition duration-200 disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Generating...
                  </>
                ) : (
                  "Generate Question Paper"
                )}
              </button>
            </div>
          )}
        </form>

        {/* Results Section */}
        {generatedPaper && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h2 className="text-xl font-semibold mb-3">
              Generated Paper: {generatedPaper.Name}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <div>
                <p className="text-sm text-gray-500">Subject</p>
                <p className="font-medium">
                  {subjects.find((s) => s.SubjectID == generatedPaper.SubjectID)
                    ?.Name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Department</p>
                <p className="font-medium">
                  {departments.find(
                    (d) => d.DepartmentID == generatedPaper.DepartmentID
                  )?.Name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Difficulty</p>
                <p className="font-medium capitalize">
                  {generatedPaper.Difficulty}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Generated On</p>
                <p className="font-medium">
                  {new Date(generatedPaper.DateGenerated).toLocaleString()}
                </p>
              </div>
            </div>

            {Object.entries(generatedQuestions).map(([type, questions]) => (
              <div key={type} className="mt-4">
                <h3 className="font-medium mb-2 text-lg border-b pb-1">
                  {type} Questions ({questions.length}) - Total:{" "}
                  {questions.reduce((sum, q) => sum + q.weightage, 0)} marks
                </h3>
                <div className="space-y-3">
                  {questions.map((q, i) => (
                    <div key={i} className="p-3 border rounded-lg bg-white">
                      <p className="font-medium">
                        Q{i + 1}: {q.Text}{" "}
                        <span className="text-blue-600">
                          ({q.weightage} marks)
                        </span>
                      </p>
                      <div className="flex justify-between text-sm text-gray-600 mt-1">
                        <span>
                          Difficulty:{" "}
                          <span className="capitalize">{q.Complexity}</span>
                        </span>
                        {q.ChapterID && (
                          <span>
                            Chapter:{" "}
                            {chapters.find((c) => c.ChapterID == q.ChapterID)
                              ?.Name || "N/A"}
                          </span>
                        )}
                      </div>
                      {q.type === "Multiple Choice" && q.options && (
                        <div className="mt-2 ml-4">
                          <p className="text-sm font-medium">Options:</p>
                          <ul className="list-disc pl-5">
                            {q.options.map((opt, optIdx) => (
                              <li
                                key={optIdx}
                                className={
                                  opt.is_correct
                                    ? "text-green-600 font-medium"
                                    : ""
                                }
                              >
                                {opt.option_text} {opt.is_correct && "(Correct)"}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-6 flex justify-end space-x-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Print Paper
              </button>
              {generatedPaper.FilePath && (
                <a
                  href={`/storage/${generatedPaper.FilePath}`}
                  download
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Download Word File
                </a>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default GenerateExam;