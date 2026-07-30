const User = require('../model/user')
// const CartITem=require('../model/cartItem')
const Cart=require('../model/cart')
const bcrypt = require('bcrypt')
const { check, validationResult } = require('express-validator')

exports.signupValidation = [
  check('firstName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters')
    .matches(/^[A-Za-z\s]+$/)
    .withMessage('First name should contain only letters and spaces'),
  check('lastName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters')
    .matches(/^[A-Za-z\s]+$/)
    .withMessage('Last name should contain only letters and spaces'),
  check('email')
    .isEmail()
    .withMessage('Invalid email')
    .normalizeEmail(),
  check('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one digit')
    .matches(/[!@#\$%\^&\*]/)
    .withMessage('Password must contain at least one special character'),
  check('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match')
      }
      return true
    }),
]

exports.postSignup = async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() })
  }

  const { firstName, lastName, email, password, houseNo, streetNo, city } = req.body

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    return res.status(409).json({ errors: [{ msg: 'Email already exists. Use another email.' }] })
  }

  try {
    const cartUser = new Cart()
    await cartUser.save()
    const hashedPassword = await bcrypt.hash(password, 12)
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      address: {
        houseNo,
        street: streetNo,
        city,
      },
      cart : cartUser._id,
    })

    await user.save()
    // Return JSON for API clients instead of redirecting to an HTML page
    const responseUser = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      address: user.address,
    }
    res.status(201).json({ message: 'Signed Up successfully', user: responseUser })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ msg: 'Server error during signup' })
  }
}

exports.postLogin=async (req,res)=>{
  try{
    const {email,password}=req.body
    const find=await User.findOne({email : email})

    if(!find){
      return res.status(422).json({errors : [{msg : 'User does not exists'}]})
    }

   const matchedPassword=await bcrypt.compare(password,find.password)

       if(!matchedPassword){
      return res.status(422).json({errors : [{msg : 'Incorrect Password or Email'}]})
    }

        req.session.isUserLoggedIn=true
        req.session.user={
          _id : find._id.toString(),
          firstName : find.firstName,
          lastName : find.lastName,
          email : find.email,
          role : find.role,
          cart : find.cart?.toString() || null,
        }

        await req.session.save()

            res.status(200).json({
      message: 'Login successful',
      user: {
        _id: find._id,
        firstName: find.firstName,
        lastName: find.lastName,
        email: find.email,
        role: find.role,
        cart: find.cart,
      }
})
    }catch(errors){
        console.log('Error during login:', errors)
    }
}

exports.getCurrentUser = (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ user: null })
    }
    return res.status(200).json({ user: req.session.user })
}

exports.logOut=(req,res)=>{
    req.session.destroy((err) => {
        if (err) {
            console.error('Error destroying session:', err)
            return res.status(500).json({ message: 'Failed to log out' })
        }
        res.clearCookie('connect.sid')
        return res.status(200).json({ message: 'Logged out successfully' })
    })
}
