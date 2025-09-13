const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Watchlist = require('../models/Watchlist');
const Movie = require('../models/Movie');
const Review = require('../models/Review');

router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  const reviews = await Review.find({ user: user._id }).populate('movie', 'title posterUrl');
  res.json({ user, reviews });
});

router.put('/:id', auth, async (req, res) => {
  if (req.user._id.toString() !== req.params.id && !req.user.isAdmin) return res.status(403).json({ message: 'Unauthorized' });
  const { username, profilePicture } = req.body;
  if (username) req.user.username = username;
  if (profilePicture) req.user.profilePicture = profilePicture;
  await req.user.save();
  res.json({ message: 'Profile updated', user: req.user });
});

router.get('/:id/watchlist', auth, async (req, res) => {
  if (req.user._id.toString() !== req.params.id && !req.user.isAdmin) return res.status(403).json({ message: 'Unauthorized' });
  const items = await Watchlist.find({ user: req.params.id }).populate('movie', 'title posterUrl releaseYear averageRating');
  res.json(items);
});

router.post('/:id/watchlist', auth, async (req, res) => {
  const { movieId } = req.body;
  if (req.user._id.toString() !== req.params.id && !req.user.isAdmin) return res.status(403).json({ message: 'Unauthorized' });
  const movie = await Movie.findById(movieId);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  try {
    const wl = await Watchlist.create({ user: req.params.id, movie: movieId });
    res.status(201).json(wl);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already in watchlist' });
    throw err;
  }
});

router.delete('/:id/watchlist/:movieId', auth, async (req, res) => {
  if (req.user._id.toString() !== req.params.id && !req.user.isAdmin) return res.status(403).json({ message: 'Unauthorized' });
  await Watchlist.findOneAndDelete({ user: req.params.id, movie: req.params.movieId });
  res.json({ message: 'Removed from watchlist' });
});

module.exports = router;
