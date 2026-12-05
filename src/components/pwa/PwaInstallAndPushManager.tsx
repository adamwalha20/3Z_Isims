'use client';

import React, { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import { Smartphone, Bell, Share, PlusSquare, CheckCircle2, Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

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

export default function PwaInstallAndPushManager() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [pushBannerDismissed, setPushBannerDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [pushMessage, setPushMessage] = useState('');

  const syncPushSubscription = async (iosDevice: boolean) => {
    try {
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey || !('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      if (!('pushManager' in reg)) return;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }

      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sub.toJSON(),
          deviceType: iosDevice ? 'ios_pwa' : 'android_or_desktop',
        }),
      });
    } catch {
      // Ignore silent sync errors
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register Service Worker for offline QR pass & push support
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const standaloneMode =
      window.matchMedia('(display-mode: standalone)').matches || (window as any).standalone === true;

    setIsIos(iosDevice);
    setIsStandalone(standaloneMode);

    if ('Notification' in window) {
      setNotifPermission(Notification.permission);
      if (Notification.permission === 'granted') {
        syncPushSubscription(iosDevice);
      } else if (Notification.permission === 'default') {
        const pushDismissed = localStorage.getItem('3z_push_banner_dismissed') === '1';
        if (!pushDismissed && (standaloneMode || !iosDevice)) {
          setPushBannerDismissed(false);
        }
      }
    } else {
      setNotifPermission('unsupported');
    }

    const wasDismissed = localStorage.getItem('3z_pwa_banner_dismissed') === '1';
    if (!wasDismissed && !standaloneMode) {
      setDismissed(false);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!wasDismissed) setDismissed(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('3z_pwa_banner_dismissed', '1');
  };

  const handleDismissPushBanner = () => {
    setPushBannerDismissed(true);
    localStorage.setItem('3z_push_banner_dismissed', '1');
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        setDismissed(true);
      }
    } else if (isIos) {
      setShowIosGuide(true);
    }
  };

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      if (isIos && !isStandalone) {
        setShowIosGuide(true);
      }
      return;
    }

    const permission = await Notification.requestPermission();
    setNotifPermission(permission);
    setPushBannerDismissed(true);

    if (permission === 'granted') {
      await syncPushSubscription(isIos);
      setPushMessage('Phone notifications enabled! Alerts will appear on your Lock & Home Screen.');
      setTimeout(() => setPushMessage(''), 4500);
    }
  };

  const showInstallBanner = !dismissed && !isStandalone && (Boolean(deferredPrompt) || isIos);
  const showPushBanner = !showInstallBanner && !pushBannerDismissed && notifPermission === 'default';

  return (
    <>
      {showPushBanner && (
        <div className="fixed bottom-20 lg:bottom-5 right-3.5 left-3.5 sm:left-auto sm:right-5 sm:max-w-sm z-40 animate-sheet-up">
          <div className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-xl border border-emerald-500/30 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0b6b4d] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-emerald-100" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold leading-tight">Enable Home Screen Alerts</p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Get lock screen alerts &amp; red icon badge for tasks and reviews
              </p>
            </div>
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0 transition-colors"
            >
              Enable
            </button>
            <button
              type="button"
              onClick={handleDismissPushBanner}
              aria-label="Dismiss notification prompt"
              className="p-1 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showInstallBanner && (
        <div className="fixed bottom-20 lg:bottom-5 right-3.5 left-3.5 sm:left-auto sm:right-5 sm:max-w-sm z-40 animate-sheet-up">
          <div className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-xl border border-slate-700/80 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0b6b4d] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-emerald-100" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold leading-tight">
                {isIos ? 'Install 3ZERO on iPhone' : 'Install 3ZERO App'}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {isIos
                  ? 'Unlock Offline QR Pass & iOS Push alerts'
                  : 'Fast access, Offline QR Pass & push alerts'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0 flex items-center gap-1 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isIos ? 'How' : 'Install'}</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install banner"
              className="p-1 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {pushMessage && (
        <div className="fixed top-16 right-4 z-50 bg-emerald-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 animate-dropdown">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{pushMessage}</span>
        </div>
      )}

      {/* iPhone / iPad PWA Install Guide Modal */}
      <Modal
        isOpen={showIosGuide}
        onClose={() => setShowIosGuide(false)}
        maxWidth="md"
        icon={<Smartphone className="w-4 h-4" />}
        title="Add 3ZERO to your iPhone"
        subtitle="Works like a native iOS app with Offline QR Pass & Push Alerts"
        footer={
          <>
            {notifPermission === 'default' && isStandalone && (
              <button
                type="button"
                onClick={handleEnableNotifications}
                className="px-4 py-2 rounded-xl bg-[#0b6b4d] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Enable Push Alerts</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              Got it
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3.5 text-xs text-slate-600">
          <p className="leading-relaxed">
            On iPhone (iOS 16.4+), Safari lets you install 3ZERO directly to your Home Screen—no App Store needed. Once installed, your <strong>QR Pass works 100% offline</strong> and you can enable <strong>iOS Push Notifications</strong>.
          </p>

          <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0">
              <Share className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-900">1. Tap the Share button in Safari</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Look for the square icon with an upward arrow at the bottom toolbar of Safari.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0b6b4d] border border-emerald-200 flex items-center justify-center shrink-0">
              <PlusSquare className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-900">2. Tap &ldquo;Add to Home Screen&rdquo;</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Scroll down the share sheet, tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
            <strong>Tip:</strong> After opening the installed Home Screen app, tap <strong>Enable</strong> on the notification banner to receive Lock Screen alerts and Home Screen icon badges.
          </div>
        </div>
      </Modal>
    </>
  );
}
