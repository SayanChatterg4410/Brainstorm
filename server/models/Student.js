import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    studentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    grade: {
      type: String,
      default: '',
    },
    section: {
      type: String,
      default: '',
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    totalQuizzesAttempted: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
    certificates: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Certificate',
      },
    ],
  },
  { timestamps: true }
);

studentSchema.index({ user: 1 });
studentSchema.index({ studentId: 1 });

const Student = mongoose.model('Student', studentSchema);
export default Student;
