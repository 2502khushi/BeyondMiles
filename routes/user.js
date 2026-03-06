const express = require("express");
const router = express.Router();
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const passport=require("passport")

router.get("/signup", (req, res) => {
  res.render("./users/signup.ejs");
});

router.post(
  "/signup",
  wrapAsync(async (req, res) => {
    try {
      let { username, email, password } = req.body;
      const user = new User({
        username: username,
        email: email,
      });
      const ruser = await User.register(user, password);
      console.log(ruser);
      req.flash("success", "Welcome to BeyondMiles!!");
      res.redirect("/listings");
    } catch (error) {
      req.flash("error", error.message);
      res.redirect("/listings");
    }
  }),
);
router.get("/login", (req, res) => {
  res.render("./users/login.ejs");
});
router.post("/login",passport.authenticate("local",{failureRediect:"/login",failureflash:true}),async (req,res)=>{
    req.flash("success","Welcome back to BeyondMiles!")
    res.redirect("/listings")
})
module.exports = router;
