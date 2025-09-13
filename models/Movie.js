// const mongoose = require('mongoose');

// const movieSchema = new mongoose.Schema({
//   title: { type: String, required: true, index: true },
//   genres: [{ type: String }],
//   releaseYear: Number,
//   director: String,
//   cast: [String],
//   synopsis: String,
//   posterUrl: String,
//   averageRating: { type: Number, default: 0 },
//   reviewCount: { type: Number, default: 0 },
//   createdAt: { type: Date, default: Date.now }
// });

// movieSchema.index({ title: 'text', synopsis: 'text', director: 'text', cast: 'text' });

// module.exports = mongoose.model('Movie', movieSchema);

const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: String,
  genre: [String],
  releaseYear: Number,
  director: String,
  cast: [String],
  synopsis: String,
  posterUrl: String,
  averageRating: { type: Number, default: 0 }
});

module.exports = mongoose.model("Movie", movieSchema);
