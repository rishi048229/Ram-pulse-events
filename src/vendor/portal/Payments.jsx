import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { PaymentsPage } from './payments/PaymentsPage';
import { BankAccountPage } from './payments/BankAccountPage';

export default function Payments() {
  return (
    <Routes>
      <Route index element={<PaymentsPage />} />
      <Route path="bank-account" element={<BankAccountPage />} />
    </Routes>
  );
}
