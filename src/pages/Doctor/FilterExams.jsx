import React, { useState } from "react";
import { Link } from "react-router-dom";
const exams = [
    { id: 1, name: "Math Exam 1", subject: "Math", difficulty: "Easy" },
    { id: 2, name: "Science Exam 1", subject: "Science", difficulty: "Medium" },
    { id: 3, name: "History Exam 1", subject: "History", difficulty: "Hard" },
    { id: 4, name: "Math Exam 2", subject: "Math", difficulty: "Hard" },
    { id: 5, name: "Science Exam 2", subject: "Science", difficulty: "Easy" },
];

const FilterExams = () => {
    const [subjectFilter, setSubjectFilter] = useState("");
    const [difficultyFilter, setDifficultyFilter] = useState("");

    const filteredExams = exams.filter(
        (exam) =>
            (subjectFilter === "" || exam.subject === subjectFilter) &&
            (difficultyFilter === "" || exam.difficulty === difficultyFilter)
    );

    return (
        <div className="bg-gray-50 min-h-screen p-6">
            <div className="flex justify-between items-center mb-8 mt-8">
                <h1 className="text-3xl font-bold text-center flex-1">Filter</h1>
                <button className="bg-primary text-white px-4  py-2 rounded hover:bg-secondary">
                    <Link to='/doctor/allexams'> Go Back</Link>
                </button>
                </div>
                <div className="space-y-2">
                    <label className="block text-gray-700">Subject:</label>
                    <select
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                    >
                        <option value="">All Subjects</option>
                        <option value="Math">Math</option>
                        <option value="Science">Science</option>
                        <option value="History">History</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="block text-gray-700">Difficulty:</label>
                    <select
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        value={difficultyFilter}
                        onChange={(e) => setDifficultyFilter(e.target.value)}
                    >
                        <option value="">All Difficulties</option>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>
                <div className="flex justify-center mt-6">
                    <button className="bg-primary text-white px-6 py-2  rounded hover:bg-secondary transition-all">
                        Filter
                    </button>

                </div>
                <div className="mt-4">
                    <h2 className="text-lg font-semibold text-gray-800">Exams:</h2>
                    {filteredExams.length > 0 ? (
                        <ul className="list-disc list-inside mt-2">
                            {filteredExams.map((exam) => (
                                <li key={exam.id} className="text-gray-700">
                                    {exam.name} ({exam.subject} - {exam.difficulty})
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No exams match the selected criteria.</p>
                    )}
                </div>
            </div>

            );
};

            export default FilterExams;
