const { initDB, getConnection } = require('./config/db.js');

async function test() {
    await initDB();
    const conn = await getConnection();
    const res = await conn.execute(
        `SELECT column_name FROM user_tab_columns WHERE table_name = 'MST_WARD'`
    );
    console.log(res.rows);
    process.exit(0);
}
test();
