const Listing = require("../models/listing.js");

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  return res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = async (req, res) => {
  return res.render("listings/new.ejs");
};
module.exports.showListing = async (req, res) => {
  const data = await Listing.findOne({ _id: req.params.id })
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      }
    })
    .populate("owner");
  if (!data) {
    req.flash("error", "Listing you are trying to access does not exist!");
    return res.redirect("/listings");
  }
  // console.log(data);
  res.render("listings/show.ejs", { listing: data });
};
// module.exports.createListing = async (req, res, next) => {
//   let url = req.file.path;
//   let filename = req.file.filename;
//   // console.log(url,"----------",filename)
//   const newlisting = new Listing(req.body.listing);
//   newlisting.image = { url, filename };
//   newlisting.owner = req.user._id;
//   await newlisting.save();
//   //console.log(newlisting);
//   req.flash("success", "New Listing Added!");
//   return res.redirect("/listings");
// };
module.exports.renderEditForm = async (req, res) => {
  const id = req.params.id;
  const listing = await Listing.findOne({ _id: id });
  //console.log(listing);
  if (!listing) {
    req.flash("error", "Listing you are trying to access does not exist!");
    return res.redirect("/listings");
  }
  let originalImg = listing.image.url;
  originalImg = originalImg.replace("upload", "/upload/w_250");
  res.render("listings/edit.ejs", { listing, originalImg });
};
// module.exports.updateListing = async (req, res) => {
//   const id = req.params.id;
//   // const listing = await Listing.findOne({ _id: id });
//   let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
//   if (typeof req.file !== "undefined") {
//     let url = req.file.path;
//     let filename = req.file.filename;
//     listing.image = { url, filename };
//     await listing.save();
//   }
//   req.flash("success", "Listing Updated!");
//   res.redirect(`/listings/${id}`);
// };
module.exports.deleteListing = async (req, res) => {
  const id = req.params.id;
  let deletedListing = await Listing.findByIdAndDelete(id);
  // console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
module.exports.createListing = async (req, res, next) => {
  try {
    const newlisting = new Listing(req.body.listing);
    if (req.file) {
      newlisting.image = { url: req.file.path, filename: req.file.filename };
    }
    newlisting.owner = req.user._id;
    await newlisting.save();
    req.flash("success", "New Listing Added!");
    return res.redirect("/listings");
  } catch (err) {
    return next(err);
  }
};

module.exports.updateListing = async (req, res, next) => {
  try {
    const id = req.params.id;
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing you are trying to access does not exist!");
      return res.redirect("/listings");
    }
    listing.set(req.body.listing);
    if (req.file) {
      listing.image = { url: req.file.path, filename: req.file.filename };
    }
    await listing.save();
    req.flash("success", "Listing Updated!");
    return res.redirect(`/listings/${id}`);
  } catch (err) {
    return next(err);
  }
};
