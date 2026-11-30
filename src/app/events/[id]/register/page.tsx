import React, { Suspense } from 'react';
import GuestEventRegisterClient from './GuestEventRegisterClient';

export default function GuestEventRegisterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f8f6] flex items-center justify-center p-4 text-xs text-slate-500">
          Loading event registration...
        </div>
      }
    >
      <GuestEventRegisterLoader params={params} />
    </Suspense>
  );
}

async function GuestEventRegisterLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GuestEventRegisterClient eventId={decodeURIComponent(id)} />;
}
