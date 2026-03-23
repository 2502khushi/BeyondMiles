const User = require("../models/user");
module.exports.renderSignupForm = (req, res) => {
  res.render("./users/signup.ejs");
};
module.exports.signUp = async (req, res,next) => {
  try {
    let { username, email, password } = req.body;
    const user = new User({
      username: username,
      email: email,
    });
    const ruser = await User.register(user, password);
    // console.log(ruser);
    req.login(ruser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to BeyondMiles!!");
      res.redirect("/listings");
    });
  } catch (error) {
    req.flash("error", error.message);
    res.redirect("/listings");
  }
};
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};
module.exports.login = async (req, res) => {
  req.flash("success", "Welcome back to BeyondMiles!");
  let redirect = res.locals.redirectUrl || "/listings";
  return res.redirect(redirect);
};
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "You are logged out!");
   return  res.redirect("/listings");
  });
};
