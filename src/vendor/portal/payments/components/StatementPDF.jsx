import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register font (optional but good for consistency, using default for now)
const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 12, fontFamily: 'Helvetica' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid #eee', paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { fontSize: 10, color: '#666', marginTop: 4 },
  summaryBox: { padding: 15, backgroundColor: '#f9f9f9', marginBottom: 20 },
  summaryTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  table: { display: 'flex', width: 'auto', borderStyle: 'solid', borderWidth: 1, borderRightWidth: 0, borderBottomWidth: 0 },
  tableRow: { margin: 'auto', flexDirection: 'row' },
  tableColHeader: { width: '14.28%', borderStyle: 'solid', borderWidth: 1, borderLeftWidth: 0, borderTopWidth: 0, backgroundColor: '#eee', padding: 5 },
  tableCol: { width: '14.28%', borderStyle: 'solid', borderWidth: 1, borderLeftWidth: 0, borderTopWidth: 0, padding: 5 },
  tableCellHeader: { margin: 'auto', marginTop: 5, fontSize: 10, fontWeight: 'bold' },
  tableCell: { margin: 'auto', marginTop: 5, fontSize: 10 },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 10, color: '#999' }
});

export const StatementPDF = ({ transactions, vendorName, period, includeFeeBreakdown }) => {
  const totalGross = transactions.reduce((sum, t) => sum + t.gross, 0);
  const totalFees = transactions.reduce((sum, t) => sum + t.fee, 0);
  const totalNet = transactions.reduce((sum, t) => sum + t.net, 0);
  const totalPending = transactions.filter(t => t.status === 'Pending').reduce((sum, t) => sum + t.net, 0);
  const totalWithdrawn = transactions.filter(t => t.status === 'Completed').reduce((sum, t) => sum + t.net, 0);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>PAYMENT STATEMENT</Text>
            <Text style={styles.subtitle}>Infiesta Vendor Portal</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 10, fontWeight: 'bold' }}>Vendor: {vendorName}</Text>
            <Text style={{ fontSize: 10 }}>Period: {period}</Text>
            <Text style={{ fontSize: 10 }}>Generated: {new Date().toLocaleDateString()}</Text>
          </View>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryTitle}>SUMMARY</Text>
          <View style={styles.summaryRow}>
            <Text>Total bookings: {transactions.length}</Text>
            <Text>Gross revenue: ₹{totalGross.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text>Platform fees: ₹{totalFees.toLocaleString()}</Text>
            <Text>Net earnings: ₹{totalNet.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text>Pending: ₹{totalPending.toLocaleString()}</Text>
            <Text>Withdrawn: ₹{totalWithdrawn.toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableRow}>
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Date</Text></View>
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Booking ID</Text></View>
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Customer</Text></View>
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Gross</Text></View>
            {includeFeeBreakdown && <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Fee</Text></View>}
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Net</Text></View>
            <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Status</Text></View>
          </View>
          {transactions.map(t => (
            <View style={styles.tableRow} key={t.id}>
              <View style={styles.tableCol}><Text style={styles.tableCell}>{t.date}</Text></View>
              <View style={styles.tableCol}><Text style={styles.tableCell}>{t.id}</Text></View>
              <View style={styles.tableCol}><Text style={styles.tableCell}>{t.customer}</Text></View>
              <View style={styles.tableCol}><Text style={styles.tableCell}>₹{t.gross.toLocaleString()}</Text></View>
              {includeFeeBreakdown && <View style={styles.tableCol}><Text style={styles.tableCell}>₹{t.fee.toLocaleString()}</Text></View>}
              <View style={styles.tableCol}><Text style={styles.tableCell}>₹{t.net.toLocaleString()}</Text></View>
              <View style={styles.tableCol}><Text style={styles.tableCell}>{t.status}</Text></View>
            </View>
          ))}
        </View>
        <Text style={styles.footer} fixed>Generated by Infiesta Vendor Portal | Confidential</Text>
      </Page>
    </Document>
  );
};
