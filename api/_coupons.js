// Coupon codes, checked on the server only (files starting with "_" are not public API routes).
// Either off = paise taken off the price, or pct = percent off the whole order (add-ons included),
// rounded to the nearest rupee. products = which product ids the code works on.
export const COUPONS = {
  GITS2327: { pct: 35, products: /^interview-guide(-|$)/ },   // Interview Guide: 35% off (friends' groups)
};

// amount (paise) is the order total before the coupon; needed for pct codes.
export function findCoupon(code, productId, amount) {
  const key = String(code || "").trim().toUpperCase();
  const c = COUPONS[key];
  if (!c || !c.products.test(String(productId || ""))) return null;
  const off = c.pct ? Math.round(((amount || 0) * c.pct) / 100 / 100) * 100 : c.off;
  return { code: key, off, pct: c.pct || 0 };
}
