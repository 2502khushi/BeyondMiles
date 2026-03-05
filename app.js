const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const cookieParser=require("cookie-parser")
const session=require("express-session")
const flash=require("connect-flash")

const sessionObject={
  secret:"mysecretkey",
  resave:false,
  saveUnitialized:true,
  cookie:{
    maxAge:1000*60*60*24*3,
    httpOnly:true,
    expires:Date.now()+1000*60*60*24*3
  }
}

const listings = require("./routes/listings.js");
const reviews = require("./routes/review.js");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
app.use(cookieParser())
app.use(session(sessionObject))
app.use(flash())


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

app.get("/", (req, res) => {
  res.send("Welcome to BeyondMiles!!!");
});
app.use((req,res,next)=>{
  res.locals.successMsg=req.flash("success");
  res.locals.errMsg=req.flash("error");
  next()
})
app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!!" } = err;
  // res.status(statusCode).send(message)
  res.status(statusCode).render("error.ejs", { message });
});
app.listen(3000, (req, res) => {
  console.log("Server Started!!");
});
