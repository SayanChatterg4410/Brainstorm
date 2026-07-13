import PDFDocument from 'pdfkit';

export const generateResultPDF = (result, student, quiz) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(24).text('Quiz Result Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).text(`Student: ${student.firstName} ${student.lastName}`);
      doc.text(`Email: ${student.email}`);
      doc.text(`Quiz: ${quiz.title}`);
      doc.text(`Date: ${new Date(result.createdAt).toLocaleDateString()}`);
      doc.moveDown();
      doc.text(`Score: ${result.obtainedMarks}/${result.totalMarks}`);
      doc.text(`Percentage: ${result.percentage.toFixed(2)}%`);
      doc.text(`Grade: ${result.grade}`);
      doc.text(`Rank: ${result.rank}`);
      doc.text(`Status: ${result.isPassed ? 'PASSED' : 'FAILED'}`);
      doc.moveDown();
      doc.text(`Correct Answers: ${result.correctAnswers}`);
      doc.text(`Wrong Answers: ${result.wrongAnswers}`);
      doc.text(`Skipped: ${result.skippedQuestions}`);
      doc.text(`Time Taken: ${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s`);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

export const generateCertificatePDF = (certificate, student, quiz) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ layout: 'landscape', margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(32).text('Certificate of Achievement', { align: 'center' });
      doc.moveDown(2);
      doc.fontSize(16).text('This is to certify that', { align: 'center' });
      doc.moveDown();
      doc.fontSize(28).text(`${student.firstName} ${student.lastName}`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(16).text(`has successfully completed "${quiz.title}"`, { align: 'center' });
      doc.text(`with a score of ${certificate.score}% (Grade: ${certificate.grade})`, { align: 'center' });
      doc.moveDown(2);
      doc.fontSize(12).text(`Certificate No: ${certificate.certificateNumber}`, { align: 'center' });
      doc.text(`Issued: ${new Date(certificate.issuedAt).toLocaleDateString()}`, { align: 'center' });
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
