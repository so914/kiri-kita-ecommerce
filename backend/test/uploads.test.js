const assert=require("node:assert/strict");
const test=require("node:test");
const {Readable}=require("node:stream");
const fs=require("node:fs");
const {uploadsDir}=require("../src/utils/files");
const imageUpload=require("../src/middleware/upload");
const mediaUpload=require("../src/middleware/mediaUpload");

function multipart(files){
    const boundary="test-boundary-42";
    const chunks=[];
    for(const file of files){
        chunks.push(`--${boundary}\r\nContent-Disposition: form-data; name="${file.field}"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`);
        chunks.push(file.bytes||"tiny test payload");
        chunks.push("\r\n");
    }
    chunks.push(`--${boundary}--\r\n`);
    const body=Buffer.concat(chunks.map((chunk)=>Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk)));
    const req=Readable.from([body]);
    req.headers={"content-type":`multipart/form-data; boundary=${boundary}`,"content-length":String(body.length)};
    return req;
}

function runUpload(middleware,files,field){
    return new Promise((resolve)=>{
        const req=multipart(files);
        middleware.array(field,field==="images"?5:12)(req,{},(error)=>resolve({error,files:req.files||[]}));
    });
}

async function cleanup(uploaded){
    await Promise.all(uploaded.map((file)=>fs.promises.unlink(file.path).catch(()=>{})));
}

test("product image upload accepts supported formats and writes then removes files",async()=>{
    const result=await runUpload(imageUpload,[{field:"images",name:"item.webp",type:"image/webp"}],"images");
    try{
        assert.ifError(result.error);
        assert.equal(result.files.length,1);
        assert.match(result.files[0].filename,/\.webp$/);
        assert.equal(fs.existsSync(result.files[0].path),true);
        assert.equal(result.files[0].destination,uploadsDir);
    }finally{await cleanup(result.files);}
});

test("product image upload rejects non-image MIME types",async()=>{
    const result=await runUpload(imageUpload,[{field:"images",name:"script.svg",type:"image/svg+xml"}],"images");
    assert.ok(result.error);
    assert.match(result.error.message,/Only JPG, PNG or WebP/);
    assert.equal(result.files.length,0);
});

test("media upload accepts video content types",async()=>{
    const result=await runUpload(mediaUpload,[{field:"media",name:"clip.mp4",type:"video/mp4"}],"media");
    try{
        assert.ifError(result.error);
        assert.equal(result.files.length,1);
        assert.match(result.files[0].filename,/\.mp4$/);
        assert.equal(fs.existsSync(result.files[0].path),true);
    }finally{await cleanup(result.files);}
});

test("product image upload enforces the five-file limit",async()=>{
    const files=Array.from({length:6},(_,index)=>({field:"images",name:`${index}.jpg`,type:"image/jpeg"}));
    const result=await runUpload(imageUpload,files,"images");
    try{
        assert.ok(result.error);
        assert.equal(result.error.code,"LIMIT_FILE_COUNT");
    }finally{await cleanup(result.files);}
});
