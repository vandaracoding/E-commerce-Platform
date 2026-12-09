import 'dotenv/config';
import { Sequelize } from 'sequelize';
const e=process.env;
export const db=new Sequelize(e.DB_NAME||'E_commerce',e.DB_USER||'sa',e.DB_PASSWORD||'',{host:e.DB_HOST||'DESKTOP-64079O0',dialect:'mssql',...(e.DB_PORT?{port:Number(e.DB_PORT)}:{}),dialectOptions:{options:{...(!e.DB_PORT?{instanceName:e.DB_INSTANCE||'SQL22'}:{}),encrypt:true,trustServerCertificate:e.DB_TRUST_CERT==='true'}},logging:false});
