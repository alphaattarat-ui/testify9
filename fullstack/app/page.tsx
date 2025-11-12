// app/page.tsx
"use client";

import dynamic from 'next/dynamic';

const InteractiveAvatar = dynamic(() => import("@/components/InteractiveAvatar").then(mod => mod.default), {
  ssr: false,
  loading: () => (
    <div className="w-screen h-screen flex items-center justify-center text-white">
      <div className="animate-pulse">Loading Avatar...</div>
    </div>
  ),
});

export default function App() {
  return (
    <div className="w-full min-h-screen flex flex-col p-0">
      {/* Mobile-first container: full width on small screens, max width on large */}
      <div className="w-full max-w-7xl flex flex-col items-start justify-start gap-4 md:gap-5 mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
        <div className="w-full">
          <InteractiveAvatar />
        </div>
      </div>
    </div>
  );
}