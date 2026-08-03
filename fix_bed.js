const fs = require('fs');
const file = 'hms-sumit/controllers/bedController.js';
let content = fs.readFileSync(file, 'utf8');

// 1. addBed query 1
content = content.replace(
    /SELECT[\s\S]*?w\.ward_capacity,[\s\S]*?COUNT\(b\.bed_id\) AS beds_created[\s\S]*?FROM mst_ward w[\s\S]*?LEFT JOIN mst_bed b[\s\S]*?ON w\.ward_id = b\.ward_id[\s\S]*?WHERE w\.ward_id = :id[\s\S]*?GROUP BY w\.ward_capacity/m,
    `SELECT
                w.ward_name,
                w.ward_capacity,
                COUNT(b.bed_id) AS beds_created
            FROM mst_ward w
            LEFT JOIN mst_bed b
            ON w.ward_name = b.ward_name
            WHERE w.ward_id = :id
            GROUP BY w.ward_name, w.ward_capacity`
);

// addBed capacity extract
content = content.replace(
    /const capacity = wardInfo\.rows\[0\]\.WARD_CAPACITY;/m,
    `const wardName = wardInfo.rows[0].WARD_NAME;\n        const capacity = wardInfo.rows[0].WARD_CAPACITY;`
);

// addBed insert
content = content.replace(
    /INSERT INTO mst_bed[\s\S]*?\(WARD_ID, BED_NUMBER, BED_TYPE\)[\s\S]*?VALUES \(:ward_id, :bed_number, :bed_type\)/m,
    `INSERT INTO mst_bed
            (WARD_NAME, BED_NUMBER, BED_TYPE)
            VALUES (:ward_name, :bed_number, :bed_type)`
);

// addBed bind params
content = content.replace(
    /ward_id,[\s\S]*?bed_number,[\s\S]*?bed_type,/m,
    `ward_name: wardName,\n                bed_number,\n                bed_type,`
);

// 2. getBedById, getPreviousBed, getNextBed
content = content.replace(
    /b\.ward_id,[\s\S]*?w\.ward_name[\s\S]*?FROM mst_bed b[\s\S]*?INNER JOIN mst_ward w[\s\S]*?ON b\.ward_id = w\.ward_id/g,
    `w.ward_id,
                w.ward_name
             FROM mst_bed b
             INNER JOIN mst_ward w
             ON b.ward_name = w.ward_name`
);

// 3. updateBed
content = content.replace(
    /connection = await getConnection\(\);[\s\S]*?const result = await connection\.execute\([\s\S]*?`UPDATE mst_bed/m,
    `connection = await getConnection();\n\n        const wardInfo = await connection.execute(\n            \`SELECT ward_name FROM mst_ward WHERE ward_id = :id\`,\n            [ward_id],\n            { outFormat: oracledb.OUT_FORMAT_OBJECT }\n        );\n        const wardName = wardInfo.rows[0].WARD_NAME;\n\n        const result = await connection.execute(\n            \`UPDATE mst_bed`
);

// updateBed query
content = content.replace(
    /SET[\s\S]*?ward_id = :ward_id,[\s\S]*?bed_number = :bed_number,/m,
    `SET
                ward_name = :ward_name,
                bed_number = :bed_number,`
);

// updateBed bind params
content = content.replace(
    /ward_id,[\s\S]*?bed_number,[\s\S]*?bed_type,[\s\S]*?bed_id: bedId/m,
    `ward_name: wardName,\n                bed_number,\n                bed_type,\n                bed_id: bedId`
);

// 4. getWardDetails
content = content.replace(
    /ON w\.ward_id = b\.ward_id/g,
    `ON w.ward_name = b.ward_name`
);

// 5. searchBeds and searchBedsByID
content = content.replace(
    /ON b\.ward_id = w\.ward_id/g,
    `ON b.ward_name = w.ward_name`
);

fs.writeFileSync(file, content);
console.log('Fixed bedController.js');
