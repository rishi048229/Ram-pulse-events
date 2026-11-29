const TRIAL_DAYS = 180;

export function getTrialStatus(createdAt) {
  const start = createdAt ? new Date(createdAt) : null;
  if (!start || Number.isNaN(start.getTime())) {
    return {
      remaining: TRIAL_DAYS,
      progress: 100,
      expired: false,
      year: new Date().getFullYear(),
      daysUsed: 0,
    };
  }

  const daysUsed = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
  const remaining = Math.max(0, TRIAL_DAYS - daysUsed);

  return {
    remaining,
    progress: (remaining / TRIAL_DAYS) * 100,
    expired: remaining === 0,
    year: start.getFullYear(),
    daysUsed,
  };
}
