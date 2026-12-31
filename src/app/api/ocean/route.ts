import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '../../../lib/db';
import { isAdminRequest } from '../../../lib/auth';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const bl = req.nextUrl.searchParams.get('bl')?.trim();
  if (!bl && !isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
  }

  try {
    if (bl) {
      const normalized = bl.toUpperCase();
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT * FROM ocean_cargo_tracking
         WHERE UPPER(TRIM(bl_no)) = ? OR UPPER(TRIM(po)) = ?
         LIMIT 1`,
        [normalized, normalized]
      );
      if (rows.length === 0) {
        return NextResponse.json({ data: null });
      }
      return NextResponse.json({ data: { ...rows[0], id: String(rows[0].id) } });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM ocean_cargo_tracking ORDER BY id ASC'
    );
    return NextResponse.json({
      data: rows.map((r) => ({ ...r, id: String(r.id) })),
    });
  } catch (err: any) {
    console.error('GET /api/ocean error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
  }

  try {
    const body = await req.json();

    // Bulk replace (Excel import)
    if (body.replaceAll && Array.isArray(body.records)) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM ocean_cargo_tracking');
        for (const r of body.records) {
          await conn.query(
            `INSERT INTO ocean_cargo_tracking (
              no, po, service_type, shipper, consignee, qty, gross_weight, pol, pod, bl_no,
              si_date, collection, departed, arrived, vessel, clearance_date, delivery_to_paiton, search_text
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              r.no || '', r.po || '', r.service_type || '', r.shipper || '', r.consignee || '',
              r.qty || '', r.gross_weight || '', r.pol || '', r.pod || '', r.bl_no || '',
              r.si_date || '', r.collection || '', r.departed || '', r.arrived || '',
              r.vessel || '', r.clearance_date || '', r.delivery_to_paiton || '',
              r.search_text || '',
            ]
          );
        }
        await conn.commit();
        return NextResponse.json({ ok: true, count: body.records.length });
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    }

    // Single insert
    const r = body;
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO ocean_cargo_tracking (
        no, po, service_type, shipper, consignee, qty, gross_weight, pol, pod, bl_no,
        si_date, collection, departed, arrived, vessel, clearance_date, delivery_to_paiton, search_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        r.no || '', r.po || '', r.service_type || '', r.shipper || '', r.consignee || '',
        r.qty || '', r.gross_weight || '', r.pol || '', r.pod || '', r.bl_no || '',
        r.si_date || '', r.collection || '', r.departed || '', r.arrived || '',
        r.vessel || '', r.clearance_date || '', r.delivery_to_paiton || '',
        r.search_text || '',
      ]
    );
    return NextResponse.json({ ok: true, id: String(res.insertId) });
  } catch (err: any) {
    console.error('POST /api/ocean error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
  }

  try {
    const r = await req.json();
    const numericId = Number(r.id);
    if (!r.id || !Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'Invalid or missing id' }, { status: 400 });
    }
    await pool.query(
      `UPDATE ocean_cargo_tracking SET
        no=?, po=?, service_type=?, shipper=?, consignee=?, qty=?, gross_weight=?, pol=?, pod=?,
        bl_no=?, si_date=?, collection=?, departed=?, arrived=?, vessel=?,
        clearance_date=?, delivery_to_paiton=?, search_text=?
       WHERE id=?`,
      [
        r.no || '', r.po || '', r.service_type || '', r.shipper || '', r.consignee || '',
        r.qty || '', r.gross_weight || '', r.pol || '', r.pod || '', r.bl_no || '',
        r.si_date || '', r.collection || '', r.departed || '', r.arrived || '',
        r.vessel || '', r.clearance_date || '', r.delivery_to_paiton || '',
        r.search_text || '', numericId,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('PUT /api/ocean error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 });
  }

  const id = req.nextUrl.searchParams.get('id');
  const numericId = Number(id);
  if (!id || !Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: 'Invalid or missing id' }, { status: 400 });
  }

  try {
    await pool.query('DELETE FROM ocean_cargo_tracking WHERE id = ?', [numericId]);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('DELETE /api/ocean error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
