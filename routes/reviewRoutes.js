const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Movie = require('../models/Movie');
const { auth } = require('../middleware/auth');
const Joi = require('joi');

router.get('/:id/reviews', async (req, res) => {
  const { id } = req.params;
  const reviews = await Review.find({ movie: id }).populate('user', 'username profilePicture').sort({ createdAt: -1 });
  res.json(reviews);
});

router.post('/:id/reviews', auth, async (req, res) => {
  const schema = Joi.object({ rating: Joi.number().min(1).max(5).required(), text: Joi.string().allow('', null) });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  const existing = await Review.findOne({ user: req.user._id, movie: movie._id });
  if (existing) return res.status(400).json({ message: 'You have already reviewed this movie' });

  const review = new Review({ user: req.user._id, movie: movie._id, rating: value.rating, text: value.text });
  await review.save();

  const agg = await Review.aggregate([
    { $match: { movie: movie._id } },
    { $group: { _id: '$movie', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  if (agg.length) {
    movie.averageRating = agg[0].avgRating;
    movie.reviewCount = agg[0].count;
    await movie.save();
  } else {
    movie.averageRating = value.rating;
    movie.reviewCount = 1;
    await movie.save();
  }

  res.status(201).json(await review.populate('user', 'username profilePicture'));
});

module.exports = router;

// PUT /movies/:movieId/reviews/:reviewId  (edit)
router.put('/:movieId/reviews/:reviewId', auth, async (req, res) => {
  const { movieId, reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Unauthorized' });
  const { rating, text } = req.body;
  if (rating) review.rating = rating;
  if (text !== undefined) review.text = text;
  await review.save();
  // recalc movie avg rating
  const agg = await Review.aggregate([ { $match: { movie: review.movie } }, { $group: { _id: '$movie', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } } ]);
  const movie = await Movie.findById(review.movie);
  if (agg.length) { movie.averageRating = agg[0].avgRating; movie.reviewCount = agg[0].count; await movie.save(); }
  res.json(review);
});

// DELETE /movies/:movieId/reviews/:reviewId
router.delete('/:movieId/reviews/:reviewId', auth, async (req, res) => {
  const { reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString() && !req.user.isAdmin) return res.status(403).json({ message: 'Unauthorized' });
  await Review.findByIdAndDelete(reviewId);
  // recalc movie stats...
  const agg = await Review.aggregate([ { $match: { movie: review.movie } }, { $group: { _id: '$movie', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } } ]);
  const movie = await Movie.findById(review.movie);
  if (agg.length) { movie.averageRating = agg[0].avgRating; movie.reviewCount = agg[0].count; } else { movie.averageRating = 0; movie.reviewCount = 0; }
  await movie.save();
  res.json({ message: 'Deleted' });
});

