const NewsletterSubscriber=require("../model/newsletterSubscriber.model");
const {fail}=require("../utils/respond");

async function subscribe(req,res){
    const email=String(req.body?.email||"").trim().toLowerCase();
    if(email.length>254||!/^\S+@\S+\.\S+$/.test(email)){
        return fail(res,400,"NEWSLETTER_EMAIL_INVALID");
    }
    if(req.body?.consent!==true){
        return fail(res,400,"NEWSLETTER_CONSENT_REQUIRED");
    }

    try{
        await NewsletterSubscriber.updateOne(
            {email},
            {$setOnInsert:{email,consentedAt:new Date()}},
            {upsert:true}
        );
        res.status(200).json({success:true});
    }
    catch(error){
        if(error.code===11000){
            return res.status(200).json({success:true});
        }
        console.log(error);
        fail(res,500,"NEWSLETTER_SUBSCRIBE_FAILED");
    }
}

module.exports={subscribe};
