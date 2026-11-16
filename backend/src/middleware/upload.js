const multer=require("multer");
const crypto=require("crypto");
const {uploadsDir}=require("../utils/files");

const extensions={
    "image/jpeg":".jpg",
    "image/png":".png",
    "image/webp":".webp",
};

const storage=multer.diskStorage({
    destination:(req,file,cb)=>cb(null,uploadsDir),
    filename:(req,file,cb)=>cb(null,crypto.randomUUID()+extensions[file.mimetype]),
});

const upload=multer({
    storage,
    limits:{fileSize:5*1024*1024,files:5},
    fileFilter:(req,file,cb)=>{
        if(extensions[file.mimetype]){
            return cb(null,true);
        }
        cb(new Error("Only JPG, PNG or WebP images are allowed"));
    },
});

module.exports=upload;
