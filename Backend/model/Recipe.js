import mongoose from "mongoose";

const RecipeSchema = new mongoose.Schema(
    {
        title: String,
        image: String,
        porsiyon: String,   
        sure: String,       
        kategori: String,
        malzemeler: [String],
        steps: [String],
        slug: {
            type: String,
            unique: true,
            sparse: true
        },

        author:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User"
        },
        approved: { type: Boolean, default: true },
        
        SaveCount : {type:Number, default:0}
    },
    {timestamps:true}
)

// Slug otomatik oluşturulacak (controller'da)

export default mongoose.model("Recipe",RecipeSchema)