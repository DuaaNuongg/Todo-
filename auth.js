const router = require('express').Router()
const User = require('../models/User')
const bcrypt = require('bcrypt')

router.get('/register',(req,res)=>res.render('register'))

router.post('/register', async(req,res)=>{
    const {username,password,fullName,role} = req.body

    const exist = await User.findOne({username})
    if(exist) return res.send("Username already exists")

    const hash = await bcrypt.hash(password,10)

    await User.create({
        username,
        password:hash,
        fullName,
        role: role || 'normal'
    })

    res.redirect('/login')
})

router.get('/login',(req,res)=>res.render('login'))

router.post('/login', async(req,res)=>{
    const {username,password} = req.body
    const user = await User.findOne({username})
    if(!user) return res.send("User not found")

    const match = await bcrypt.compare(password,user.password)
    if(!match) return res.send("Wrong password")

    req.session.userId = user._id
    res.redirect('/tasks')
})

router.get('/logout',(req,res)=>{
    req.session.destroy()
    res.redirect('/login')
})

module.exports = router