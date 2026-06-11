const pg = require('pg');
const con = new pg.Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'dg_menu',
    password: 'Aadesh@4021',
    port: 5432,     // default PostgreSQL Port
});
module.exports = con;
