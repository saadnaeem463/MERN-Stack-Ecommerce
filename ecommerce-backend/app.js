const express=require('express')
const cors=require('cors')
require('dotenv').config()
const mongoose=require('mongoose')
const session=require('express-session')
const mongoDBStore=require('connect-mongodb-session')(session)
const authRouter=require('./routes/authRouter')
const productRouter=require('./routes/productRouter')
const cartRouter=require('./routes/cartRouter')
const deliveryRouter=require('./routes/deliveryRouter')
const orderRouter=require('./routes/orderRouter')
const paymentSummaryRouter=require('./routes/paymentSummaryRouter')
const reviewRouter=require('./routes/reviewRouter')
const { requireLogin } = require('./middleware/authMiddleware')
const multer=require('multer')
const crypto = require('crypto')
const initializeAdmin = require('./init/adminInit')
const wishListRouter = require('./routes/wishListRouter')

const mongoDB=process.env.MONGO_URI
const store=new mongoDBStore({
    uri : process.env.MONGO_URI,
    collection : 'sessions'
})

const fileFilter=(req,file,cb)=>{
    if(['image/png','image/jpeg','image/jpg'].includes(file.mimetype)){
        cb(null,true)
    }else{
        cb(null,false)
    }
}

const storage=multer.diskStorage({
    destination : (req,file,cb)=>{
        cb(null,'/uploads')
    },
    filename:(req,file,cb)=>{
        cb(null,crypto.randomUUID() + '_' + file.originalname)
    }
})

const upload = multer({
    storage,
    fileFilter,
    limits: {
        files: 3
    }
})


const app=express()
app.use(express.json())
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], // Allow the React frontend to talk to the backend
    credentials: true // Allow browser cookies/session to be sent across requests
}))
app.use('/uploads', express.static('uploads'))
app.use(session({
    secret : process.env.SESSION_SECRET || "Siuuuuuuuuuuuuuuuuuuu", // Secret used to sign the session cookie
    resave : false,
    saveUninitialized : false,
    store : store, // Save sessions in MongoDB instead of memory
    cookie: {
        httpOnly: true, // Prevent JavaScript from reading the session cookie
        // In development using Vite proxy, allow the browser to send the cookie
        // without requiring strict same-site restrictions.
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
}))
app.use('/api/auth',authRouter)
app.use('/api/products',productRouter)
app.use('/api/cart', requireLogin, cartRouter)
app.use('/api/delivery-options', requireLogin, deliveryRouter)
app.use('/api/payment-summary', requireLogin, paymentSummaryRouter)
app.use('/api/order', requireLogin, orderRouter)
app.use('/api/review',reviewRouter)
app.use('/api/wishlist',wishListRouter)

mongoose.connect(mongoDB)
.then(async ()=>{
    console.log('Mongoose Connected')
    await initializeAdmin()
    
    app.listen(3000,()=>{
        console.log('Running at port 3000')
    })
}).catch((err)=>{
    console.log('Error connecting to MongoDB : ',err)
})
