require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const session = require('express-session')
const methodOverride = require('method-override')

const app = express()

mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB Connected"))

app.set('view engine','ejs')
app.use(express.urlencoded({extended:true}))
app.use(methodOverride('_method'))

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:false
}))

app.use((req,res,next)=>{
    res.locals.currentUser = req.session.userId
    next()
})

app.use(require('./routes/auth'))
app.use(require('./routes/task'))
app.get('/', (req,res)=>{
    res.redirect('/login')
})

app.listen(3000,()=>console.log("Server running http://localhost:3000"))