const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const { auth, requireAdmin } = require('../middleware/auth');
const Joi = require('joi');

router.get('/', async (req, res) => {
  const { page = 1, limit = 12, genre, year, minRating, search } = req.query;
  const skip = (page - 1) * limit;
  const filter = {};

  if (genre) filter.genres = genre;
  if (year) filter.releaseYear = Number(year);
  if (minRating) filter.averageRating = { $gte: Number(minRating) };
  if (search) filter.$text = { $search: search };

  const total = await Movie.countDocuments(filter);
  const movies = await Movie.find(filter).skip(skip).limit(Number(limit)).sort({ averageRating: -1, releaseYear: -1 });
  res.json({ page: Number(page), total, movies });
});

router.get('/:id', async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json(movie);
});

router.post('/', auth, requireAdmin, async (req, res) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    genres: Joi.array().items(Joi.string()).default([]),
    releaseYear: Joi.number().optional(),
    director: Joi.string().optional(),
    cast: Joi.array().items(Joi.string()).default([]),
    synopsis: Joi.string().optional(),
    posterUrl: Joi.string().uri().optional()
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const movie = new Movie(value);
  await movie.save();
  res.status(201).json(movie);
});

module.exports = router;
