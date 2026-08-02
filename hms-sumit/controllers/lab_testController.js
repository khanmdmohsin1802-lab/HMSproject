const oracledb = require("oracledb");
const { getConnection } = require("../../config/db.js");

async function addLabTest(req, res) {
    const { test_name, test_fee } = req.body;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(
            `INSERT INTO mst_lab_test
            (test_name, test_fee)
            VALUES (:test_name, :test_fee)
            RETURNING lab_test_id INTO :lab_test_id`,
            {
                test_name,
                test_fee,
                lab_test_id: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER
                }
            },
            { autoCommit: true }
        );

        const generatedLabTestId = result.outBinds.lab_test_id[0];

        res.status(201).json({
            message: "Lab Test added successfully.",
            lab_test_id: generatedLabTestId
        });

    } catch (err) {

        // console.log(err);
        res.status(500).json({
            message: "Failed to add Lab Test Details."
        });

    } finally {

        if (connection)
            await connection.close();
    }
}

async function getLabTestById(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_lab_test
             WHERE lab_test_id=:id`,

            [req.params.id],

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Lab Test Not Found"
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

async function updateLabtest(req, res) {

    const { test_name, test_fee } = req.body;

    const labTestId = req.params.id;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `UPDATE mst_lab_test
             SET
                test_name = :test_name,
                test_fee = :test_fee
             WHERE lab_test_id = :labtest_Id`,

            {
                test_name,
                test_fee,
                labtest_id: labTestId
            },

            {
                autoCommit: true
            }

        );

        if (result.rowsAffected === 0) {

            return res.status(404).json({

                message: "Lab Test not found."

            });

        }

        res.json({

            message: "Lab Test Details updated successfully."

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

async function getPreviousLabTest(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_lab_test
             WHERE lab_test_id = (
                SELECT MAX(lab_test_id)
                FROM mst_lab_test
                WHERE lab_test_id < :id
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

async function getNextLabTest(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT *
             FROM mst_lab_test
             WHERE lab_test_id = (
                SELECT MIN(lab_test_id)
                FROM mst_lab_test
                WHERE lab_test_id > :id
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

async function getNextLabTestId(req, res) {

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT NVL(MAX(lab_test_id),0)+1 AS next_id
             FROM mst_lab_test`,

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
            message: "Cannot generate Next Lab Test ID."

        });

    }

    finally {

        if (connection)
            await connection.close();

    }

}

async function searchltByID(req, res) {

    const term = req.query.term;

    let connection;

    try {

        connection = await getConnection();

        const result = await connection.execute(

            `SELECT
                lt.lab_test_id,
                lt.test_name,
                lt.test_fee
            FROM mst_lab_test lt
            WHERE UPPER(lt.lab_test_id) LIKE UPPER(:term || '%')
            ORDER BY lt.lab_test_id`,

            { term },

            {
                outFormat: oracledb.OUT_FORMAT_OBJECT
            }

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "No Lab Test ID Found."
            });

        }

        res.json(result.rows);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Unable to search Lab Tests."
        });

    } finally {

        if (connection)
            await connection.close();

    }

}

module.exports = {
    addLabTest,
    getLabTestById,
    updateLabtest,
    getPreviousLabTest,
    getNextLabTest,
    getNextLabTestId,
    searchltByID

};