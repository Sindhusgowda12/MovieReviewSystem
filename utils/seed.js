// Run this script to seed example data (node utils/seed.js)
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Movie = require('../models/Movie');
const bcrypt = require('bcrypt');

const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/moviereview';

const seed = async () => {
  await connectDB(MONGO);
  await User.deleteMany({});
  await Movie.deleteMany({});

  const hashed = await bcrypt.hash('admin123', 10);
  const admin = await User.create({ username: 'admin', email: 'admin@example.com', password: hashed, isAdmin: true });

  const movies = [
    { title: 'Inception', genres: ['Sci-Fi','Thriller'], releaseYear: 2010, director: 'Christopher Nolan', synopsis: 'A mind-bending thriller', posterUrl: '' },
    { title: 'The Shawshank Redemption', genres: ['Drama'], releaseYear: 1994, director: 'Frank Darabont', synopsis: 'Hope and friendship', posterUrl: '' },
  ];
  await Movie.insertMany(movies);
  console.log('Seed complete');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
