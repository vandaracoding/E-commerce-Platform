import {db} from './db.js'; import {readFile} from 'node:fs/promises';
try{await db.authenticate(); const sql=await readFile(new URL('../../database/001_catalog.sql',import.meta.url),'utf8'); await db.transaction(async transaction=>{await db.query(sql,{transaction});}); console.log('Catalog migration complete');}finally{await db.close();}
