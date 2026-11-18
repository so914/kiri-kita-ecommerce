const mongoose=require("mongoose");

const inspirationMediaSchema=new mongoose.Schema({
    type:{
        type:String,
        enum:["image","video"],
        required:true,
    },
    path:{
        type:String,
        required:true,
    },
});

const storefrontSettingsSchema=new mongoose.Schema({
    key:{
        type:String,
        enum:["homepage"],
        default:"homepage",
        unique:true,
    },
    heroProduct:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        default:null,
    },
    featuredProducts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
    }],
    inspirationMedia:{
        type:[inspirationMediaSchema],
        default:[],
    },
},{
    timestamps:true,
});

module.exports=mongoose.model("StorefrontSettings",storefrontSettingsSchema);
