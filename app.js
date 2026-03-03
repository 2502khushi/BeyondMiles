const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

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

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  // console.log(err);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
const validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
//index route
app.get(
  "/listings",
  wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("./listings/index.ejs", { allListings });
  }),
);
//new route
app.get("/listings/new", async (req, res) => {
  res.render("./listings/new.ejs");
});
//show route
app.get(
  "/listings/:id",
  wrapAsync(async (req, res) => {
    const data = await Listing.findOne({ _id: req.params.id }).populate("reviews");
    res.render("./listings/show.ejs", { listing: data });
  }),
);
//create route
app.post(
  "/listings",
  validateListing,
  wrapAsync(async (req, res, next) => {
    //const {title,description,image,price,location,country}=req.body;

    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    //console.log(newlisting);
    res.redirect("/listings");
  }),
);
//edit route
app.get(
  "/listings/:id/edit",
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    const listing = await Listing.findOne({ _id: id });
    //console.log(listing);
    res.render("./listings/edit.ejs", { listing });
  }),
);
//update route
app.put(
  "/listings/:id",
  validateListing,
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`);
  }),
);
//delete route
app.delete(
  "/listings/:id",
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/listings");
  }),
);

//Review Route
//post route
app.post("/listings/:id/reviews", validateReview,wrapAsync(async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);
  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();
  // console.log("review saved");
  res.redirect(`/listings/${listing._id}`);
}));
//delete review route
app.delete("/listings/:id/reviews/:rid",wrapAsync(async(req,res)=>{
  let {id,rid}=req.params;
  await Listing.findByIdAndUpdate(id,{$pull:{reviews:rid}})
  await Review.findByIdAndDelete(rid);
  res.redirect(`/listings/${id}`)
}))
// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My Villa",
//     desciption: "By the beach",
//     price: 1200,
//     location: "Goa",
//     country: "India",
//   });
//   await sampleListing.save();
//   console.log("Sample saved");
//   res.send("Succesful");

// });
// app.all("*",(req,res,next)=>{
//   next(new ExpressError(404,"Page Not Found!"))
// })
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!!" } = err;
  // res.status(statusCode).send(message)
  res.status(statusCode).render("error.ejs", { message });
});
app.listen(3000, (req, res) => {
  console.log("Server Started!!");
});
