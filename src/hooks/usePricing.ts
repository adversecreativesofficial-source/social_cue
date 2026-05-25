import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { pricingSchema, type Pricing } from '@/lib/schemas';

const DEFAULT: Pricing = { ps4: 150, board: 80, pool: 100 };

export function usePricing(): Pricing {
  const [pricing, setPricing] = useState<Pricing>(DEFAULT);

  useEffect(() => {
    return onSnapshot(doc(db, 'settings/pricing'), (snap) => {
      const parsed = pricingSchema.safeParse(snap.data());
      if (parsed.success) setPricing(parsed.data);
    });
  }, []);

  return pricing;
}
