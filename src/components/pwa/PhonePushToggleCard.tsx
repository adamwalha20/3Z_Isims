'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Smartphone, AlertTriangle } from 'lucide-react';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PhonePushToggleCard() {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || (window as any).standalone === true;

    setIsIos(iosDevice);
    setIsStandalone(standalone);

    if ('Notification' in window) {
      setPermission(Notification.permission);
    } else {
      setPermission('unsupported');
    }
  }, []);

  const handleEnable = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    setIsSubscribing(true);
    setStatusMsg(null);

    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);

      if (perm !== 'granted') {
        setStatusMsg({
          type: 'error',
          text: 'Permission not granted. Enable notifications in your phone Settings -> 3ZERO ISIMS.',
        });
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        setStatusMsg({
          type: 'error',
          text: 'VAPID public key not configured on server yet (redeploy Vercel after adding env vars).',
        });
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }

      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sub.toJSON(),
          deviceType: isIos ? 'ios_pwa' : 'android_or_desktop',
        }),
      });

      if (res.ok) {
        setStatusMsg({
          type: 'success',
          text: 'Device registered! Lock Screen alerts & Home Screen icon badge are now active.',
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        setStatusMsg({
          type: 'error',
          text: errData.error || 'Could not save device subscription.',
        });
      }
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Failed to enable push notifications.',
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0b6b4d] text-white flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">
              Phone &amp; Home Screen Push Alerts
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              Receive Lock Screen banners and red icon badges on your phone for tasks, reviews &amp; meetings.
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {permission === 'unsupported' ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-[11px] font-bold">
              <Smartphone className="w-3.5 h-3.5" />
              {isIos && !isStandalone ? 'Open from Home Screen' : 'Unsupported browser'}
            </span>
          ) : permission === 'granted' ? (
            <button
              type="button"
              disabled={isSubscribing}
              onClick={handleEnable}
              className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-[#0b6b4d] hover:bg-emerald-50 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSubscribing ? 'Syncing...' : 'Active (Re-sync)'}</span>
            </button>
          ) : permission === 'denied' ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-[11px] font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              Blocked in Settings
            </span>
          ) : (
            <button
              type="button"
              disabled={isSubscribing}
              onClick={handleEnable}
              className="px-4 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{isSubscribing ? 'Enabling...' : 'Enable Home Screen Alerts'}</span>
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-2.5 rounded-xl text-[11px] font-semibold ${
            statusMsg.type === 'success'
              ? 'bg-white text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {statusMsg.text}
        </div>
      )}
    </div>
  );
}
