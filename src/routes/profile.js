const express = require("express");

const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData } = require("../utils/validation");
profileRouter.get("/profile/view", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (err) {
        res.status(400).send("ERROR: " + err.message);
    }
});

profileRouter.patch("/profile/update", userAuth, async (req, res) => {
    try {
        if(!validateEditProfileData(req)) {
            // return res.status(400).send("Invalid profile data");
            throw new Error("Invalid profile data");
        }
        const userLoggedIn = req.user;

        Object.keys(req.body).forEach((key) => {
            userLoggedIn[key] = req.body[key];
        });

        const updatedUser = await userLoggedIn.save();
        res.send(`Profile updated successfully for ${updatedUser.firstName} ${updatedUser.lastName}`);
    } catch (err) {
        res.status(400).send("ERROR: " + err.message);
    }
});

module.exports = profileRouter;
