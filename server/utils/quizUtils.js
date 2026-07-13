export const calculateGrade = (percentage) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
};

export const evaluateAnswer = (question, answer) => {
  const { type, options, correctAnswer, correctAnswers, marks, negativeMarks } = question;
  let isCorrect = false;
  let marksAwarded = 0;

  switch (type) {
    case 'mcq':
    case 'image': {
      const selectedIds = answer.selectedOptions || [];
      const correctOptionIds = options.filter((o) => o.isCorrect).map((o) => o._id.toString());
      isCorrect =
        selectedIds.length === correctOptionIds.length &&
        selectedIds.every((id) => correctOptionIds.includes(id));
      marksAwarded = isCorrect ? marks : negativeMarks > 0 ? -negativeMarks : 0;
      break;
    }
    case 'true_false': {
      isCorrect = answer.textAnswer?.toLowerCase() === correctAnswer?.toLowerCase();
      marksAwarded = isCorrect ? marks : negativeMarks > 0 ? -negativeMarks : 0;
      break;
    }
    case 'fill_blank':
    case 'short_answer': {
      const userAnswer = answer.textAnswer?.trim().toLowerCase() || '';
      const acceptable = correctAnswers?.length
        ? correctAnswers.map((a) => a.trim().toLowerCase())
        : [correctAnswer?.trim().toLowerCase()];
      isCorrect = acceptable.includes(userAnswer);
      marksAwarded = isCorrect ? marks : negativeMarks > 0 ? -negativeMarks : 0;
      break;
    }
    case 'long_answer':
      marksAwarded = 0;
      isCorrect = false;
      break;
    default:
      break;
  }

  return { isCorrect, marksAwarded };
};

export const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const generateCertificateNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CERT-${timestamp}-${random}`;
};
