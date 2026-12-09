import React from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Step3Report = ({ report }) => {
  const navigate = useNavigate();

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading Report...</p>
      </div>
    );
  }

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const questionScoreData = questionWiseScore.map((item, index) => ({
    name: `Q${index + 1}`,
    score: item?.score || 0,
  }));

  const skills = [
    { label: 'Confidence', value: confidence },
    { label: 'Communication', value: communication },
    { label: 'Correctness', value: correctness },
  ];

  let performanceText = '';
  let shortTagline = '';

  if (finalScore >= 8) {
    performanceText = 'Ready for job opportunities.';
    shortTagline = 'Excellent clarity and structured responses.';
  } else if (finalScore >= 5) {
    performanceText = 'Needs minor improvement before interviews.';
    shortTagline = 'Good foundation, refine articulation.';
  } else {
    performanceText = 'Significant improvement required.';
    shortTagline = 'Work on clarity and confidence.';
  }

  const score = finalScore;
  const percentage = Math.min(Math.max((score / 10) * 100, 0), 100);

  const DownloadPDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;

    let currentY = 25;

    // ============== TITLE ==============
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(34, 197, 94);
    doc.text('AI Interview Performance Report', pageWidth / 2, currentY, {
      align: 'center',
    });

    currentY += 5;

    // underline
    doc.setDrawColor(34, 197, 94);
    doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);

    currentY += 15;

    // ============== FINAL SCORE BOX ==============
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, currentY, contentWidth, 20, 4, 4, 'F');

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(
      `Final Score: ${finalScore}/10`,
      pageWidth / 2,
      currentY + 12,
      { align: 'center' }
    );

    currentY += 30;

    // ============== SKILLS BOX ==============
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(margin, currentY, contentWidth, 30, 4, 4, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(`Confidence: ${confidence}/10`, margin + 10, currentY + 10);
    doc.text(`Communication: ${communication}/10`, margin + 10, currentY + 18);
    doc.text(`Correctness: ${correctness}/10`, margin + 10, currentY + 26);

    currentY += 45;

    // ============== ADVICE ==============
    let advice = '';

    if (finalScore >= 8) {
      advice =
        'Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.';
    } else if (finalScore >= 5) {
      advice =
        'Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.';
    } else {
      advice =
        'Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.';
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);
    const lineHeight = 5;
    const adviceBoxHeight = Math.max(35, 22 + splitAdvice.length * lineHeight);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220);
    doc.roundedRect(margin, currentY, contentWidth, adviceBoxHeight, 4, 4, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Professional Advice', margin + 10, currentY + 10);

    doc.setFont('helvetica', 'normal');
    doc.text(splitAdvice, margin + 10, currentY + 18);

    currentY += adviceBoxHeight + 12;

    // ============== QUESTION TABLE ==============
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['#', 'Question', 'Score', 'Feedback']],
      body: questionWiseScore.map((q, i) => [
        `${i + 1}`,
        q?.question || 'Question not available',
        `${q?.score ?? 0}/10`,
        typeof q?.feedback === 'string' && q.feedback.trim() !== ''
          ? q.feedback
          : 'No feedback available.',
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 5,
        valign: 'top',
      },
      headStyles: {
        fillColor: [34, 197, 94],
        textColor: 255,
        halign: 'center',
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 55 },
        2: { cellWidth: 20, halign: 'center' },
        3: { cellWidth: 'auto' },
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251],
      },
    });

    doc.save('AI_Interview_Report.pdf');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 px-4 sm:px-6 lg:px-10 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition"
            aria-label="Back to history"
          >
            <FaArrowLeft className="text-gray-600" />
          </button>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Interview Analytics Dashboard
            </h1>
            <p className="text-gray-500 mt-1">
              AI-powered performance insights
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={DownloadPDF}
          className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl shadow-md transition-all duration-300 font-semibold text-sm sm:text-base whitespace-nowrap self-start sm:self-auto"
        >
          Download PDF
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-white rounded-3xl shadow-lg p-6 sm:p-8 text-center"
          >
            <h3 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base font-medium">
              Overall Performance
            </h3>

            <div className="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto">
              <CircularProgressbar
                value={percentage}
                text={`${score}/10`}
                styles={buildStyles({
                  textSize: '16px',
                  pathColor: '#10b981',
                  textColor: '#1f2937',
                  trailColor: '#e5e7eb',
                })}
              />
            </div>

            <div className="mt-4">
              <p className="font-semibold text-gray-800 text-sm sm:text-base">
                {performanceText}
              </p>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {shortTagline}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Skill Evaluation
            </h3>

            <div className="space-y-5">
              {skills.map((skill) => {
                const barWidth = Math.min(Math.max(skill.value * 10, 0), 100);

                return (
                  <div key={skill.label}>
                    <div className="flex justify-between mb-2 text-sm sm:text-base">
                      <span className="text-gray-700">{skill.label}</span>
                      <span className="font-semibold text-green-600">
                        {skill.value}/10
                      </span>
                    </div>

                    <div className="bg-gray-200 h-2 sm:h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-green-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
              Performance Trend
            </h3>

            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={questionScoreData}
                  margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#22c55e"
                    fill="#bbf7d0"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Question Breakdown
            </h3>

            {questionWiseScore.length === 0 ? (
              <p className="text-sm text-gray-500">
                No question-wise breakdown available yet.
              </p>
            ) : (
              <div className="space-y-6">
                {questionWiseScore.map((q, i) => {
                  const hasFeedback =
                    typeof q?.feedback === 'string' && q.feedback.trim() !== '';

                  return (
                    <div
                      key={q?.id || `${q?.question || 'q'}-${i}`}
                      className="bg-gray-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200"
                    >
                      <p className="text-xs text-gray-400 mb-1">
                        Question {i + 1}
                      </p>

                      <div className="flex items-start justify-between gap-4 sm:gap-8 mb-3">
                        <p className="font-semibold text-gray-800 text-sm sm:text-base leading-relaxed">
                          {q?.question || 'Question not available'}
                        </p>
                        <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full font-bold text-xs sm:text-sm shrink-0">
                          {q?.score ?? 0}/10
                        </div>
                      </div>

                      <div className="bg-green-50 border border-green-100 p-4 rounded-lg">
                        <p className="text-xs text-green-600 font-semibold mb-1">
                          AI Feedback
                        </p>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {hasFeedback
                            ? q.feedback
                            : 'No feedback available for this question.'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Step3Report;
