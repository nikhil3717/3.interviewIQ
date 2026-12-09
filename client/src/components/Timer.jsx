import React from 'react'
import { buildStyles, CircularProgressbar } from "react-circular-progressbar"
import 'react-circular-progressbar/dist/styles.css'

const Timer = ({ timeLeft, totalTime }) => {
  const precentage = (timeLeft / totalTime) * 100
  return (
    <div className='w-20 h-20' >
      <CircularProgressbar
        value={precentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
          textSize: "28px",
          pathColor: "#Z10b981",
          textColor: "#ef4444",
          trailColor: "#e5e7eb"
        })}
      />
    </div>
  )
}

export default Timer