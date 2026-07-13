import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
    },
    result: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Result',
      required: true,
    },
    certificateNumber: {
      type: String,
      unique: true,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    score: {
      type: Number,
      required: true,
    },
    grade: {
      type: String,
      default: 'A',
    },
    pdfUrl: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

certificateSchema.index({ student: 1 });
certificateSchema.index({ certificateNumber: 1 });

const Certificate = mongoose.model('Certificate', certificateSchema);
export default Certificate;
