const mongoose=require("mongoose");

const newsletterSubscriberSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        trim:true,
        lowercase:true,
        maxlength:254,
        unique:true,
    },
    consentedAt:{
        type:Date,
        required:true,
    },
},{
    timestamps:true,
});

module.exports=mongoose.model("NewsletterSubscriber",newsletterSubscriberSchema);
