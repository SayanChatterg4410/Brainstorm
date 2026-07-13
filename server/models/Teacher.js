import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
    },
    department: {
      type: String,
      default: '',
    },
    specialization: {
      type: String,
      default: '',
    },
    subjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    totalQuizzesCreated: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
  },
  { timestamps: true }
);

teacherSchema.index({ user: 1 });

const Teacher = mongoose.model('Teacher', teacherSchema);
export default Teacher;
