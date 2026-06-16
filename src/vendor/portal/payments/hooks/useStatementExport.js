import { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { StatementPDF } from '../components/StatementPDF';
import React from 'react';

export function useStatementExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const exportStatement = async (options) => {
    setIsExporting(true);
    setExportProgress(10);

    try {
      // Simulate network/generation delay for animation
      await new Promise(res => setTimeout(res, 500));
      setExportProgress(50);

      const blob = await pdf(
        React.createElement(StatementPDF, {
          transactions: options.transactions,
          vendorName: options.vendorName,
          period: options.period,
          includeFeeBreakdown: options.includeFeeBreakdown
        })
      ).toBlob();

      setExportProgress(90);

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Infiesta_Statement_${options.vendorName.replace(/\s+/g, '_')}_${options.period.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setExportProgress(100);
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
      }, 500);

    } catch (error) {
      console.error('Error generating PDF', error);
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return { exportStatement, isExporting, exportProgress };
}
