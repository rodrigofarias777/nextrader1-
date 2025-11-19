
'use client';

import { useRef } from 'react';

interface TradeScreenshotExportProps {
  tradeId: number;
  children: React.ReactNode;
}

export function TradeScreenshotExport({ tradeId, children }: TradeScreenshotExportProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={contentRef} className="bg-white dark:bg-gray-900 rounded-lg">
      {children}
    </div>
  );
}
