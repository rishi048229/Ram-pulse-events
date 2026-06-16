import React, { useState } from 'react';
import { IconCheck } from '@tabler/icons-react';

export const IFSCVerifier = ({ ifsc, onVerified }) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null);

  const verifyIFSC = () => {
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      setResult({ error: 'Invalid IFSC format' });
      return;
    }

    setIsVerifying(true);
    setResult(null);

    // Mock API call
    setTimeout(() => {
      setIsVerifying(false);
      setResult({ branch: 'Andheri West, Mumbai' });
      onVerified('HDFC Bank', 'Andheri West, Mumbai');
    }, 1000);
  };

  return (
    <div className="mt-2 text-sm">
      {isVerifying ? (
        <span className="text-gray-500 animate-pulse">Verifying...</span>
      ) : result?.branch ? (
        <span className="text-emerald-600 flex items-center gap-1 font-medium">
          Branch: {result.branch} <IconCheck size={14} />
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
