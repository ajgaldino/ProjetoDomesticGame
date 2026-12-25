import {useCallback, useEffect, useState, useRef} from 'react';
import {AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as store from 'expo-iap';
import {entitlement, sku} from './access';

export const preview = process.env.EXPO_PUBLIC_BILLING !== 'play';
const cache = 'domesticquest:plus:play';

export function usePlus() {
  const [active, setActive] = useState(false);
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState<'ready'|'loading'|'pending'|'unavailable'>('ready');
  const lock = useRef(false);
  const again = useRef(false);
  const refresh = useCallback(async function sync() {
    if (preview) return;
    if (lock.current) { again.current = true; return; }
    lock.current = true;
    setStatus('loading');
    try {
      if (!await store.initConnection()) throw new Error();
      const purchases = await store.getAvailablePurchases();
      const result = entitlement(purchases);
      const owned = result === 'owned';
      await AsyncStorage.setItem(cache, owned ? '1' : '0');
      setActive(owned);
      if (owned) {
        for (const purchase of purchases) {
          if (purchase.productId === sku && entitlement([purchase]) === 'owned' &&
              !(purchase as {isAcknowledgedAndroid?:boolean}).isAcknowledgedAndroid)
            await store.finishTransaction({purchase, isConsumable:false});
        }
      } else if (result === 'free') {
        const product = (await store.fetchProducts({skus:[sku], type:'inapp'}))?.find(p => p.id === sku);
        if (!product?.displayPrice) throw new Error();
        setPrice(product.displayPrice);
      }
      setStatus(result === 'pending' ? 'pending' : 'ready');
    } catch { setStatus('unavailable'); }
    finally {
      lock.current = false;
      if (again.current) { again.current = false; void sync(); }
    }
  }, []);
  useEffect(() => {
    if (preview) return;
    const update = store.purchaseUpdatedListener(() => void refresh());
    const error = store.purchaseErrorListener(() => void refresh());
    const resume = AppState.addEventListener('change', s => { if (s === 'active') void refresh(); });
    void AsyncStorage.getItem(cache).then(v => setActive(v === '1')).catch(() => {}).finally(refresh);
    return () => { update.remove(); error.remove(); resume.remove(); void store.endConnection(); };
  }, [refresh]);
  async function buy() {
    if (preview) { setActive(v => !v); return; }
    if (active || !price || status !== 'ready' || lock.current) return;
    lock.current = true;
    setStatus('loading');
    try { await store.requestPurchase({type:'inapp', request:{android:{skus:[sku]}}}); }
    catch { setStatus('unavailable'); }
    finally { lock.current = false; again.current = false; void refresh(); }
  }
  return {active, status, price, buy, refresh};
}
