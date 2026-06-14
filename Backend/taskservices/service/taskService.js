import Tasks from "../models/task.js";
import * as vectorService from "./vectorService.js";
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY || "REALTIMEANALYTICSDASHBOARDJWTSECRETKEY123456789";
const ADMIN_ROLE = 3;

function payloadFromToken(token) {
    if (!token) {
        throw new Error("JWT Token Missing");
    }

    const payload = jwt.verify(token, SECRETE_KEY);
    if (!payload.crid) {
        throw new Error("User id missing in token. Please sign in again.");
    }

    return payload;
}

function isAdmin(payload) {
    return Number(payload.role) === ADMIN_ROLE;
}

function requireAdmin(payload) {
    if (!isAdmin(payload)) {
        const error = new Error("Only admins can create, update, or delete tasks");
        error.code = 403;
        throw error;
    }
}

async function vectorForTask(data, existingTask = {}) {

    try {
        return await vectorService.generateVector(`${title} ${description}`.trim());
    } catch (error) {
        console.warn("Task vector generation skipped:", error.message);
        return existingTask.vector || [];
    }
}

export async function createTask(data, token) {
    try {
        const payload = payloadFromToken(token);
        requireAdmin(payload);

        const taskData = {
            title: data.title,
            description: data.description,
            createdby: Number(payload.crid),
            assignedto: Number(data.assignedto),
            priority: Number(data.priority ?? 2),
            deadline: data.deadline,
            status: Number(data.status ?? 1),
            vector: await vectorForTask(data)
        };

        const task = await Tasks.create(taskData); //Insert into MongoDB
        return { code: 200, message: "New task has been created", task };
    } catch (error) {
        return { code: error.code || 500, message: error.message };
    }
}
export async function getAllTasks(page, size, token) {
    let response;

    try {
        const payload = payloadFromToken(token); // Authorization
        const pageNumber = Math.max(Number(page) || 1, 1);
        const pageSize = Math.max(Number(size) || 50, 1);
        const skip = (pageNumber - 1) * pageSize;
        const filter = isAdmin(payload) ? {} : { assignedto: Number(payload.crid) };

        const tasks = await Tasks.find(filter)
            .skip(skip) // Skip records for pagination
            .limit(pageSize) // No of records to be fetched per page
            .sort({ createdat: -1 }); // Newest first

        const totalrecords = await Tasks.countDocuments(filter);

        response = {
            code: 200,
            page: pageNumber,
            size: pageSize,
            totalpages: Math.ceil(totalrecords / pageSize),
            tasks: tasks
        };
    } catch (e) {
        response = {
            code: 500,
            message: e.message
        };
    }

    return response;
}
export async function deleteTask(id, token) {
    let response;
    try {
        const payload = payloadFromToken(token); //Autorization
        requireAdmin(payload);

        const task = await Tasks.findOneAndDelete({ _id: id });

        if (!task)
            return { code: 404, message: "Task not found" };

        response = { code: 200, message: "Task has been deleted" };
    } catch (e) {
        response = { code: e.code || 500, message: e.message };
    }
    return response;
}

export async function getTask(id, token) {
    try {
        const payload = payloadFromToken(token);
        const filter = isAdmin(payload) ? { _id: id } : { _id: id, assignedto: Number(payload.crid) };
        const task = await Tasks.findOne(filter);

        if (!task)
            return { code: 404, message: "Task not found" };

        return { code: 200, task };
    } catch (e) {
        return { code: 500, message: e.message };
    }
}

export async function updateTask(id, data, token) {
    let response;
    try {
        const payload = payloadFromToken(token); //Autorization
        requireAdmin(payload);
        const { _id, createdby, createdat, updatedat, ...updateData } = data;
        const existingTask = await Tasks.findById(id);

        if (!existingTask)
            return { code: 404, message: "Task not found" };

        if (updateData.assignedto !== undefined) updateData.assignedto = Number(updateData.assignedto);
        if (updateData.priority !== undefined) updateData.priority = Number(updateData.priority);
        if (updateData.status !== undefined) updateData.status = Number(updateData.status);
        updateData.vector = await vectorForTask(updateData, existingTask);

        await Tasks.findOneAndUpdate({ _id: id }, updateData, { runValidators: true });

        response = { code: 200, message: "Task has been updated" };
    } catch (e) {
        response = { code: e.code || 500, message: e.message };
    }
    return response;
}

//Vector Search
export async function vectorSearch(query, token) {
    let response;
    try {
        const payload = payloadFromToken(token); //Authoeization

        const queryVector = await vectorService.generateVector(query);

        const tasks = await Tasks.find(isAdmin(payload) ? {} : { assignedto: Number(payload.crid) });

        const searchResult = tasks.map(task => {
                const similarity = vectorService.cosineSimilarity(queryVector, task.vector || []);
                console.log(task.title, similarity);
                return {...task._doc, similarity };
            })
            .filter(task => task.similarity > 0.10)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, 5);

        response = { code: 200, tasks: searchResult };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}