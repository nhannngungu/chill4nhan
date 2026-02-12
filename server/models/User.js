const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  happiness: { type: Number, default: 0 },
  money: { type: Number, default: 0 },
  unlockedItems: [{ type: String }], // e.g., ['plant', 'poster']
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
