/** Map API booking row to vendor portal UI shape */
export function mapBookingFromApi(row) {
  if (!row) return null;

  let status = row.booking_status || row.status || 'pending';
  if (status === 'accepted') status = 'confirmed';
  if (status === 'rejected') status = 'cancelled';

  const price = Number(row.total_price) || 0;

  return {
    id: row.id,
    customerName: row.customer_name || 'Customer',
    customerId: row.customer_id,
    eventType: row.event_type || 'Event',
    date: row.event_date ? String(row.event_date).slice(0, 10) : '',
    guestCount: row.guest_count || 0,
    location: row.location || '',
    budget: `₹${price.toLocaleString('en-IN')}`,
    budgetRaw: price,
    status,
    message: row.notes || '',
    slot: row.slot || 'full_day',
    source: row.source || 'platform',
    queuePosition: row.queue_position ? Number(row.queue_position) : null,
    requestsForDate: Number(row.requests_for_date) || 0,
    expiresAt: row.expires_at || null,
    contactUnlocked: row.contact_unlocked !== false,
    customerPhone: row.customer_phone || '',
    createdAt: row.created_at ? String(row.created_at).slice(0, 10) : '',
  };
}

export function mapBookingsFromApi(rows = []) {
  return rows.map(mapBookingFromApi).filter(Boolean);
}

/** Map UI manual booking form to API payload */
export function mapManualBookingToApi(form) {
  return {
    customerName: form.customerName,
    eventType: form.eventType,
    date: form.date,
    location: form.location,
    guestCount: parseInt(form.guestCount, 10) || 0,
    budget: form.budget,
    message: form.message || '',
    status: form.status || 'confirmed',
  };
}
