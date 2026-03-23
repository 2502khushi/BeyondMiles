
require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingsRouter = require("./routes/listings.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dbUrl = process.env.ATLAS_DB_URL;
const sessionSecret = process.env.SECRET || "thisIsASecret";

if (!dbUrl) {
  throw new Error("ATLAS_DB_URL is required in .env");
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

async function start() {
  await mongoose.connect(dbUrl);
  console.log("MongoDB connected");

  const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 3600
  });
  store.on("error", (err) => console.error("MongoStore error", err));

  app.use(
    session({
      store,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 3,
      },
    })
  );

  app.use(flash());
  app.use(passport.initialize());
  app.use(passport.session());
  passport.use(new LocalStrategy(User.authenticate()));
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());

  app.use((req, res, next) => {
    res.locals.successMsg = req.flash("success");
    res.locals.errMsg = req.flash("error");
    res.locals.currUser = req.user;
    next();
  });

  app.use("/listings", listingsRouter);
  app.use("/listings/:id/reviews", reviewsRouter);
  app.use("/", userRouter);

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const { statusCode = 500, message = "Something went wrong!!" } = err;
    res.status(statusCode).render("error.ejs", { message });
  });

  app.listen(3000, () => console.log("Server started on port 3000"));
}

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});