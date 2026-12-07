const { Movie, validate } = require('../models/movie');
const { Genre } = require('../models/genre');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const validateObjectId = require('../middleware/validateObjectId');
const asyncHandler = require('../middleware/async');
const notFound = require('../middleware/notFound');
const upload = require('../middleware/upload');
const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();


async function getGenreById(genreId) {
  const genre = await Genre.findById(genreId);
  if (!genre) {
    const error = new Error('Invalid genre.');
    error.status = 400;
    throw error;
  }
  return genre;
}

router.get('/', asyncHandler(async (req, res) => {
  const { search, genre, available, inStock, sortBy, order, page, limit } = req.query;
  const filter = {};

  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escaped, $options: 'i' };
  }

  if (genre && String(genre).trim()) {
    if (mongoose.Types.ObjectId.isValid(genre)) {
      filter['genre._id'] = genre;
    } else {
      filter['genre.name'] = String(genre).trim();
    }
  }

  if (available === 'true' || inStock === 'true') {
    filter.numberInStock = { $gt: 0 };
  }

  const allowedSortFields = ['title', 'dailyRentalRate', 'numberInStock'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'title';
  const sortOrder = order === 'desc' ? -1 : 1;

  let query = Movie.find(filter).sort({ [sortField]: sortOrder });

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  if (pageNum > 0 && limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const movies = await query;
  res.send(movies);
}));

router.get('/:id', validateObjectId, asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return notFound('Movie')(req, res);
  res.send(movie);
}));

router.get("/recommendations/:id", validateObjectId, asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return notFound('Movie')(req, res);

  const recommendations = await Movie.find({
    genre: movie.genre,
    _id: { $ne: movie._id }
  })
    .sort({ dailyRentalRate: -1 })
    .limit(5);

  res.send(recommendations);
}));

router.post(
  "/",
  [auth, admin, upload.single("poster")],
  asyncHandler(async (req, res) => {
    const { error } = validate(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    const genre = await getGenreById(req.body.genreId);

    if (!req.file)
      return res.status(400).send("Poster file is required.");

    const movie = new Movie({
      title: req.body.title,
      genre: {
        _id: genre._id,
        name: genre.name
      },
      numberInStock: req.body.numberInStock,
      dailyRentalRate: req.body.dailyRentalRate,
      posterUrl: req.file.path, 
    });

    await movie.save();
    res.send(movie);
  })
);


router.put(
  "/:id",
  [auth, admin, validateObjectId, upload.single("poster")],
  asyncHandler(async (req, res) => {

   
    if (!req.body) return res.status(400).send("Request body missing");

    const { title, genreId, numberInStock, dailyRentalRate } = req.body;

    if (!genreId) return res.status(400).send("genreId is required");

    const genre = await Genre.findById(genreId);
    if (!genre) return res.status(400).send("Invalid genre.");

    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).send("Movie not found.");

    movie.title = title;
    movie.genre = { _id: genre._id, name: genre.name };
    movie.numberInStock = numberInStock;
    movie.dailyRentalRate = dailyRentalRate;

    
    if (req.file) {
      movie.posterUrl = req.file.path;  
    }

    if (!movie.posterUrl) {
      return res.status(400).send('Poster is required.');
    }

    await movie.save();
    res.send(movie);
  })
);

router.delete('/:id', [auth, admin, validateObjectId], asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) return notFound('Movie')(req, res);
  res.send(movie);
}));

module.exports = router;