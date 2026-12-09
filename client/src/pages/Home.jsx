
import React, { useState } from 'react'
import Navbar from '../components/Navbar'
import { useSelector } from 'react-redux'
import { motion } from "motion/react"

import {
  BsRobot,
  BsMic,
  BsClock,
  BsBarChart,
  BsFileEarmarkText
} from "react-icons/bs"

import { HiSparkles } from 'react-icons/hi'
import AuthModel from '../components/AuthModel'
import { useNavigate } from 'react-router-dom'

import hrImg from '../assets/HR.png'
import techImg from '../assets/tech.png'
import confidencImg from '../assets/confi.png'
import creditImg from '../assets/credit.png'
import evalImg from '../assets/ai-ans.png'
import resumeImg from '../assets/resume.png'
import pdfImg from '../assets/pdf.png'
import analyticsImg from '../assets/history.png'
import Footer from '../components/Footer'


const Home = () => {

  const navigate = useNavigate()

  const [showAuth, setShowAuth] = useState(false)

  const { userData } = useSelector((state) => state.user)

  const features = [
    {
      icon: <BsRobot size={26} />,
      step: "STEP 1",
      title: "Role & Experience Selection",
      desc: "AI adjusts interview difficulty based on your selected job role and experience."
    },
    {
      icon: <BsMic size={26} />,
      step: "STEP 2",
      title: "Smart Voice Interview",
      desc: "Practice real-time interviews with dynamic follow-up questions based on your answers."
    },
    {
      icon: <BsClock size={26} />,
      step: "STEP 3",
      title: "Timer Based Simulation",
      desc: "Experience real interview pressure with smart timers and time tracking."
    },
    {
      icon: <BsBarChart size={26} />,
      step: "STEP 4",
      title: "Performance Analysis",
      desc: "Analyze your answers and improve your interview performance with AI feedback."
    },
    {
      icon: <BsFileEarmarkText size={26} />,
      step: "STEP 5",
      title: "Interview History",
      desc: "Track your previous interviews and monitor your improvement over time."
    }
  ]

  const handleNavigation = (path) => {
    if (!userData) {
      setShowAuth(true)
      return
    }

    navigate(path)
  }

  return (
    <div className="min-h-screen bg-[#f3f3f3] flex flex-col">

      <Navbar />

      <div className="flex-1 px-5 md:px-8 py-16 md:py-20">
        <div className='max-w-6xl mx-auto' >


          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="bg-white text-gray-600 text-xs md:text-sm px-4 py-2 rounded-full flex items-center gap-2 shadow-sm border border-gray-200">

              <HiSparkles
                size={18}
                className="text-green-600"
              />

              AI Powered Smart Interview Platform

            </div>
          </motion.div>

          {/* Hero Section */}
          <div className="text-center mb-24 md:mb-32">

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-6xl font-semibold leading-tight max-w-4xl mx-auto"
            >

              Practice Interviews with

              <span className="relative inline-block mt-3 md:mt-0 md:ml-3">
                <span className="bg-green-100 text-green-600 px-4 py-1 rounded-full">
                  AI Intelligence
                </span>
              </span>

            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="text-gray-500 mt-6 max-w-2xl mx-auto text-base md:text-lg leading-relaxed"
            >
              Role-based mock interviews with smart follow-ups,
              adaptive difficulty and real-time performance evaluation.
            </motion.p>

            {/* Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mt-10">

              <motion.button
                onClick={() => handleNavigation("/interview")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-black text-white px-7 py-3 rounded-full font-medium shadow-md hover:shadow-xl transition-all duration-300"
              >
                Start Interview
              </motion.button>

              <motion.button
                onClick={() => handleNavigation("/history")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-black px-7 py-3 rounded-full font-medium shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200"
              >
                History
              </motion.button>

            </div>

          </div>

          {/* Features Section */}
          <div className="max-w-7xl mx-auto mb-32">

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-2xl md:text-3xl font-semibold text-center mb-16"
            >
              How InterviewIQ.AI Works
            </motion.h2>

            <div className="flex flex-wrap justify-center items-center gap-10">

              {features.map((item, index) => (

                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.12
                  }}
                  whileHover={{
                    rotate: 0,
                    scale: 1.05,
                    y: -8
                  }}
                  className={`
                  relative bg-white rounded-3xl
                  border-2 border-green-100
                  hover:border-green-500
                  p-8 pt-12
                  w-full sm:w-80
                  min-h-[250px]
                  shadow-md hover:shadow-2xl
                  transition-all duration-300
                  ${index % 3 === 0
                      ? "rotate-[-3deg]"
                      : index % 3 === 1
                        ? "rotate-[3deg]"
                        : "rotate-[-2deg]"
                    }
                `}
                >

                  {/* Icon */}
                  <div className="
                  absolute -top-8 left-1/2
                  -translate-x-1/2
                  bg-white border-2 border-green-500
                  text-green-600
                  w-16 h-16 rounded-2xl
                  flex items-center justify-center
                  shadow-lg
                ">
                    {item.icon}
                  </div>

                  {/* Card Content */}
                  <div className="text-center mt-4">

                    <span className="text-xs font-semibold tracking-widest text-green-600">
                      {item.step}
                    </span>

                    <h3 className="text-xl font-semibold text-gray-900 mt-3 mb-4">
                      {item.title}
                    </h3>

                    <p className="text-sm text-gray-500 leading-relaxed">
                      {item.desc}
                    </p>

                  </div>

                </motion.div>

              ))}

            </div>

          </div>


          <div className='mb-32 ' >
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6
              }}
              className='text-4xl font-semibold text-center mb-16'
            >
              Advanced AI{" "}
              <span className='text-green-600' >Capabilities</span>
            </motion.h2>

            <div className='grid md:grid-cols-2 gap-10' >

              {
                [
                  {
                    image: evalImg,
                    icon: <BsBarChart size={20} />,
                    title: "AI Answer Evalution",
                    desc: "Scores communication, tecchnical accracy and confidence."
                  },
                  {
                    image: resumeImg,
                    icon: <BsFileEarmarkText size={20} />,
                    title: "Resume Based Interview",
                    desc: "Project-spacific questions based on uploaded resume."
                  }, {
                    image: pdfImg,
                    icon: <BsFileEarmarkText size={20} />,
                    title: "Downloadable PDF Report",
                    desc: " Detailed strengths, weaknesses and improvement insights."
                  }, {
                    image: evalImg,
                    icon: <BsBarChart size={20} />,
                    title: "History & Analytics",
                    desc: "Track progress with preformance graphs and topic analysis."
                  }
                ].map((item, index) => {
                  return <motion.div key={index}
                    inherit={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className='bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all'
                  >
                    <div className='flex flex-col md:flex-row items-center gap-8' >
                      <div className='w-full md:w-1/2 flex justify-center' >
                        <img src={item.image} alt={item.title} className='w-full h-auto object-contain max-h-64' />
                      </div>

                      <div className='w-full md:w-1/2' >
                        <div className='bg-green-50 text-greem-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6' >
                          {item.icon}
                        </div>
                        <h3 className='font-semibold mb-3 text-xl' >{item.title}</h3>
                        <p className='text-gray-500 text-sm leading-relaxed' >{item.desc}</p>
                      </div>
                    </div>

                  </motion.div>
                })
              }


            </div>
          </div>



          <div className='mb-32 ' >
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6
              }}
              className='text-4xl font-semibold text-center mb-16'
            >
              Multiple Interview AI{" "}
              <span className='text-green-600' >Modes</span>
            </motion.h2>

            <div className='grid md:grid-cols-2 gap-10' >

              {
                [
                  {
                    img: hrImg,

                    title: "HR Interview mode",
                    desc: "Behavioral and communication based evaluation"
                  },
                  {
                    img: techImg,
                    title: "Technical Mode",
                    desc: "Deep technical questioning based on selected role."
                  }, {
                    img: confidencImg,
                    title: "confidence Detection",
                    desc: "Basic tone and voice analysis insights. "
                  }, {
                    img: creditImg,
                    title: "Credits System",
                    desc: "Unlock preminm interview sessions easily"
                  }
                ].map((mode, index) => {
                  return <motion.div key={index}
                    inherit={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{ y: -6 }}
                    className='bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all'
                  >
                    <div className='flex items-center justify-between gap-6' >
                      <div className='w-1/2' >
                       <h3 className='font-semibold text-xl mb-3' >
                        {mode.title}
                       </h3>
                       <p className='text-gray-500 text-sm leading-relaxed' >
                        {mode.desc}
                       </p>

                      </div>
                      <div className='w-1/2 flex justify-end' >
                      <img src={mode.img} 
                      alt={mode.title}
                      className='w-28 h-28 object-contain'
                      />
                      </div>


                   
                    </div>

                  </motion.div>
                })
              }


            </div>
          </div>

        </div>

      </div>


      {/* Authentication Modal */}
      {showAuth && (
        <AuthModel
          onClose={() => setShowAuth(false)}
        />
      )}

      <Footer/>

    </div>
  )
}

export default Home
