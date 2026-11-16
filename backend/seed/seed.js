require("dotenv").config({path:require("path").join(__dirname,"../.env"),quiet:true});
const fs=require("fs");
const path=require("path");
const crypto=require("crypto");
const connectDB=require("../src/config/db");
const Product=require("../src/model/products.model");
const {uploadsDir}=require("../src/utils/files");

const dataFile=path.join(__dirname,"products.json");
const imagesDir=path.join(__dirname,"images");
const extensions={".jpg":".jpg",".jpeg":".jpg",".png":".png",".webp":".webp"};

async function run(){
    if(!fs.existsSync(dataFile)){
        console.log("seed/products.json not found. Copy seed/products.example.json to seed/products.json and edit it.");
        process.exit(0);
    }

    const items=JSON.parse(fs.readFileSync(dataFile,"utf8"));
    await connectDB();

    for(const item of items){
        if(await Product.findOne({name:item.name})){
            console.log("skipped (already exists):",item.name);
            continue;
        }

        const images=[];
        for(const name of item.images||[]){
            const source=path.join(imagesDir,path.basename(name));
            const extension=extensions[path.extname(source).toLowerCase()];
            if(!extension||!fs.existsSync(source)){
                console.log("  image missing or unsupported:",name);
                continue;
            }
            const target=crypto.randomUUID()+extension;
            fs.copyFileSync(source,path.join(uploadsDir,target));
            images.push("/uploads/"+target);
        }

        await Product.create({
            name:item.name,
            description:item.description,
            price:item.price,
            category:item.category,
            stock:item.stock,
            isavail:item.isavail!==false,
            images,
        });
        console.log("created:",item.name,"("+images.length+" images)");
    }

    process.exit(0);
}

run().catch((error)=>{
    console.log(error.message);
    process.exit(1);
});
