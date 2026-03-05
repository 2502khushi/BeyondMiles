const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

//index route
router.get(
  "/",
  wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("./listings/index.ejs", { allListings });
  }),
);

//new route
router.get("/new", async (req, res) => {
  res.render("./listings/new.ejs");
});

//show route
router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    const data = await Listing.findOne({ _id: req.params.id }).populate(
      "reviews",
    );
    if(!data){
    req.flash("error","Listing you are trying to access does not exist!")
    return res.redirect("/listings")
    }
    res.render("./listings/show.ejs", { listing: data });
  }),
);

//create route
router.post(
  "/",
  validateListing,
  wrapAsync(async (req, res, next) => {
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    //console.log(newlisting);
    req.flash("success","New Listing Added!")
    res.redirect("/listings");
  }),
);

//edit route
router.get(
  "/:id/edit",
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    const listing = await Listing.findOne({ _id: id });
    //console.log(listing);
    if(!listing){
    req.flash("error","Listing you are trying to access does not exist!")
    return res.redirect("/listings")
    }
    res.render("./listings/edit.ejs", { listing });
  }),
);

//update route
router.put(
  "/:id",
  validateListing,
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash("success","Listing Updated!")
    res.redirect(`/listings/${id}`);
  }),
);

//delete route
router.delete(
  "/:id",
  wrapAsync(async (req, res) => {
    const id = req.params.id;
    let deletedListing = await Listing.findByIdAndDelete(id);
    // console.log(deletedListing);
    req.flash("success","Listing Deleted!")
    res.redirect("/listings");
  }),
);

module.exports = router;
