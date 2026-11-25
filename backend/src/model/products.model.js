const mongoose=require("mongoose");

const promotionSchema=new mongoose.Schema({
    discountPercent:{
        type:Number,
        required:true,
        min:1,
        max:99,
        validate:{
            validator:Number.isInteger,
            message:"Promotion percentage must be a whole number",
        },
    },
    startsAt:{
        type:Date,
        required:true,
    },
    endsAt:{
        type:Date,
        required:true,
    },
},{_id:false});

const productSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,

    },
    description:{
        type:String,
        required:true,
        trim:true,
    },
    price:{
        type:Number,
        required:true,
        min:0,
        validate:{
            validator:Number.isInteger,
            message:"Price must be a whole amount in XAF",
        },
    },
    category:{
        type:String,
        required:true,
        trim:true,
    },
    stock:{
        type:Number,
        required:true,
        min:0,
        default:0,
    },
    isavail:{
        type:Boolean,
        required:true,
    },
    images:{
        type:[String],
        default:[],
    },
    promotion:{
        type:promotionSchema,
        default:undefined,
        validate:{
            validator:(promotion)=>!promotion||!promotion.startsAt||!promotion.endsAt
                ||promotion.startsAt<promotion.endsAt,
            message:"Promotion end date must be after its start date",
        },
    }},
    {
        timestamps:true,
},
)

module.exports=mongoose.model("Product",productSchema);;