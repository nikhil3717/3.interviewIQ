import React, { useEffect, useRef, useState, useCallback } from "react";
import maleVideo from "../assets/video/male-ai.mp4";
import femaleVideo from "../assets/video/female-ai.mp4";
import Timer from "./Timer";
import { motion } from "motion/react";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import axios from "axios";
import { ServerUrl } from "../App";
import { BsArrowLeft, BsArrowRight } from "react-icons/bs";

const Step2Interview = ({ interviewData, onFinish }) => {
  const { interviewId, questions = [], userName } = interviewData || {};

  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const recognitionRef = useRef(null);
  const isMountedRef = useRef(true);
  const hasStartedRef = useRef(false);
  const isMicOnRef = useRef(isMicOn);
  const isAIPlayingRef = useRef(false);

  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");

  const videoRef = useRef(null);

  const currentQuestion = questions[currentIndex];
  const totalTime = currentQuestion?.timeLimit || 60;

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  useEffect(() => {
    isAIPlayingRef.current = isAIPlaying;
  }, [isAIPlaying]);

  const startMic = useCallback(() => {
    if (recognitionRef.current && !isAIPlayingRef.current && isMicOnRef.current) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        // Ignore InvalidStateError if already started
      }
    }
  }, []);

  const stopMic = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        // Ignore if already stopped
      }
    }
  }, []);

  const toggleMic = () => {
    setIsMicOn((prev) => {
      const next = !prev;
      if (next) {
        startMic();
      } else {
        stopMic();
      }
      return next;
    });
  };

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const femaleVoice = voices.find((v) =>
        ["zira", "samantha", "female"].some((name) =>
          v.name.toLowerCase().includes(name)
        )
      );

      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }

      const maleVoice = voices.find((v) =>
        ["david", "mark", "male"].some((name) =>
          v.name.toLowerCase().includes(name)
        )
      );

      if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
        return;
      }

      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    setTimeLeft(currentQuestion?.timeLimit || 60);
  }, [currentIndex, currentQuestion]);

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;

  /* ----------- SPEAK FUNCTION -------------- */
  const speakText = useCallback(
    (text) => {
      return new Promise((resolve) => {
        if (
          !text ||
          !isMountedRef.current ||
          typeof window === "undefined" ||
          !window.speechSynthesis
        ) {
          resolve();
          return;
        }

        window.speechSynthesis.cancel();

        const humanText = text
          .replace(/,/g, ", ... ")
          .replace(/\./g, ". ... ");

        const utterance = new SpeechSynthesisUtterance(humanText);

        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        utterance.volume = 1;

        let settled = false;
        const cleanup = () => {
          if (settled) return;
          settled = true;
          if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
          }
          setIsAIPlaying(false);
          isAIPlayingRef.current = false;
          setSubtitle("");
          resolve();

          if (isMountedRef.current && isMicOnRef.current) {
            startMic();
          }
        };

        utterance.onstart = () => {
          stopMic();
          setIsAIPlaying(true);
          isAIPlayingRef.current = true;
          setSubtitle(text);
          videoRef.current?.play().catch(() => { });
        };

        utterance.onend = cleanup;
        utterance.onerror = cleanup;

        window.speechSynthesis.speak(utterance);
      });
    },
    [selectedVoice, startMic, stopMic]
  );

  useEffect(() => {
    if (!selectedVoice || hasStartedRef.current) return;
    hasStartedRef.current = true;

    const runIntro = async () => {
      await speakText(
        `Hi ${userName || "there"}, it's great to meet you today. I hope you're feeling confident and ready.`
      );

      await speakText(
        "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin."
      );

      if (isMountedRef.current) {
        setIsIntroPhase(false);
      }
    };

    runIntro();
  }, [selectedVoice, userName, speakText]);

  useEffect(() => {
    if (isIntroPhase || !selectedVoice || !currentQuestion) return;

    let cancelled = false;
    const askQuestion = async () => {
      await new Promise((r) => setTimeout(r, 800));
      if (cancelled) return;

      if (currentIndex === questions.length - 1 && questions.length > 1) {
        await speakText("Alright, this one might be a bit more challenging.");
        if (cancelled) return;
      }

      await speakText(currentQuestion.question);
    };

    askQuestion();

    return () => {
      cancelled = true;
    };
  }, [isIntroPhase, currentIndex, currentQuestion, questions.length, selectedVoice, speakText]);

  useEffect(() => {
    if (isIntroPhase || !currentQuestion || isSubmitting || feedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isIntroPhase, currentIndex, currentQuestion, isSubmitting, feedback]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript =
        event.results[event.results.length - 1]?.[0]?.transcript || "";
      if (transcript) {
        setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognitionRef.current = recognition;
  }, []);

  const submitAnswer = useCallback(async () => {
    if (isSubmitting || !currentQuestion) return;
    stopMic();
    setIsSubmitting(true);

    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/submit-answer`,
        {
          interviewId,
          questionIndex: currentIndex,
          answer,
          timeTaken: Math.max(0, (currentQuestion.timeLimit || 60) - timeLeft),
        },
        { withCredentials: true }
      );

      const nextFeedback = result.data.feedback || "Answer submitted.";
      setFeedback(nextFeedback);
      await speakText(nextFeedback);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    currentQuestion,
    stopMic,
    interviewId,
    currentIndex,
    answer,
    timeLeft,
    speakText,
  ]);

  const finishInterview = useCallback(async () => {
    if (isFinishing) return;
    setIsFinishing(true);
    stopMic();
    setIsMicOn(false);
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    try {
      const result = await axios.post(
        `${ServerUrl}/api/interview/finish`,
        { interviewId },
        { withCredentials: true }
      );
      console.log(result.data);
      onFinish?.(result.data);
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message ||
          "Failed to generate report. Please try again."
      );
    } finally {
      if (isMountedRef.current) {
        setIsFinishing(false);
      }
    }
  }, [isFinishing, stopMic, interviewId, onFinish]);

  const handleNext = async () => {
    if (isFinishing) return;

    if (currentIndex + 1 >= questions.length) {
      await finishInterview();
      return;
    }

    setAnswer("");
    setFeedback("");
    await speakText("Alright, let's move to the next question.");
    setCurrentIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return;

    if (timeLeft === 0 && !isSubmitting && !feedback) {
      submitAnswer();
    }
  }, [timeLeft, isIntroPhase, currentQuestion, isSubmitting, feedback, submitAnswer]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.abort();
        } catch (error) {
          // Ignore cleanup errors
        }
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
        {/* Video section */}
        <div className="w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-b lg:border-b-0 lg:border-r border-gray-200">
          <div className="w-full max-w-md rounded-2xl overflow-hidden">
            <video
              src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
          </div>

          {/* Subtitle */}
          {subtitle && (
            <p className="w-full max-w-md text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-xl p-3">
              {subtitle}
            </p>
          )}

          {/* Time & status card */}
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Interview Status</span>
              {isAIPlaying && (
                <span className="text-sm font-semibold text-emerald-600">
                  AI Speaking
                </span>
              )}
            </div>

            <div className="h-px bg-gray-200" />

            <div className="flex justify-center">
              <Timer timeLeft={timeLeft} totalTime={totalTime} />
            </div>

            <div className="h-px bg-gray-200" />

            <div className="grid grid-cols-2 gap-6 text-center">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-emerald-600">
                  {questions.length ? currentIndex + 1 : 0}
                </span>
                <span className="text-xs text-gray-400">Current Question</span>
              </div>

              <div className="flex flex-col">
                <span className="text-2xl font-bold text-emerald-600">
                  {questions.length}
                </span>
                <span className="text-xs text-gray-400">Total Questions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Text section */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative">
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-6">
            AI Smart Interview
          </h2>

          {!isIntroPhase && (
            <div className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs sm:text-sm text-gray-400 mb-2">
                Question {questions.length ? currentIndex + 1 : 0} of{" "}
                {questions.length}
              </p>
              <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed">
                {currentQuestion?.question || "No question available."}
              </div>
            </div>
          )}

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="flex-1 min-h-[160px] bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800"
          />

          {!feedback ? (
            <div className="flex items-center gap-4 mt-6">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={toggleMic}
                aria-label={isMicOn ? "Mute microphone" : "Unmute microphone"}
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg"
              >
                {isMicOn ? (
                  <FaMicrophone size={20} />
                ) : (
                  <FaMicrophoneSlash size={20} />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={isSubmitting || isIntroPhase}
                onClick={submitAnswer}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </motion.button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm"
            >
              <p className="text-emerald-700 font-medium mb-4">{feedback}</p>

              <button
                type="button"
                disabled={isFinishing}
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isFinishing
                  ? "Generating Report..."
                  : currentIndex + 1 >= questions.length
                  ? "Finish & View Report"
                  : "Next Question"}{" "}
                <BsArrowRight size={20} />
              </button>
            </motion.div>
          )}
        </div> 
      </div>
    </div>
  );
};

export default Step2Interview;