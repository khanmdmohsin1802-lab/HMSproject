const express = require('express');
const router = express.Router();


const {
        addWard,
        getWardById,
        updateWard,
        getPreviousWard,
        getNextWard,
        getNextWardId,
        searchWardByID
} = require("../controllers/wardController.js");



router.get("/generate-nextWard-id",getNextWardId);
router.post("/add",addWard);
router.get("/searchbywid",searchWardByID);
router.put("/:id",updateWard);
router.get("/:id",getWardById);

router.get("/previous/:id", getPreviousWard);
router.get("/next/:id", getNextWard);

module.exports = router;