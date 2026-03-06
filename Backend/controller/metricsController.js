import Visitor from "../model/Visitor.js"
import ActiveUser from "../model/ActiveUser.js"
import jwt from "jsonwebtoken"

// İP bazlı ziyaretçi kaydı
export const recordVisit = async (req, res) => {
  try {
    const forwarded = req.headers["x-forwarded-for"]
    let ip = "unknown"
    if (forwarded) {   
      const f = Array.isArray(forwarded) ? forwarded[0] : forwarded //array mi string mi 
      ip = f.split(",")[0].trim()
    } else if (req.ip) {  // Express'in sağladığı ip
      ip = req.ip
    } else if (req.connection?.remoteAddress) {  // Doğrudan bağlantıdan ip
      ip = req.connection.remoteAddress
    }

    // ziyaretçi kaydı oluştur veya güncelle
    const now = new Date()
    const existing = await Visitor.findOne({ ip })
    if (!existing) {
      await Visitor.create({ ip, firstSeen: now, lastSeen: now })
    } else {
      existing.lastSeen = now
      await existing.save()
    }

    // JWT ile oturum doğrulama 
    try {
      const token = req.cookies?.token || req.headers?.authorization?.split(" ")[1]
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        if (decoded?.id) req.user = decoded   
      }
    } catch (e) {
      //token yoksa devam et
    }

    // Oturum varsa aktif kullanıcı kaydını güncelle
    if (req.user?.id) {
      const userId = req.user.id
      await ActiveUser.updateOne(
        { user: userId },
        { $set: { lastSeen: now, ip } },
        { upsert: true }
      )
    }

    return res.json({ success: true })
  } catch (err) {
    console.error("recordVisit error:", err)
    return res.status(500).json({ error: "Bir hata oluştu" })
  }
}

// Admin için istatistik verileri
export const getMetricsForAdmin = async (req, res) => {
  try {
    if (!req.user?.isAdmin) return res.status(403).json({ error: "Yetki yok" })

    // Toplam ziyaretçi sayısı
    const visitorCount = await Visitor.countDocuments()

    //5 dakika içindeki aktifler
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)

    // Aktif oturum açmış kullanıcı sayısı
    const activeAuthCount = await ActiveUser.countDocuments({ lastSeen: { $gte: fiveMinutesAgo } })

    // İki kere saymamk için  
    const activeAuthIps = await ActiveUser.find({ lastSeen: { $gte: fiveMinutesAgo }, ip: { $exists: true, $ne: null } }).distinct("ip")
    
    // Anonim ziyaretçi sayısı
    const anonRecentCount = await Visitor.countDocuments({ lastSeen: { $gte: fiveMinutesAgo }, ip: { $nin: activeAuthIps } })

    const onlineCount = activeAuthCount + anonRecentCount

    return res.json({ success: true, visitorCount, onlineCount, activeAuthCount, anonRecentCount })
  } catch (err) {
    console.error("getMetricsForAdmin error:", err)
    return res.status(500).json({ error: "Bir hata oluştu" })
  }
}
