const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
module.exports.postReview = async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);
  // console.log(newReview);
  await newReview.save();
  await listing.save();
  req.flash("success", "New Review Created!");
  // console.log("review saved");
  res.redirect(`/listings/${listing._id}`);
};
module.exports.deleteReview = async (req, res) => {
  let { id, rid } = req.params;
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: rid } });
  await Review.findByIdAndDelete(rid);
  req.flash("success", "Review Deleted!");
  res.redirect(`/listings/${id}`);
};
