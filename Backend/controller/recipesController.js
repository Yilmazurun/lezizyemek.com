import Recipe from "../model/Recipe.js"
import User from "../model/User.js"
import cloudinary from "../config/claudinary.js";


export const homeTarif= async (req,res)=>{
    try{
        // Sadece onaylanmış tarifleri göster
        const list = await Recipe.find({ approved: true })
        .populate("author","name email")
        .sort({SaveCount: -1})

        return res.json(list)
    }
    catch(err){
        res.status(500).json({error: "Bir hata oluştu"})
    }
}

export const getRecipeBySlug = async (req, res) => {
    try {
        const { slug } = req.params
        const recipe = await Recipe.findOne({ slug })
            .populate("author", "name email")
        
        if (!recipe) {
            return res.status(404).json({ error: "Tarif bulunamadı" })
        }

        // Eğer tarif onaylı değilse yalnızca admin görebilir
        if (!recipe.approved) {
            if (!req.user || !req.user.isAdmin) {
                return res.status(404).json({ error: "Tarif bulunamadı" })
            }
        }

        return res.json(recipe)
    } catch (err) {
        console.error("Tarif getirme hatası:", err)
        res.status(500).json({ error: "Bir hata oluştu" })
    }
}

export const TarifOlustur = async(req,res)=>{
    try{
        // Kullanıcı doğrulaması
        if (!req.user) {
            return res.status(401).json({ success: false, error: "Giriş gerekli" })
        }

        // Görsel dosyası kontrolü
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "Görsel dosyası yüklenmedi"
            })
        }
        // Cloudinary'a yükleme
        let uploadResult
        try {
            uploadResult = await cloudinary.uploader.upload(
                `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
                { folder: "recipes" }
            )
        } catch (uploadErr) {
            console.error("Cloudinary upload error:", uploadErr)
            return res.status(500).json({ success: false, error: "Görsel yüklenirken hata oluştu", details: uploadErr.message })
        }

        if (!uploadResult?.secure_url) {
            return res.status(500).json({
                success: false,
                error: "Görsel yüklenemedi"
            });
        }

        const imageUrl = uploadResult.secure_url;


        // Slug işlemi, SEO uyumlu olması içins
        let slug = req.body.title
            ?.toLowerCase()
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ı/g, "i")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || "tarif"
        
        // Benzersiz id
        const uniqueId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
        slug = slug + "-" + uniqueId
        
        // Slug'ın unique olduğundan emin ol
        let finalSlug = slug
        let counter = 1
        while (await Recipe.exists({ slug: finalSlug })) {
            finalSlug = slug + "-" + counter
            counter++
        }

        // Malzemeler ve adımları parse et (JSON string olarak geliyorsa)
        let malzemeler = req.body.malzemeler
        let steps = req.body.steps
        
        if (typeof malzemeler === 'string') {
            try {
                malzemeler = JSON.parse(malzemeler)
            } catch (e) {
                malzemeler = malzemeler.split(',').map(m => m.trim()).filter(m => m)
            }
        }
        
        
        if (typeof steps === 'string') {
            try {
                steps = JSON.parse(steps)
            } catch (e) {
                steps = steps.split(',').map(s => s.trim()).filter(s => s)
            }
        }

        const newRecipe = await Recipe.create({
            title: req.body.title,
            image: imageUrl,
            porsiyon: req.body.porsiyon,
            sure: req.body.sure,
            kategori: req.body.kategori,
            malzemeler: malzemeler,
            steps: steps,
            slug: finalSlug,
            author: req.user.id, // Auth middleware'den gelen kullanıcı ID'si
            approved: req.user?.isAdmin ? true : false
        })
        return res.status(201).json({
            success: true,
            recipe: newRecipe
        })
    }
    catch(err){
        console.error("Tarif oluşturma hatası:", err)
        res.status(500).json({
            success:false,
            error: "Bir hata oluştu",
            details: err.message
        })
    }
}

//onay bekleyen tarifler
export const pendingRecipes = async (req, res) => {
    try {
        if (!req.user?.isAdmin) return res.status(403).json({ error: "Yetki yok" })
        const list = await Recipe.find({ approved: false }).populate("author", "name email")
        return res.json({ success: true, recipes: list })
    } catch (err) {
        console.error("Pending list error:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}

// admin onayla
export const approveRecipe = async (req, res) => {
    try {
        if (!req.user?.isAdmin) return res.status(403).json({ error: "Yetki yok" })
        const { id } = req.params
        const recipe = await Recipe.findById(id)
        if (!recipe) return res.status(404).json({ error: "Tarif bulunamadı" })
        recipe.approved = true
        await recipe.save()
        return res.json({ success: true, recipe })
    } catch (err) {
        console.error("Approve error:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}

// admin reddet
export const deleteRecipe = async (req, res) => {
    try {
        const { id } = req.params
        const recipe = await Recipe.findById(id)
        if (!recipe) return res.status(404).json({ error: "Tarif bulunamadı" })

        //admin veya tarif sahibi siler 
        const requesterId = req.user?.id
        const authorId = recipe.author ? recipe.author.toString() : null
        if (!req.user?.isAdmin && requesterId !== authorId) {
            return res.status(403).json({ error: "Yetki yok" })
        }
        await recipe.deleteOne()
        return res.json({ success: true })
    } catch (err) {
        console.error("delete error:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}

//favorilere kaydetme
export const saveRecipe = async (req, res) => {
    try {
        const { slug } = req.params
        const userId = req.user?.id // Auth middleware'den gelen kullanıcı ID'si
        
        if (!userId) {
            return res.status(401).json({ error: "Kullanıcı kimliği bulunamadı" })
        }
        
        const recipe = await Recipe.findOne({ slug })
        if (!recipe) {
            return res.status(404).json({ error: "Tarif bulunamadı" })
        }

        // Kullanıcıyı sadece savedRecipes için kontrol et (validation'dan kaçınmak için select kullan)
        const user = await User.findById(userId).select("savedRecipes")
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }

        // Kullanıcı zaten bu tarifi kaydetmiş mi kontrol et
        const recipeId = recipe._id
        const recipeIdStr = recipeId.toString()
        
        // savedRecipes array'ini string array'e çevir
        const savedRecipes = user.savedRecipes || []
        const savedIds = savedRecipes
            .filter(id => id != null)
            .map(id => id.toString())
        
        if (savedIds.includes(recipeIdStr)) {
            return res.status(400).json({ 
                error: "Bu tarif zaten favorilerinizde",
                alreadySaved: true 
            })
        }

        // Kullanıcının savedRecipes array'ine ekle (MongoDB'de direkt güncelle)
        // Validation hatasından kaçınmak için updateOne kullanıyoruz
        // $addToSet duplicate'leri otomatik önler
        const updateResult = await User.updateOne(
            { _id: userId },
            { $addToSet: { savedRecipes: recipeId } }
        )

        // SaveCount'u artır
        recipe.SaveCount = (recipe.SaveCount || 0) + 1
        
        try {
            await recipe.save()
        } catch (saveError) {
            throw saveError
        }

        return res.json({
            success: true,
            saveCount: recipe.SaveCount,
            message: "Tarif favorilere eklendi"
        })
    } catch (err) {
        console.error("Tarif kaydetme hatası:", err)
        console.error("Hata stack:", err.stack)
        res.status(500).json({ 
            error: "Bir hata oluştu",
            details: err.message,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        })
    }
}

export const unsaveRecipe = async (req, res) => {
    try {
        const { slug } = req.params
        const userId = req.user?.id

        if (!userId) {
            return res.status(401).json({ error: "Kullanıcı kimliği bulunamadı" })
        }

        const recipe = await Recipe.findOne({ slug })
        if (!recipe) {
            return res.status(404).json({ error: "Tarif bulunamadı" })
        }

        //favorilerden çıkar
        await User.updateOne(
            { _id: userId },
            { $pull: { savedRecipes: recipe._id } }
        )

        // savecount azalt
        recipe.SaveCount = Math.max(0, (recipe.SaveCount || 0) - 1)
        await recipe.save()

        return res.json({ success: true, saveCount: recipe.SaveCount, message: "Tarif favorilerden çıkarıldı" })
    } catch (err) {
        console.error("Tarif unsave hatası:", err)
        return res.status(500).json({ error: "Bir hata oluştu", details: err.message })
    }
}

export const getSavedRecipes = async (req, res) => {
    try {
        const userId = req.user?.id
        
        if (!userId) {
            return res.status(401).json({ error: "Kullanıcı kimliği bulunamadı" })
        }
        
        const user = await User.findById(userId)
            .populate({
                path: "savedRecipes",
                populate: {
                    path: "author",
                    select: "name email"
                }
            })
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }

        // null olmayan tarifleri filtrele
        const savedRecipes = (user.savedRecipes && Array.isArray(user.savedRecipes)) 
            ? user.savedRecipes.filter(recipe => recipe != null)
            : []

        return res.json({
            success: true,
            recipes: savedRecipes
        })
    } catch (err) {
        console.error("Favoriler getirme hatası:", err)
        res.status(500).json({ error: "Bir hata oluştu", details: err.message })
    }
}

//silinir
export const checkIfSaved = async (req, res) => {
    try {
        const { slug } = req.params
        const userId = req.user?.id
        
        if (!userId) {
            return res.json({ isSaved: false })
        }
        
        const recipe = await Recipe.findOne({ slug })
        if (!recipe) {
            return res.json({ isSaved: false })
        }

        const user = await User.findById(userId)
        if (!user) {
            return res.json({ isSaved: false })
        }

        // savedRecipes array'ini kontrol et
        if (!user.savedRecipes || !Array.isArray(user.savedRecipes) || user.savedRecipes.length === 0) {
            return res.json({ isSaved: false })
        }

        const recipeIdStr = recipe._id.toString()
        const savedIds = user.savedRecipes
            .filter(id => id != null)
            .map(id => id.toString())
        
        const isSaved = savedIds.includes(recipeIdStr)
        return res.json({ isSaved })
    } catch (err) {
        console.error("Kayıt kontrolü hatası:", err)
        // Hata durumunda false döndür (kullanıcı deneyimini bozmamak için)
        return res.json({ isSaved: false })
    }
}

// arama endpoint'i
export const searchRecipes = async (req, res) => {
    try {
        const { q } = req.query // query parametresi: ?q=yumu
        
        if (!q || q.trim().length === 0) {
            return res.json({ success: true, recipes: [] })
        }

        // Sadece onaylanmış tariflerde ara
        const recipes = await Recipe.find({
            approved: true,
            title: { $regex: q.trim(), $options: "i" }
        })
        .select("title slug image") // Sadece gerekli alanlar
        .limit(10) // maksimum 10 sonuç
        .sort({ SaveCount: -1 }) // en çok kaydedilenler önce

        return res.json({ success: true, recipes })
    } catch (err) {
        console.error("Arama hatası:", err)
        return res.status(500).json({ error: "Arama sırasında bir hata oluştu" })
    }
}

// Kategori bazlı tarif getirme
export const getRecipesByCategory = async (req, res) => {
    try {
        const { category } = req.params
        
        if (!category) {
            return res.status(400).json({ error: "Kategori belirtilmedi" })
        }

        //kategoriye göre filtrele
        const recipes = await Recipe.find({
            approved: true,
            kategori: category
        })
        .populate("author", "name email")
        .sort({ SaveCount: -1 })

        return res.json({ success: true, recipes })
    } catch (err) {
        console.error("Kategori tarifleri getirme hatası:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}

// istatistikler
export const getStats = async (req, res) => {
    try {
        const totalRecipes = await Recipe.countDocuments({ approved: true })
        const totalUsers = await User.countDocuments()
        const totalSaves = await Recipe.aggregate([
            { $match: { approved: true } },
            { $group: { _id: null, total: { $sum: "$SaveCount" } } }
        ])
        
        return res.json({
            success: true,
            stats: {
                totalRecipes,
                totalUsers,
                totalSaves: totalSaves[0]?.total || 0
            }
        })
    } catch (err) {
        console.error("İstatistikler hatası:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}

// Yeni eklenen tarifler homePage için
export const getRecentRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ approved: true })
            .populate("author", "name email")
            .sort({ createdAt: -1 })
            .limit(8)
        
        return res.json({ success: true, recipes })
    } catch (err) {
        console.error("Yeni tarifler hatası:", err)
        return res.status(500).json({ error: "Bir hata oluştu" })
    }
}
