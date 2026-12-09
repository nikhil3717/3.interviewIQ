import mongoose from "mongoose"

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONDODB_URI)
    console.log("DataBase Connected")
  } catch (error) {
    console.log(`dataBase error ${error} `)
    
  }
}

export default connectDB