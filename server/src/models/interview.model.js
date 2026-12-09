import mongoose from "mongoose";

const questionsSchema = new mongoose.Schema({
  question: { type: String, required: true },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
  timeLimit: { type: Number, default: 60 },
  answer: { type: String, default: "" },
  feedback: { type: String, default: "" },
  score: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  correctness: { type: Number, default: 0 }
});

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: String,
      required: true,
      trim: true
    },
    mode: {
      type: String,
      enum: ["HR", "Technical"],
      required: true,
      trim: true
    },
    resumeText: {
      type: String,
      default: ""
    },
    questions: {
      type: [questionsSchema],
      default: []
    },
    finalScore: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["Incompleted", "completed"],
      default: "Incompleted"
    }
  },
  { timestamps: true }
);

const InterviewModel = mongoose.model("interview", interviewSchema);

export default InterviewModel;