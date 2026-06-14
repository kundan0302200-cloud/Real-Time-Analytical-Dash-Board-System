import mongoose from "mongoose";
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    createdby: { type: Number, required: true },
    assignedto: { type: Number, required: true },
    priority: { type: Number, required: true, default: 2 },
    deadline: { type: String, required: true },
    status: { type: Number, required: true, default: 1 },
    vector: { type: [Number] }
}, {
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' }
})
const Tasks = mongoose.model("Tasks", taskSchema);

export default Tasks;
