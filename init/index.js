const mongoose=require("mongoose");
const initData=require("./data.js");

const Listing=require("../models/listing.js");

const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";

main().then(()=>{
    console.log("Connected To DB");
})
.catch((err)=>{
    console.log(err);
})

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB= async ()=>{
     await Listing.deleteMany({});  //delete existing data
     initData.data=initData.data.map((obj)=>({
        ...obj,
        owner: "689357a1354f1299a325687a",
        geometry: {
            ...(obj.geometry || {}),
            type: (obj.geometry && obj.geometry.type) ? obj.geometry.type : "Point"
        }
     }));
     await Listing.insertMany(initData.data);  //insert initalized file
     console.log("Data was initialized");
}

initDB();