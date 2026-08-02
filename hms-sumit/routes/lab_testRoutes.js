const express = require('express');
const router = express.Router();


const {
        addLabTest,
        getLabTestById,
        updateLabtest,
        getPreviousLabTest,
        getNextLabTest,
        getNextLabTestId,
        searchltByID
} = require("../controllers/lab_testController");


router.get("/generate-nextLabTest-id",getNextLabTestId);
router.post("/add",addLabTest);
router.get("/searchbyltid",searchltByID);
router.put("/:id",updateLabtest);
router.get("/:id",getLabTestById);

router.get("/previous/:id", getPreviousLabTest);
router.get("/next/:id", getNextLabTest);

module.exports = router;