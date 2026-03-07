const Listing = require("../models/listing.js");
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};
module.exports.renderNewForm = async (req, res) => {
  res.render("listings/new.ejs");
};
module.exports.showListing = async (req, res) => {
  const data = await Listing.findOne({ _id: req.params.id })
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!data) {
    req.flash("error", "Listing you are trying to access does not exist!");
    return res.redirect("/listings");
  }
  // console.log(data);
  res.render("listings/show.ejs", { listing: data });
};
module.exports.createListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;
  // console.log(url,"----------",filename)
  const newlisting = new Listing(req.body.listing);
  newListing.image = { url, filename };
  newlisting.owner = req.user._id;
  await newlisting.save();
  //console.log(newlisting);
  req.flash("success", "New Listing Added!");
  res.redirect("/listings");
};
module.exports.renderEditForm = async (req, res) => {
  const id = req.params.id;
  const listing = await Listing.findOne({ _id: id });
  //console.log(listing);
  if (!listing) {
    req.flash("error", "Listing you are trying to access does not exist!");
    return res.redirect("/listings");
  }
  res.render("./listings/edit.ejs", { listing });
};
module.exports.updateListing = async (req, res) => {
  const id = req.params.id;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};
module.exports.deleteListing = async (req, res) => {
  const id = req.params.id;
  let deletedListing = await Listing.findByIdAndDelete(id);
  // console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
