import { airCargoData } from './data-air';
import { oceanCargoData } from './data-ocean';
import type { AirCargoTracking, OceanCargoTracking } from './types';

// ================= AIR CARGO FUNCTIONS =================
export async function getAllAirCargo(): Promise<AirCargoTracking[]> {
  try {
    const res = await fetch('/api/air', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data as AirCargoTracking[];
      }
    }
  } catch {
    // Fallback below
  }
  return airCargoData;
}

export async function getAirCargoByHawb(query: string): Promise<AirCargoTracking | null> {
  if (!query) return null;
  const term = query.trim().toUpperCase();

  try {
    const res = await fetch(`/api/air?hawb=${encodeURIComponent(term)}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        return json.data as AirCargoTracking;
      }
      // If DB is connected and returned null, don't return stale local data unless DB is empty
      return null;
    }
  } catch (e) {
    console.warn('API /api/air failed, falling back to local air data:', e);
  }

  // Fallback to local data when DB is not configured (e.g. local dev without DATABASE_URL)
  const found = airCargoData.find(
    (item) =>
      item.hawb.toUpperCase().trim() === term ||
      item.mawb_bl.toUpperCase().trim() === term ||
      item.hawb.toUpperCase().replace(/[^A-Z0-9]/g, '') === term.replace(/[^A-Z0-9]/g, '')
  );
  return found || null;
}

// ================= OCEAN CARGO FUNCTIONS =================
export async function getAllOceanCargo(): Promise<OceanCargoTracking[]> {
  try {
    const res = await fetch('/api/ocean', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data as OceanCargoTracking[];
      }
    }
  } catch {
    // Fallback below
  }
  return oceanCargoData;
}

export async function getOceanCargoByBL(query: string): Promise<OceanCargoTracking | null> {
  if (!query) return null;
  const term = query.trim().toUpperCase();

  try {
    const res = await fetch(`/api/ocean?bl=${encodeURIComponent(term)}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        return json.data as OceanCargoTracking;
      }
      return null;
    }
  } catch (e) {
    console.warn('API /api/ocean failed, falling back to local ocean data:', e);
  }

  // Fallback to local data when DB is not configured
  const found = oceanCargoData.find(
    (item) =>
      item.bl_no.toUpperCase().trim() === term ||
      item.bl_no.toUpperCase().replace(/[^A-Z0-9]/g, '') === term.replace(/[^A-Z0-9]/g, '')
  );
  return found || null;
}
