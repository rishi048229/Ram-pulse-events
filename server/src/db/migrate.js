/**
 * Idempotent migration runner: `npm run db:migrate`.
 * Applies additive migrations, syncs the `plans` table from config/plans.js and
 * backfills category slugs. Never drops data.
 */
import pool from '../config/database.js';
import { statements as m004 } from './migrations/004_marketplace_foundations.js';
import { statements as m005 } from './migrations/005_admin_and_notifications.js';
import { PLANS } from '../config/plans.js';
import { CATEGORY_SCHEMAS } from '../config/categorySchemas.js';

const MIGRATIONS = [['004_marketplace_foundations', m004], ['005_admin_and_notifications', m005]];

export async function runMigrations(log = console.log) {
  for (const [name, statements] of MIGRATIONS) {
    log(`Applying ${name} (${statements.length} statements)...`);
    for (const sql of statements) {
      await pool.query(sql);
    }
  }

  for (const p of PLANS) {
    await pool.query(
      `INSERT INTO plans (code, name, tagline, price_monthly, price_yearly, lead_quota,
                          commission_percent, features, highlights, popular, sort_order, active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,TRUE,CURRENT_TIMESTAMP)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, tagline = EXCLUDED.tagline, price_monthly = EXCLUDED.price_monthly,
         price_yearly = EXCLUDED.price_yearly, lead_quota = EXCLUDED.lead_quota,
         commission_percent = EXCLUDED.commission_percent, features = EXCLUDED.features,
         highlights = EXCLUDED.highlights, popular = EXCLUDED.popular,
         sort_order = EXCLUDED.sort_order, active = TRUE, updated_at = CURRENT_TIMESTAMP`,
      [p.code, p.name, p.tagline, p.price_monthly, p.price_yearly, p.lead_quota, p.commission_percent,
        JSON.stringify(p.features), JSON.stringify(p.highlights), !!p.popular, p.sort_order]
    );
  }
  await pool.query(`UPDATE plans SET active = FALSE WHERE code <> ALL($1)`, [PLANS.map((p) => p.code)]);
  log(`Synced ${PLANS.length} plans.`);

  for (const c of CATEGORY_SCHEMAS) {
    await pool.query(
      `UPDATE vendors SET category_slug = $1,
              slot_mode = CASE WHEN category_slug IS NULL THEN $3 ELSE slot_mode END,
              daily_capacity = CASE WHEN category_slug IS NULL THEN $4 ELSE daily_capacity END
        WHERE category_slug IS DISTINCT FROM $1 AND LOWER(category) = ANY($2)`,
      [c.slug, [c.label, ...c.aliases].map((s) => s.toLowerCase()), c.slotMode, c.defaultCapacity]
    );
  }
  log('Backfilled vendor category slugs.');

  // Profile strength is stored on the vendor row; recompute it with the current formula.
  const { default: VendorService } = await import('../services/vendorService.js');
  const vendors = await pool.query('SELECT id FROM vendors');
  for (const v of vendors.rows) await VendorService.refreshCompletion(v.id);
  log(`Recomputed profile strength for ${vendors.rows.length} vendors.`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  runMigrations()
    .then(() => { console.log('Migrations complete.'); return pool.end(); })
    .then(() => process.exit(0))
    .catch((err) => { console.error('Migration failed:', err); process.exit(1); });
}
