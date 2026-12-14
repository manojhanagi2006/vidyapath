import { pool } from './db.js';
import { OPPORTUNITIES } from '../src/data/opportunities.ts';

const client = await pool.connect();
try {
  await client.query('BEGIN');
  for (const o of OPPORTUNITIES) {
    await client.query(`INSERT INTO opportunities
      (id,name,short_name,provider_name,provider_type,opportunity_type,benefit_summary,benefit_amount_annual,deadline,deadline_note,official_url,verify_details_note,last_verified,description,documents,how_to_apply,criteria,source_url,last_checked_at,status,is_verified)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb,$17::jsonb,$11,now(),'published',false)
      ON CONFLICT (id) DO NOTHING`, [o.id,o.name,o.shortName ?? null,o.providerName,o.providerType,o.opportunityType,o.benefitSummary,o.benefitAmountAnnual,o.deadline,o.deadlineNote ?? null,o.officialUrl,o.verifyDetailsNote,o.lastVerified || null,o.description,JSON.stringify(o.documents),JSON.stringify(o.howToApply),JSON.stringify(o.criteria)]);
  }
  await client.query('COMMIT');
  console.log(`Seeded ${OPPORTUNITIES.length} initial opportunities (existing records unchanged).`);
} catch (error) { await client.query('ROLLBACK'); throw error; }
finally { client.release(); await pool.end(); }
