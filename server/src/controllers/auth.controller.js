import { response } from "express"
import genToken from "../config/token.js"
import UserModel from "../models/user.model.js"



export const googleAuth = async (req, res) => {
  try {
    const { name, email } = req.body

    let user = await UserModel.findOne({ email })
    if (!user) {
      user = await UserModel.create({
        name, email

      })
    }

    let token = await genToken(user._id)

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(200).json(user)


  } catch (error) {
    return res.status(500).json({ message: `Google auth error : ${error}` })
  }
}



export const logOut = async (req, res) => {
  try {
    res.clearCookie("token")
    return res.status(200).json({
      message: "logout Successfully"
    })
  } catch (error) {
    return res.status(500).json({ message: `Logout  error : ${error}` })
  }
}