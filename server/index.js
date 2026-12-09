import express from "express"
import dotenv from "dotenv"
import connectDB from "./src/config/connectDB.js"
import authRouter from "./src/routes/auth.route.js"
import cookieParser from "cookie-parser"
import cors from "cors"
import userRouter from "./src/routes/user.route.js"
import interviewRouter from "./src/routes/interview.route.js"
import paymentRouter from "./src/routes/payment.route.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 6000


app.use(cors({
  origin: "https://three-interviewiq-client-mf4i.onrender.com",
  credentials: true
}))

app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/payment", paymentRouter)

app.listen(PORT, () => {
  console.log("server is running port: " + PORT)
  connectDB()
})
