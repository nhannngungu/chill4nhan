const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ingredients: [{ type: String, required: true }], // e.g., ['coffee', 'milk']
  price: { type: Number, default: 10 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' }
});

module.exports = mongoose.model('Recipe', RecipeSchema);
