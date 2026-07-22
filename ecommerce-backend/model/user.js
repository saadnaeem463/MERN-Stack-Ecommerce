const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: false },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  address: {
    houseNo: { type: String, required: true },
    street:  { type: String, required: true },
    city:    { type: String, required: true },
  },
  image: { type: String, required: false },
  role : {
    type : String,
    enum : ['user','admin'],
    default : 'user'
  },
  cart : {
    type : mongoose.Schema.Types.ObjectId,
    ref : 'Cart'
  },
  wishList:[{
    type : mongoose.Schema.Types.ObjectId,
    ref : 'Product'
  }]
});

module.exports = mongoose.model('User', UserSchema);