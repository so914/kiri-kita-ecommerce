const fs=require("fs");
const path=require("path");

const uploadsDir=path.join(__dirname,"../../uploads");
fs.mkdirSync(uploadsDir,{recursive:true});

function removeFiles(list){
    for(const item of list||[]){
        fs.unlink(path.join(uploadsDir,path.basename(item)),()=>{});
    }
}

module.exports={uploadsDir,removeFiles,removeImages:removeFiles};
