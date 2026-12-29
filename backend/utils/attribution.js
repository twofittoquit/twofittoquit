const clean = (v, n = 60) => String(v ?? '').trim().slice(0, n).replace(/[^\w\s.\-:/@+%]/g, '')

export function cleanAttribution(b = {}) {
  return {
    source: clean(b.source).toLowerCase() || 'direct',
    medium: clean(b.medium).toLowerCase() || 'none',
    campaign: clean(b.campaign, 80).toLowerCase(),
    referrer: clean(b.referrer, 100).toLowerCase(),
    landingPath: clean(b.landingPath, 100),
  }
}
