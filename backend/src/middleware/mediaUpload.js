const multer=require("multer");
const crypto=require("crypto");
const {uploadsDir}=require("../utils/files");

const extensions={
    "image/jpeg":".jpg",
    "image/png":".png",
    "image/webp":".webp",
    "video/mp4":".mp4",
    "video/webm":".webm",
};

const storage=multer.diskStorage({
    destination:(req,file,cb)=>cb(null,uploadsDir),
    filename:(req,file,cb)=>cb(null,crypto.randomUUID()+extensions[file.mimetype]),
});

module.exports=multer({
    storage,
    limits:{fileSize:50*1024*1024,files:12},
    fileFilter:(req,file,cb)=>{
        if(extensions[file.mimetype]){
            return cb(null,true);
        }
        cb(new Error("Only JPG, PNG, WebP, MP4 or WebM files are allowed"));
    },
});
