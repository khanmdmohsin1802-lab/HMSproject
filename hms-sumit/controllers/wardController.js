const oracledb = require("oracledb");
const { getConnection } = require("../../config/db.js");


async function addWard(req, res) {
    const { ward_name, ward_capacity } = req.body;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(
            `INSERT INTO mst_ward
            (ward_name, ward_capacity)
            VALUES (:ward_name, :ward_capacity)
            RETURNING ward_id INTO :ward_id`,
            {
                ward_name,
                ward_capacity,
                ward_id: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER
                }
            },
            { autoCommit: true }
        );

        const generatedWardId = result.outBinds.ward_id[0];

        res.status(201).json({
            message: "Ward added successfully.",
            ward_id: generatedWardId
        });

    } catch (err) {

        // console.log(err);
        res.status(500).json({
            message: "Failed to add Ward Details."
        });

    } finally {

        if (connection)
            await connection.close();
    }
}

async function getWardById(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_ward
             WHERE ward_id=:id`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Ward Not Found"
            });

        }
        // console.log(result.rows[0]);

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

async function updateWard(req, res) {

    const { ward_name, ward_capacity } = req.body;

    const wardId = req.params.id;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `UPDATE mst_ward
             SET
                ward_name = :ward_name,
                ward_capacity = :ward_capacity
             WHERE ward_id = :ward_id`,

            {
                ward_name,
                ward_capacity,
                ward_id: wardId
            },

            {
                autoCommit: true
            }

        );

        if (result.rowsAffected === 0) {

            return res.status(404).json({

                message: "Ward not found."

            });

        }

        res.json({

            message: "Ward Details updated successfully."

        });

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

async function getPreviousWard(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_ward
             WHERE ward_id = (
                SELECT MAX(ward_id)
                FROM mst_ward
                WHERE ward_id < :id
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
            message: err.message
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

async function getNextWard(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_ward
             WHERE ward_id = (
                SELECT MIN(ward_id)
                FROM mst_ward
                WHERE ward_id > :id
             )`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "This is the last record."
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

async function getNextWardId(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT NVL(MAX(ward_id),0)+1 AS next_id
             FROM mst_ward`,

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

            // message: err.message
            message: "Cannot generate Next Ward ID."

        });

    }

    finally {

        if (connection)
            await connection.close();

    }

}


async function searchWardByID(req, res) {

    const term = req.query.term;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                w.ward_id,
                w.ward_name,
                w.ward_capacity
            FROM mst_ward w
            WHERE UPPER(w.ward_id) LIKE UPPER(:term || '%')
            ORDER BY w.ward_id`,

            { term },

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "No Ward ID Found."
            });

        }

        res.json(result.rows);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Unable to search Wards."
        });

    } finally {

        if (connection)
            await connection.close();

    }

}


module.exports = {
    addWard,
    getWardById,
    updateWard,
    getPreviousWard,
    getNextWard,
    getNextWardId,
    searchWardByID

};