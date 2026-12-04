import express from 'express'; import helmet from 'helmet'; import cors from 'cors'; import {db} from './db.js';
const app=express(); app.use(helmet()); app.use(cors({origin:'http://localhost:5173'})); app.use(express.json());
app.get('/api/health',async(req,res)=>{try{await db.authenticate();res.json({database:'connected'});}catch{res.status(503).json({database:'unavailable'});}});
app.get('/api/products',async(req,res)=>{try{const [rows]=await db.query('SELECT TOP (100) p.Id,p.Name,p.Price,p.Stock,p.ImageUrl,c.Name AS Category FROM dbo.Products p JOIN dbo.Categories c ON c.Id=p.CategoryId WHERE p.Active=1 ORDER BY p.Id DESC');res.json(rows);}catch{res.status(503).json({error:'Catalog unavailable'});}});
app.listen(process.env.PORT||4000);
