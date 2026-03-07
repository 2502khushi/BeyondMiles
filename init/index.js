const mongoose=require("mongoose");
const initData=require("./data.js");
const Listing = require("../models/listing.js");
async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/beyondMiles");
}
main()
  .then(() => {
    console.log("Database connected!!");
  })
  .catch((err) => {
    console.log(err);
  });
  const initDb=async ()=>{
    await Listing.deleteMany({});
    initData.data=initData.data.map((obj)=>({...obj,owner:"69aa6887937e82457ff10c40"}))
    await Listing.insertMany(initData.data);
    console.log("data was initialised");
    
  }
  initDb();