const express = require('express');
const router = express.Router();

const {
    getBedTypes,
    getWardTypes,
    getWardDetails,
    addBed,
    getBeds,
    getBedById,
    getPreviousBed,
    getNextBed,
    updateBed,
    getNextBedId,
    searchBeds,
    searchBedsByID
} = require('../controllers/bedController.js');

router.get("/lov/bed-type", getBedTypes);
router.get("/WardTypes",getWardTypes);
router.get("/wards/:id/details", getWardDetails);
router.get("/generate-next-id",getNextBedId);
router.get("/search",searchBeds);
router.get("/searchbyid",searchBedsByID);

router.post('/addbed', addBed);
// router.get('/allbeds', getBeds);
router.put("/:id", updateBed);

router.get("/previous/:id", getPreviousBed);
router.get("/next/:id", getNextBed);
router.get("/:id", getBedById);


module.exports = router;