const express = require("express");
const cors = require("cors");

const bedRoutes = require("./routes/bedRoutes.js");
const wardRoutes=require("./routes/wardRoutes.js");
const lab_testRoutes=require("./routes/lab_testRoutes.js");



const app = express();
const PORT = 3000;



app.use("/beds", bedRoutes);
app.use("/wards",wardRoutes);
app.use("/lab_tests",lab_testRoutes);

module.exports = app;
