export const generateQuestionPaper = async (subjectId, totalQuestions, totalmark, difficulty, name) => {
    try {
      const response = await fetch('/api/generate-question-paper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          subject_id: subjectId,
          total_questions: totalQuestions,
          totalmark: totalmark,
          difficulty: difficulty,
          name: name, // Include examname in the request
        }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to generate question paper');
      }
  
      const data = await response.json();
      return data.paper; // Return the entire paper object
    } catch (error) {
      console.error('Error generating question paper:', error);
      throw error;
    }
  };