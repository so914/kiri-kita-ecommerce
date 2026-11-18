const mongoose=require("mongoose");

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
    }},
    {
        timestamps:true,
},
)

module.exports=mongoose.model("Product",productSchema);;