import fs from 'fs';
import { airCargoData } from '../src/lib/data-air';
import { oceanCargoData } from '../src/lib/data-ocean';

const esc = (v: unknown) =>
  "'" + String(v ?? '').replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";

const lines: string[] = [];
lines.push('-- Hostinger MySQL Seed Data (57 Air + 17 Ocean)');
lines.push('TRUNCATE TABLE air_cargo_tracking;');

for (const r of airCargoData) {
  const vals = [
    r.no, r.po, r.service_type, r.shipper, r.consignee, r.qty, r.gw,
    r.pol, r.pod, r.mawb_bl, r.hawb, r.si_date, r.collection,
    r.fl1_origin, r.fl1_flight, r.fl1_departed,
    r.fl2_destination, r.fl2_flight, r.fl2_arrived,
    r.clearance_date, r.delivery_to_paiton, r.search_text,
  ].map(esc).join(', ');
  lines.push(
    `INSERT INTO air_cargo_tracking (no, po, service_type, shipper, consignee, qty, gw, pol, pod, mawb_bl, hawb, si_date, collection, fl1_origin, fl1_flight, fl1_departed, fl2_destination, fl2_flight, fl2_arrived, clearance_date, delivery_to_paiton, search_text) VALUES (${vals});`
  );
}

lines.push('');
lines.push('TRUNCATE TABLE ocean_cargo_tracking;');

for (const r of oceanCargoData) {
  const vals = [
    r.no, r.po, r.service_type, r.shipper, r.consignee, r.qty, r.gross_weight,
    r.pol, r.pod, r.bl_no, r.si_date, r.collection, r.departed, r.arrived,
    r.vessel, r.clearance_date, r.delivery_to_paiton, r.search_text,
  ].map(esc).join(', ');
  lines.push(
    `INSERT INTO ocean_cargo_tracking (no, po, service_type, shipper, consignee, qty, gross_weight, pol, pod, bl_no, si_date, collection, departed, arrived, vessel, clearance_date, delivery_to_paiton, search_text) VALUES (${vals});`
  );
}

fs.writeFileSync('hostinger-seed.sql', lines.join('\n'), 'utf8');
console.log(`Generated hostinger-seed.sql: ${airCargoData.length} air + ${oceanCargoData.length} ocean`);
