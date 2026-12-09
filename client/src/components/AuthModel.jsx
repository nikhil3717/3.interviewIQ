
import React, { useEffect } from 'react'
import { FaTimes } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { motion } from 'motion/react'
import Auth from '../pages/Auth'

const AuthModel = ({ onClose }) => {

  const { userData } = useSelector((state) => state.user)

  useEffect(() => {
    if (userData) {
      onClose()
    }
  }, [userData, onClose])

  return (
    <div className="
      fixed inset-0 z-[999]
      flex items-center justify-center
      bg-black/40 backdrop-blur-sm
      px-4 py-6
    ">

      {/* Close Button */}
      <button
        onClick={onClose}
        className="
          absolute top-5 right-5 z-[1000]
          flex items-center justify-center
          w-10 h-10 rounded-full
          bg-white shadow-md
          text-gray-700 hover:text-red-500
          hover:bg-gray-100
          transition-all duration-300
        "
      >
        <FaTimes size={18} />
      </button>

      {/* Auth Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl"
      >
        <Auth isModel={true} />
      </motion.div>

    </div>
  )
}

export default AuthModel
