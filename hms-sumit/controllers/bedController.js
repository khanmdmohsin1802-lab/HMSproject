const oracledb = require("oracledb");
const { getConnection } = require("../../config/db.js");

async function getBedTypes(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT lov_value
             FROM mst_lov
             WHERE lov_type = 'BED_TYPE'
             AND is_active = 'Y'
             ORDER BY lov_value`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );

        res.json(result.rows);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: err.message
        });

    } finally {

        if (connection)
            await connection.close();
    }

}

async function getWardTypes(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT ward_id,ward_name
             FROM mst_ward
             WHERE is_active = 'Y'
             ORDER BY ward_name`,
            [],
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }
        );
        // console.log(result);
        res.json(result.rows);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message
        });

    } finally {

        if (connection)
            await connection.close();
    }

}

async function addBed(req, res) {
    const { ward_id, bed_number, bed_type } = req.body;

    let connection;

    try {

        connection = await getConnection();


        const wardInfo = await connection.execute(

            `SELECT
                w.ward_capacity,
                COUNT(b.bed_id) AS beds_created
            FROM mst_ward w
            LEFT JOIN mst_bed b
            ON w.ward_id = b.ward_id
            WHERE w.ward_id = :id
            GROUP BY w.ward_capacity`,

            [ward_id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        const capacity = wardInfo.rows[0].WARD_CAPACITY;
        const bedsCreated = wardInfo.rows[0].BEDS_CREATED;

        if (bedsCreated >= capacity) {

            return res.status(400).json({

                message: "Ward capacity is full. Cannot add more beds."

            });

        }

        const result = await connection.execute(
            `INSERT INTO mst_bed
            (WARD_ID, BED_NUMBER, BED_TYPE)
            VALUES (:ward_id, :bed_number, :bed_type)
            RETURNING BED_ID INTO :bed_id`,
            {
                ward_id,
                bed_number,
                bed_type,
                bed_id: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER
                }
            },
            { autoCommit: true }
        );

        const generatedBedId = result.outBinds.bed_id[0];

        res.status(201).json({
            message: "Bed added successfully.",
            bed_id: generatedBedId
        });

    } catch (err) {

        // console.log(err);
        res.status(500).json({
            message: "Failed to add bed. Enter Unique Bed Number."
        });

    } finally {

        if (connection)
            await connection.close();
    }
}

async function getBeds(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT * FROM mst_bed`
        );

        res.json(result.rows);

    } catch (err) {

        console.log(err);

    } finally {

        if (connection)
            await connection.close();
    }
}

async function getBedById(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                b.bed_id,
                b.bed_number,
                b.bed_type,
                b.ward_id,
                w.ward_name
             FROM mst_bed b
             INNER JOIN mst_ward w
             ON b.ward_id = w.ward_id
             WHERE b.bed_id = :id`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Bed Not Found"
            });

        }

        res.json(result.rows[0]);

    } catch (err) {

        res.status(500).json({
            // message: err.message
            message: "Error from Database. Get Bed Section"
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function getPreviousBed(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                b.bed_id,
                b.bed_number,
                b.bed_type,
                b.ward_id,
                w.ward_name
             FROM mst_bed b
             INNER JOIN mst_ward w
             ON b.ward_id = w.ward_id
             WHERE b.bed_id = (
                    SELECT MAX(bed_id)
                    FROM mst_bed
                    WHERE bed_id < :id
             )`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "This is the first record."
            });

        }

        res.json(result.rows[0]);

    } catch (err) {

        res.status(500).json({
            // message: err.message
            message: "Can not go to previous. DB Error"
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function getNextBed(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                b.bed_id,
                b.bed_number,
                b.bed_type,
                b.ward_id,
                w.ward_name
             FROM mst_bed b
             INNER JOIN mst_ward w
             ON b.ward_id = w.ward_id
             WHERE b.bed_id = (
                    SELECT MIN(bed_id)
                    FROM mst_bed
                    WHERE bed_id > :id
             )`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "This is the Last record."
            });

        }

        res.json(result.rows[0]);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function updateBed(req, res) {

    const { ward_id, bed_number, bed_type } = req.body;

    const bedId = req.params.id;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `UPDATE mst_bed
             SET
                ward_id = :ward_id,
                bed_number = :bed_number,
                bed_type = :bed_type
             WHERE bed_id = :bed_id`,

            {
                ward_id,
                bed_number,
                bed_type,
                bed_id: bedId
            },

            {
                autoCommit: true
            }

        );

        if (result.rowsAffected === 0) {

            return res.status(404).json({

                message: "Bed not found."

            });

        }

        res.json({

            message: "Bed updated successfully."

        });

    } catch (err) {

        console.error(err);

        res.status(500).json({

            // message: err.message
            message: "Error From DataBase.Update Bed section."

        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function getWardDetails(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const wardId = req.params.id;

        const result = await connection.execute(

            `SELECT
                w.ward_capacity,
                COUNT(b.bed_id) AS beds_created
             FROM mst_ward w
             LEFT JOIN mst_bed b
             ON w.ward_id = b.ward_id
             WHERE w.ward_id = :id
             GROUP BY w.ward_capacity`,

            [wardId],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Ward not found"
            });

        }
        // console.log(result);

        const capacity = result.rows[0].WARD_CAPACITY;
        const bedsCreated = result.rows[0].BEDS_CREATED;

        res.json({
            capacity,
            availableBeds: capacity - bedsCreated
        });

    }

    catch (err) {

        console.log(err);

        res.status(500).json({
            message: err.message

        });

    }

    finally {

        if (connection)
            await connection.close();

    }

}

async function getNextBedId(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT NVL(MAX(bed_id),0)+1 AS next_id
             FROM mst_bed`,

            [],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );
        //  console.log(result.rows[0]);

        res.json(result.rows[0]);

    }

    catch (err) {

        res.status(500).json({

            message: err.message
            // message: "Cannot generate Next Bed ID."

        });

    }

    finally {

        if (connection)
            await connection.close();

    }

}

async function searchBeds(req, res) {

    const term = req.query.term;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                b.bed_id,
                b.bed_number,
                w.ward_name,
                b.bed_type
            FROM mst_bed b
            INNER JOIN mst_ward w
                ON b.ward_id = w.ward_id
            WHERE UPPER(b.bed_number) LIKE UPPER(:term || '%')
            ORDER BY b.bed_number`,

            { term },

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "No Bed Found."
            });

        }

        res.json(result.rows);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Unable to search beds."
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function searchBedsByID(req, res) {

    const term = req.query.term;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                b.bed_id,
                b.bed_number,
                w.ward_name,
                b.bed_type
            FROM mst_bed b
            INNER JOIN mst_ward w
                ON b.ward_id = w.ward_id
            WHERE UPPER(b.bed_id) LIKE UPPER(:term || '%')
            ORDER BY b.bed_id`,

            { term },

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "No Bed ID Found."
            });

        }

        res.json(result.rows);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Unable to search beds."
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

module.exports = {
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
};