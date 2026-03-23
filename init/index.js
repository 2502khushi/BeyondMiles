const mongoose=require("mongoose");
const initData=require("./data.js");
const Listing = require("../models/listing.js");

require("dotenv").config();

const dbUrl = process.env.ATLAS_DB_URL;

if (!dbUrl) {
  throw new Error("ATLAS_DB_URL is required in .env");
}

async function main() {
  await mongoose.connect(dbUrl);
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
    await Listing.insertMany(initData.data);
    console.log("data was initialised");
    
  }
  initDb();