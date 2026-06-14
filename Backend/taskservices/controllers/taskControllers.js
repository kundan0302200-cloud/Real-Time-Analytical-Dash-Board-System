import express from 'express';
import * as taskServices from '../service/taskService.js';

const router = express.Router();

function tokenFromRequest(req) {
    const auth = req.headers.authorization;
    if (auth?.toLowerCase().startsWith("bearer ")) {
        return auth.slice(7);
    }
    return req.headers.token;
}

router.post("/createtask", async(req, res) => {
    res.json(await taskServices.createTask(req.body, tokenFromRequest(req)));
});

router.get("/getalltasks/:PAGE/:SIZE", async(req, res) => {
    const { PAGE, SIZE } = req.params;
    const response = await taskServices.getAllTasks(PAGE, SIZE, tokenFromRequest(req));
    res.json(response);
});
router.delete("/deletetask/:ID", async(req, res) => {
    const { ID } = req.params;
    const response = await taskServices.deleteTask(ID, tokenFromRequest(req));
    res.json(response);
});
router.get("/gettask/:ID", async(req, res) => {
    const { ID } = req.params;
    const response = await taskServices.getTask(ID, tokenFromRequest(req));
    res.json(response);
});
router.put("/updatetask/:ID", async(req, res) => {
    const { ID } = req.params;
    const response = await taskServices.updateTask(ID, req.body, tokenFromRequest(req));
    res.json(response);
});

router.get("/vectorsearch/:QUERY", async(req, res) => {
    const { QUERY } = req.params;
    const response = await taskServices.vectorSearch(QUERY, tokenFromRequest(req));
    res.json(response);
})

export default router;
