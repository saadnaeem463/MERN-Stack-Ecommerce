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
const chatRouter = require('./routes/chatRouter')
const { requireLogin, requireAdmin } = require('./middleware/authMiddleware')
const initializeAdmin = require('./init/adminInit')
const wishListRouter = require('./routes/wishListRouter')
const notificationRouter = require('./routes/notificationRouter')
const adminRouter=require('./routes/adminRouter')
const userProfileRouter=require('./routes/userProfileRouter')
const { startDeliverySweep, sweepDeliveries } = require('./jobs/deliverySweep')
const { setIO } = require('./sockets/ioInstance')

const mongoDB=process.env.MONGO_URI
const store=new mongoDBStore({
    uri : process.env.MONGO_URI,
    collection : 'sessions'
})

// In dev, the frontend runs on localhost:5173. In production it'll be on
// whatever domain Vercel (or wherever else) gives you — set that as
// FRONTEND_URL in your host's env vars. Keeping localhost in the list too
// means this still works for local development without extra changes.
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    process.env.FRONTEND_URL,
].filter(Boolean)

const app = express()
app.use(express.json())
app.use(cors({
    origin: allowedOrigins, // Allow the React frontend to talk to the backend
    credentials: true // Allow browser cookies/session to be sent across requests
}))
app.use('/uploads', express.static('uploads'))

// create a reusable session middleware so we can share it with socket.io
const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || "Siuuuuuuuuuuuuuuuuuuu", // Secret used to sign the session cookie
    resave: false,
    saveUninitialized: false,
    store: store, // Save sessions in MongoDB instead of memory
    cookie: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
})

// Attach the same session middleware to Express so routes and sockets
// see the same `req.session`. This allows socket handlers to access
// `socket.request.session.user` (same user object your REST routes use).
app.use(sessionMiddleware)
app.use('/api/auth',authRouter)
app.use('/api/products',productRouter)
app.use('/api/cart', requireLogin, cartRouter)
app.use('/api/delivery-options', requireLogin, deliveryRouter)
app.use('/api/payment-summary', requireLogin, paymentSummaryRouter)
app.use('/api/order', requireLogin, orderRouter)
app.use('/api/review',reviewRouter)
app.use('/api/wishlist', requireLogin, wishListRouter)
app.use('/api/chat', chatRouter)
app.use('/api/notifications',notificationRouter)
app.use('/api/admin', requireLogin, requireAdmin, adminRouter)
app.use('/api/profile',userProfileRouter)

mongoose.connect(mongoDB)
.then(async ()=>{
    console.log('Mongoose Connected')
    await initializeAdmin()
    
    // create http server and attach socket.io so we can share sessions
    const http = require('http')
    const { Server } = require('socket.io')
    const initChatSocket = require('./sockets/chatSocket')

    const server = http.createServer(app)
    const io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            credentials: true
        }
    })

    // share the express-session with socket.io connections so the
    // socket handlers can authenticate/identify the connected user.
    // We adapt the same `sessionMiddleware` for socket.request.
    io.use((socket, next) => sessionMiddleware(socket.request, {}, next))

    // Initialize application-specific socket handlers (chat)
    // `initChatSocket(io)` will register events like join_conversation
    // and send_message using the authenticated session user.
    initChatSocket(io)
    setIO(io)
    startDeliverySweep(io)

    // Render/Railway/most PaaS hosts assign your app a port dynamically via
    // process.env.PORT and expect you to bind to it — hardcoding 3000 would
    // fail to bind correctly in production. Falls back to 3000 for local dev.
    const PORT = process.env.PORT || 3000
    server.listen(PORT, () => {
        console.log(`Running at port ${PORT}`)
    })
}).catch((err)=>{
    console.log('Error connecting to MongoDB : ',err)
})
