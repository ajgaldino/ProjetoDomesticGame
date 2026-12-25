export const sku = 'domesticquest_plus';
export function entitlement(rows: {productId:string; purchaseToken?:string; purchaseStateAndroid?:number}[]) {
  const ours = rows.filter(p => p.productId === sku);
  if (ours.some(p => p.purchaseStateAndroid === 1 && p.purchaseToken?.trim())) return 'owned';
  if (ours.some(p => p.purchaseStateAndroid === 2)) return 'pending';
  if (ours.length) throw new Error('Invalid purchase');
  return 'free';
}
