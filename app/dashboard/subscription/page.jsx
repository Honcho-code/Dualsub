'use client';
// This re-exports dashboard content focused on subscriptions
// Redirect to main dashboard which already shows subscriptions
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function SubscriptionPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/dashboard'); }, []);
  return null;
}
