'use client';

import { Sidebar } from '@/components/sidebar';
import { useParams } from 'next/navigation';

export default function EditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const currentScriptId = params.id ? Number(params.id) : undefined;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar currentScriptId={currentScriptId} />
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
