import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { pool } from './db.js';

const app = express();
app.use(cors({ origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((value) => value.trim()) }));
app.use(express.json({ limit: '200kb' }));
const types = new Set(['scholarship','exam','scheme','internship','job']);
const providers = new Set(['central','state','private','csr']);
const mapRow = (r) => ({ id:r.id,name:r.name,shortName:r.short_name ?? undefined,providerName:r.provider_name,providerType:r.provider_type,opportunityType:r.opportunity_type,benefitSummary:r.benefit_summary,benefitAmountAnnual:Number(r.benefit_amount_annual),deadline:r.deadline,deadlineNote:r.deadline_note ?? undefined,officialUrl:r.official_url,verifyDetailsNote:r.verify_details_note,lastVerified:r.last_verified ? String(r.last_verified).slice(0,10) : '',description:r.description,documents:r.documents,howToApply:r.how_to_apply,criteria:r.criteria,sourceUrl:r.source_url ?? undefined,sourceId:r.source_id ?? undefined,lastCheckedAt:r.last_checked_at ?? undefined,status:r.status,isVerified:r.is_verified });
const admin = (req,res,next) => {
  if (!process.env.ADMIN_API_TOKEN || req.get('authorization') !== `Bearer ${process.env.ADMIN_API_TOKEN}`) return res.status(401).json({error:'Invalid or missing admin token.'});
  next();
};
app.get('/api/health', async (_req,res) => { try { await pool.query('SELECT 1'); res.json({ok:true}); } catch { res.status(503).json({ok:false,error:'Database unavailable'}); } });
app.get('/api/opportunities', async (_req,res,next) => { try { const {rows}=await pool.query("SELECT * FROM opportunities WHERE status='published' ORDER BY deadline ASC, name ASC"); res.json(rows.map(mapRow)); } catch(e){ next(e); } });
app.get('/api/opportunities/:id', async (req,res,next) => { try { const {rows}=await pool.query("SELECT * FROM opportunities WHERE id=$1 AND status='published'",[req.params.id]); if(!rows[0]) return res.status(404).json({error:'Opportunity not found'}); res.json(mapRow(rows[0])); } catch(e){ next(e); } });
app.post('/api/submissions', async (req,res,next) => {
  const b=req.body ?? {};
  if (!b.name?.trim() || !b.providerName?.trim() || !b.description?.trim() || !b.benefitSummary?.trim() || !types.has(b.opportunityType) || !providers.has(b.providerType) || !b.deadline?.trim()) return res.status(400).json({error:'Complete the required opportunity fields.'});
  for (const [label,value] of [['officialUrl',b.officialUrl],['sourceUrl',b.sourceUrl]]) { try { const u=new URL(value); if(!['https:','http:'].includes(u.protocol)) throw new Error(); } catch { return res.status(400).json({error:`A valid ${label} is required.`}); } }
  try {
    const id=`submission-${randomUUID()}`;
    await pool.query(`INSERT INTO opportunities (id,name,provider_name,provider_type,opportunity_type,benefit_summary,benefit_amount_annual,deadline,official_url,verify_details_note,last_verified,description,documents,how_to_apply,criteria,source_url,status,is_verified,contact_email)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,NULL,$10,'[]','[]','{}',$11,'pending_review',false,$12)`,[id,b.name.trim(),b.providerName.trim(),b.providerType,b.opportunityType,b.benefitSummary.trim(),Number.isFinite(Number(b.benefitAmountAnnual))?Math.max(0,Number(b.benefitAmountAnnual)):0,b.deadline.trim(),b.officialUrl,b.description.trim(),b.sourceUrl,b.contactEmail||null]);
    res.status(201).json({id,message:'Submitted for review. It will appear publicly only after an administrator verifies it.'});
  } catch(e){ next(e); }
});
app.get('/api/admin/submissions',admin,async (_req,res,next)=>{try{const {rows}=await pool.query("SELECT * FROM opportunities WHERE status='pending_review' ORDER BY created_at ASC");res.json(rows.map(mapRow));}catch(e){next(e);}});
app.patch('/api/admin/submissions/:id',admin,async(req,res,next)=>{try{const status=req.body?.action==='approve'?'published':req.body?.action==='reject'?'rejected':null;if(!status)return res.status(400).json({error:'action must be approve or reject'});const {rowCount}=await pool.query("UPDATE opportunities SET status=$1,is_verified=($1='published'),last_verified=CASE WHEN $1='published' THEN CURRENT_DATE ELSE last_verified END,last_checked_at=now(),updated_at=now() WHERE id=$2 AND status='pending_review'",[status,req.params.id]);if(!rowCount)return res.status(404).json({error:'Pending submission not found'});res.json({message:status==='published'?'Verified and published.':'Submission rejected.'});}catch(e){next(e);}});
app.use((error,_req,res,_next)=>{console.error(error);res.status(500).json({error:'Unexpected server error.'});});
const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`VidyāPath API listening on http://localhost:${port}`));
