import User from "../model/User.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"

export const Login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body

    // Validasyon
    if (!email || !password) {
      return res.status(400).json({ message: "Email ve şifre gereklidir" })
    }

    // JWT_SECRET kontrolü
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Sunucu yapılandırma hatası" })
    }
    
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: "Email veya şifre hatalı" })
    }
    
    //güvenlik için iki yerdeki hataya da email veya şifre hatalı yazıyoruz
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) {
      return res.status(401).json({ message: "Email veya şifre hatalı" })
    }

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: rememberMe ? "30d" : "1d" }
    )

    res.cookie("token", token, {
      httpOnly: true, //JS document.cookie ile okuyamaz
      secure: false, // prod'da true, hhtps'te true olcak, localde false
      sameSite: "lax", // localhost'ta farklı portlar için lax gerekli
      maxAge: rememberMe
        ? 1000 * 60 * 60 * 24 * 30
        : 1000 * 60 * 60 * 24
    })

    res.json({ 
      success: true, 
      message: "Giriş başarılı",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: !!user.isAdmin
      }
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ message: "Sunucu hatası" })
  }
}

export const Logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax"
  })
  res.json({ success: true, message: "Çıkış yapıldı" })
}

export const Me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password") //password harici bilgileri getir
    if (!user) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" })
    }
    res.json({ 
      ok: true, 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: !!user.isAdmin
      }
    })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ message: "Sunucu hatası" })
  }
}

export const Register = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Validasyon
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Tüm alanlar gereklidir" })
    }

    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(400).json({ message: "Kullanıcı zaten var" })
    }

    const hashedPassword = await bcrypt.hash(password, 10) 

    await User.create({
      name,
      email,
      password: hashedPassword
    })

    res.json({ success: true, message: "Kayıt başarılı" })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ message: "Kayıt sırasında bir hata oluştu" })
  }
}