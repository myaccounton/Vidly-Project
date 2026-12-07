const Joi = require('joi');
const mongoose = require('mongoose');
const { genreSchema } = require('./genre');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 255,
  },
  genre: {
    type: genreSchema,
    required: true,
  },
  numberInStock: {
    type: Number,
    required: true,
    min: 0,
    max: 255,
  },
  dailyRentalRate: {
    type: Number,
    required: true,
    min: 0,
    max: 255,
  },
  posterUrl:{
    type: String,
    required: true
  }
});

const Movie = mongoose.model('Movie', movieSchema);

movieSchema.index({ title: 1 });
movieSchema.index({ 'genre._id': 1 });
movieSchema.index({ numberInStock: 1 });
movieSchema.index({ dailyRentalRate: 1 });

function validateMovie(movie) {
  const schema = Joi.object({
    title: Joi.string().min(1).max(50).required(),
    genreId: Joi.objectId().required(),
    numberInStock: Joi.number().min(0).required(),
    dailyRentalRate: Joi.number().min(0).required(),
    // posterUrl is not in req.body - it comes from req.file.path
    // So we don't validate it here
  });

  return schema.validate(movie);
}

module.exports = {
  Movie,
  validate: validateMovie
};