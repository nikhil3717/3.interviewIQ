
import fs from "fs"
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs"
import { askAi } from "../services/openRouter.service.js"
import UserModel from "../models/user.model.js"
import { Interface } from "readline/promises"
import InterviewModel from "../models/interview.model.js"
import constants from "constants"

// Analyze Resume Controller
export const analyzeResume = async (req, res) => {

  let filepath

  try {

    // Check Resume File
    if (!req.file) {
      return res.status(400).json({
        message: "Resume required"
      })
    }

    filepath = req.file.path

    // Read PDF File
    const fileBuffer = await fs.promises.readFile(filepath)

    // Convert Buffer to Uint8Array
    const uint8Array = new Uint8Array(fileBuffer)

    // Load PDF
    const pdf = await pdfjsLib.getDocument({
      data: uint8Array
    }).promise

    let resumeText = ""

    // Extract Text From All Pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {

      const page = await pdf.getPage(pageNum)

      const content = await page.getTextContent()

      const pageText = content.items
        .map(item => item.str || "")
        .join(" ")

      resumeText += pageText + "\n"
    }

    // Clean Resume Text
    resumeText = resumeText
      .replace(/\s+/g, " ")
      .trim()

    if (!resumeText) {
      return res.status(400).json({
        message: "Unable to extract text from resume"
      })
    }

    // AI Prompt
    const messages = [
      {
        role: "system",
        content: `
You are an expert resume analyzer.

Extract structured information from the user's resume.

Return ONLY valid JSON without markdown or code blocks.

Use this exact JSON structure:

{
  "role": "string",
  "experience": "string",
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}

Rules:
- Identify the most suitable job role.
- Extract total work experience if available.
- If the user is a fresher, mention Fresher.
- Extract project names.
- Extract technical and professional skills.
- Do not invent information.
- If information is missing, return an empty string or empty array.
        `
      },
      {
        role: "user",
        content: resumeText
      }
    ]

    // Get AI Response
    const aiResponse = await askAi(messages)

    // Handle AI Response
    const responseText =
      typeof aiResponse === "string"
        ? aiResponse
        : aiResponse.content

    // Clean JSON Response
    const cleanResponse = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim()

    // Parse AI JSON
    const parsed = JSON.parse(cleanResponse)

    // Send Response
    return res.status(200).json({
      message: "Resume analyzed successfully",
      role: parsed.role || "",
      experience: parsed.experience || "",
      projects: parsed.projects || [],
      skills: parsed.skills || [],
      resumeText
    })

  } catch (error) {

    console.error("Resume Analysis Error:", error)

    return res.status(500).json({
      message: "Resume analysis failed",
      error: error.message
    })

  } finally {

    // Delete Uploaded Resume
    if (filepath) {
      try {
        await fs.promises.unlink(filepath)
      } catch (error) {
        console.error("File cleanup error:", error.message)
      }
    }

  }
}



export const generateQuestion = async (req, res) => {
  try {
    let { role, experience, mode, resumeText, projects, skills } = req.body;

    role = typeof role === "string" ? role.trim() : String(role ?? "").trim();
    experience = typeof experience === "string" ? experience.trim() : String(experience ?? "").trim();
    mode = typeof mode === "string" ? mode.trim() : String(mode ?? "").trim();

    if (!role || !experience || !mode) {
      return res.status(400).json({
        message: "Role, Experience and Mode are required."
      });
    }

    const user = await UserModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. minimum 50 required."
      });
    }

    const projectText =
      Array.isArray(projects) && projects.length ? projects.join(", ") : "None";

    const skillsText =
      Array.isArray(skills) && skills.length ? skills.join(", ") : "None";

    const safeResume = typeof resumeText === "string" && resumeText.trim()
      ? resumeText.trim()
      : "None";

    const userPrompt = `
Role:${role}
Experience:${experience}
InterviewMode:${mode}
Projects:${projectText}
Skills:${skillsText}
Resume:${safeResume}
`.trim();

    if (!userPrompt) {
      return res.status(400).json({
        message: "Prompt content is empty."
      });
    }

    const messages = [
      {
        role: "system",
        content: `
You are a real human interviewer conducting a professional interview.
Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly 5 interview questions.

Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression:
Question 1 -> easy
Question 2 -> easy
Question 3 -> medium
Question 4 -> medium
Question 5 -> hard

Make questions based on the candidate's role experience, projects and resume details
        `.trim()
      },
      {
        role: "user",
        content: userPrompt
      }
    ];

    const aiResponse = await askAi(messages);
    if (!aiResponse || !aiResponse.trim()) {
      return res.status(500).json({
        message: "AI returned empty response."
      });
    }

    const questionsArray = aiResponse
      .split("\n")
      .map((q) => q.trim())
      .filter((q) => q.length > 0)
      .slice(0, 5);

    if (questionsArray.length === 0) {
      return res.status(500).json({
        message: "AI failed to generate questions."
      });
    }

    const difficulties = ["easy", "easy", "medium", "medium", "hard"];
    const timeLimits = [60, 60, 90, 90, 120];

    const interview = await InterviewModel.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      questions: questionsArray.map((q, index) => ({
        question: q,
        difficulty: difficulties[index] || "medium",
        timeLimit: timeLimits[index] || 90
      }))
    });

    user.credits -= 50;
    await user.save();

    return res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions
    });
  } catch (error) {
    return res.status(500).json({
      message: "error in Generate Question: " + error.message
    });
  }
};









const parseAiJson = (rawText) => {
  if (typeof rawText !== "string") {
    throw new Error("AI response is not a string");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned);
};

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken } = req.body;

    if (!interviewId || questionIndex === undefined || questionIndex === null) {
      return res.status(400).json({
        message: "interviewId and questionIndex are required."
      });
    }

    const interview = await InterviewModel.findById(interviewId);
    if (!interview) {
      return res.status(404).json({
        message: "Interview not found."
      });
    }

    const question = interview.questions[questionIndex];
    if (!question) {
      return res.status(400).json({
        message: "Invalid questionIndex."
      });
    }

    const cleanAnswer = typeof answer === "string" ? answer.trim() : "";

    if (!cleanAnswer) {
      question.score = 0;
      question.confidence = 0;
      question.communication = 0;
      question.correctness = 0;
      question.feedback = "You did not submit an answer.";
      question.answer = "";

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }

    if (typeof timeTaken === "number" && question.timeLimit && timeTaken > question.timeLimit) {
      question.score = 0;
      question.confidence = 0;
      question.communication = 0;
      question.correctness = 0;
      question.feedback = "Time limit exceeded. Answer not evaluated.";
      question.answer = cleanAnswer;

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }

    const messages = [
      {
        role: "system",
        content: `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence - Does the answer sound clear, confident, and well-presented?
2. Communication - Is the language simple, clear, and easy to understand?
3. Correctness - Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
        `.trim()
      },
      {
        role: "user",
        content: `
Question: ${question.question}
Answer: ${cleanAnswer}
        `.trim()
      }
    ];

    const aiResponse = await askAi(messages);
    const parsed = parseAiJson(aiResponse);

    const confidence = Number(parsed.confidence) || 0;
    const communication = Number(parsed.communication) || 0;
    const correctness = Number(parsed.correctness) || 0;
    const computedFinalScore =
      typeof parsed.finalScore === "number"
        ? Math.round(parsed.finalScore)
        : Math.round((confidence + communication + correctness) / 3);

    question.answer = cleanAnswer;
    question.confidence = confidence;
    question.communication = communication;
    question.correctness = correctness;
    question.score = computedFinalScore;
    question.feedback = parsed.feedback || "";

    await interview.save();

    return res.status(200).json({
      feedback: question.feedback,
      score: question.score
    });
  } catch (error) {
    return res.status(500).json({
      message: `Failed to submit answer: ${error.message}`
    });
  }
};


export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    if (!interviewId) {
      return res.status(400).json({
        message: "interviewId is required."
      });
    }

    const interview = await InterviewModel.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found."
      });
    }

    const totalQuestions = interview.questions.length;
    let totalScore = 0;
    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalScore += Number(q.score) || 0;
      totalConfidence += Number(q.confidence) || 0;
      totalCommunication += Number(q.communication) || 0;
      totalCorrectness += Number(q.correctness) || 0;
    });

    const finalScore = totalQuestions ? Math.round(totalScore / totalQuestions) : 0;

    const avgConfidence = totalQuestions ? Math.round(totalConfidence / totalQuestions) : 0;

    const avgCommunication = totalQuestions ? Math.round(totalCommunication / totalQuestions) : 0;

    const avgCorrectness = totalQuestions ? Math.round(totalCorrectness / totalQuestions) : 0;

    interview.finalScore = finalScore;
    interview.status = "completed";

    await interview.save();

    return res.status(200).json({
      message: "Interview completed successfully.",
      finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      }))

    });
  } catch (error) {
    return res.status(500).json({
      message: `Failed to finish interview: ${error.message}`
    });
  }
};



export const getMyInterviews = async (req, res) => {
  try {
    const interview = await InterviewModel.find({
      userId: req.userId,
    })
      .sort({ createdAt: -1 })
      .select("role experience mode finalScore status createdAt");

    return res.status(200).json(interview);
  } catch (error) {
    return res.status(500).json({
      message: `Failed to fetch interview: ${error.message}`,
    });
  }
};

export const getInterviewReport = async (req, res) => {
  try {
    const interview = await InterviewModel.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    if (
      req.userId &&
      interview.userId &&
      interview.userId.toString() !== req.userId.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized access to report" });
    }

    const questions = Array.isArray(interview.questions)
      ? interview.questions
      : [];
    const totalQuestions = questions.length;

    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    questions.forEach((q) => {
      totalConfidence += Number(q.confidence) || 0;
      totalCommunication += Number(q.communication) || 0;
      totalCorrectness += Number(q.correctness) || 0;
    });

    const avgConfidence = totalQuestions
      ? Number((totalConfidence / totalQuestions).toFixed(1))
      : 0;
    const avgCommunication = totalQuestions
      ? Number((totalCommunication / totalQuestions).toFixed(1))
      : 0;
    const avgCorrectness = totalQuestions
      ? Number((totalCorrectness / totalQuestions).toFixed(1))
      : 0;

    return res.status(200).json({
      finalScore: interview.finalScore ?? 0,
      confidence: avgConfidence,
      communication: avgCommunication,
      correctness: avgCorrectness,
      questionWiseScore: questions,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Failed to fetch interview report: ${error.message}`,
    });
  }
};