const oracledb = require('oracledb');

const dbConfig = {
  user: "KHANMDMOHSIN1802_SCHEMA_W2BSC",
  password: "FCPTA4SD3IFCFq8V4YN3KA$9T3CJDY",
  connectString: "tcps://db.freesql.com:2484/26ai_un3c1",
  poolMin: 1,
  poolMax: 5
};

async function initDB() {
    try {
        await oracledb.createPool(dbConfig);
        console.log("Global Oracle Database connected successfully!");
    } catch (err) {
        console.error("Database connection failed:", err.message);
    }
}

async function getConnection() {
    return await oracledb.getConnection();
}

module.exports = { initDB, getConnection, dbConfig };
