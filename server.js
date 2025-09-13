// // server.js (CommonJS version)
// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const rateLimit = require("express-rate-limit");
// const connectDB = require("./config/db");

// const authRoutes = require("./routes/authRoutes");
// const movieRoutes = require("./routes/movieRoutes");
// const reviewRoutes = require("./routes/reviewRoutes");
// const userRoutes = require("./routes/userRoutes");

// const app = express();
// app.use(helmet());
// app.use(cors());A
// app.use(express.json());
// app.use(morgan("dev"));

// const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
// app.use(limiter);

// // connect to MongoDB
// connectDB(process.env.MONGO_URI || "mongodb://localhost:27017/moviereview");

// // routes
// app.use("/api/auth", authRoutes);
// app.use("/api/movies", movieRoutes);
// app.use("/api/movies", reviewRoutes);
// app.use("/api/users", userRoutes);

// // error handler
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   const status = err.status || 500;
//   res.status(status).json({ message: err.message || "Server Error" });
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Movie = require("./models/Movie");
const Review = require("./models/Review");

dotenv.config();
const app = express();
app.use(express.json());

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// -----------------------
// Routes
// -----------------------

// GET all movies
app.get("/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET movie details + reviews
app.get("/movies/:id", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    const reviews = await Review.find({ movie: req.params.id });
    res.json({ movie, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a review (no login required)
app.post("/movies/:id/reviews", async (req, res) => {
  try {
    const { rating, reviewText } = req.body;

    const review = new Review({
      user: "DummyUser",
      movie: req.params.id,
      rating,
      reviewText
    });
    await review.save();

    // Update movie average rating
    const reviews = await Review.find({ movie: req.params.id });
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await Movie.findByIdAndUpdate(req.params.id, { averageRating: avgRating });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -----------------------
// Start server
// -----------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
