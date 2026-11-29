import React, { useState, useEffect } from 'react';
import { IconCheck } from '@tabler/icons-react';

export const IFSCVerifier = ({ ifsc, onVerified }) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setResult(null);
  }, [ifsc]);

  const verifyIFSC = async () => {
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      setResult({ error: 'Invalid IFSC format' });
      return;
    }

    setIsVerifying(true);
    setResult(null);

    try {
      const response = await fetch(`https://ifsc.razorpay.com/${ifsc}`);
      if (!response.ok) {
        setResult({ error: 'IFSC not found' });
        return;
      }
      const data = await response.json();
      const branch = `${data.BRANCH || ''}, ${data.CITY || ''}`.replace(/^,\s*/, '').trim();
      const bank = data.BANK || '';
      setResult({ branch, bank });
      onVerified(bank, branch);
    } catch {
      setResult({ error: 'Could not verify IFSC' });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="mt-2 text-sm">
      {isVerifying ? (
        <span className="text-gray-500 animate-pulse">Verifying...</span>
      ) : result?.branch ? (
        <span className="text-emerald-600 flex items-center gap-1 font-medium">
          {result.bank && `${result.bank} — `}Branch: {result.branch} <IconCheck size={14} />
        </span>
      ) : result?.error ? (
        <span className="text-red-500">{result.error}</span>
      ) : ifsc.length === 11 ? (
        <button
          onClick={verifyIFSC}
          type="button"
          className="text-[#D85A30] font-bold hover:underline"
        >
          Verify IFSC
        </button>
      ) : null}
    </div>
  );
};
