import {db} from './db.js'; import {readFile} from 'node:fs/promises';
try { await db.authenticate(); for(const name of ['001_catalog.sql','003_auth_products.sql']) {const sql=await readFile(new URL('../../database/'+name,import.meta.url),'utf8'); await db.transaction(transaction=>db.query(sql,{transaction})); console.log(name+' applied');} } finally {await db.close();}
