const router = require('express').Router()
const Task = require('../models/Task')
const User = require('../models/User')

function isLogin(req,res,next){
    if(!req.session.userId) return res.redirect('/login')
    next()
}

router.get('/tasks', isLogin, async(req,res)=>{
    const tasks = await Task.find({
        $or:[
            {createdBy:req.session.userId},
            {'assignedTo.user':req.session.userId}
        ]
    }).populate('assignedTo.user')

    const users = await User.find()

    res.render('tasks',{tasks,users})
})

router.post('/tasks', isLogin, async(req,res)=>{
    await Task.create({
        title:req.body.title,
        createdBy:req.session.userId,
        assignedTo:[{user:req.session.userId}]
    })
    res.redirect('/tasks')
})

router.delete('/tasks/:id', isLogin, async(req,res)=>{
    await Task.findByIdAndDelete(req.params.id)
    res.redirect('/tasks')
})

router.post('/tasks/:id/complete', isLogin, async(req,res)=>{
    const task = await Task.findById(req.params.id)

    const assigned = task.assignedTo.find(a=>
        a.user.toString() === req.session.userId
    )

    if(assigned) assigned.completed = true

    if(task.assignedTo.every(a=>a.completed)){
        task.done = true
        task.doneAt = new Date()
    }

    await task.save()
    res.redirect('/tasks')
})

router.post('/tasks/:id/assign', isLogin, async(req,res)=>{
    const currentUser = await User.findById(req.session.userId)
    if(currentUser.role !== 'admin')
        return res.send("No permission")

    const task = await Task.findById(req.params.id)
    task.assignedTo.push({user:req.body.userId})
    await task.save()

    res.redirect('/tasks')
})

/* ===== API LEVEL 1 ===== */

router.get('/api/tasks', async(req,res)=>{
    const tasks = await Task.find().populate('createdBy')
    res.json(tasks)
})

router.get('/api/tasks/notdone', async(req,res)=>{
    const tasks = await Task.find({done:false})
    res.json(tasks)
})

router.get('/api/tasks/today', async(req,res)=>{
    const today = new Date()
    today.setHours(0,0,0,0)
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate()+1)

    const tasks = await Task.find({
        createdAt:{$gte:today,$lt:tomorrow}
    })
    res.json(tasks)
})

router.get('/api/tasks/user/:username', async(req,res)=>{
    const user = await User.findOne({username:req.params.username})
    const tasks = await Task.find({createdBy:user._id})
    res.json(tasks)
})

router.get('/api/tasks/nguyen', async(req,res)=>{
    const users = await User.find({fullName:/^Nguyễn/i})
    const ids = users.map(u=>u._id)
    const tasks = await Task.find({createdBy:{$in:ids}})
    res.json(tasks)
})

module.exports = router