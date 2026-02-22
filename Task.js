const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema({
    title:String,
    createdBy:{ type:mongoose.Schema.Types.ObjectId, ref:'User' },
    assignedTo:[{
        user:{ type:mongoose.Schema.Types.ObjectId, ref:'User' },
        completed:{ type:Boolean, default:false }
    }],
    done:{ type:Boolean, default:false },
    doneAt:Date,
    createdAt:{ type:Date, default:Date.now }
})

module.exports = mongoose.model('Task',taskSchema)