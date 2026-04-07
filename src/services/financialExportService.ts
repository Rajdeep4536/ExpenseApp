import { Platform } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { fetchAllTransactionsForUser } from './expenseService';
import { computeExportAnalytics } from '../utils/exportAnalytics';
import { buildFinancialReportPdfBytes } from '../utils/financialReportPdf';
import { buildHisabWiseTransactionsCsv } from '../utils/profileExport';

export const EXPORT_CSV_FILENAME = 'HisabWise_Transactions.csv';
export const EXPORT_PDF_FILENAME = 'HisabWise_Report';

const getOutputPath = (ext: 'pdf' | 'csv'): string => {
  const stamp = Date.now();
  const baseName = ext === 'pdf' ? EXPORT_PDF_FILENAME : 'HisabWise_Transactions';
  if (Platform.OS === 'android') {
    return `${ReactNativeBlobUtil.fs.dirs.DownloadDir}/${baseName}_${stamp}.${ext}`;
  }
  return `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${baseName}_${stamp}.${ext}`;
};

const registerAndroidDownload = async (path: string, title: string, mime: string): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await ReactNativeBlobUtil.android.addCompleteDownload({
      title,
      description: `${title} exported from HisabWise`,
      mime,
      path,
      showNotification: true,
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] addCompleteDownload failed', e);
    }
  }
};

const notifyAndroidMediaScanner = async (path: string, mime: string): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await ReactNativeBlobUtil.fs.scanFile([{ path, mime }]);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] media scan failed', e);
    }
  }
};

const saveCsvText = async (csv: string): Promise<string> => {
  const path = getOutputPath('csv');
  try {
    await ReactNativeBlobUtil.fs.writeFile(path, csv, 'utf8');
    await notifyAndroidMediaScanner(path, 'text/csv');
    await registerAndroidDownload(path, EXPORT_CSV_FILENAME, 'text/csv');
    return path;
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] write CSV failed', e);
    }
    throw new Error('FILE_WRITE');
  }
};

export const shareTransactionsCsv = async (userId: string): Promise<string> => {
  let transactions;
  try {
    transactions = await fetchAllTransactionsForUser(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] fetch transactions failed', e);
    }
    throw new Error('FETCH_FAILED');
  }

  if (transactions.length === 0) {
    throw new Error('NO_DATA');
  }

  const csv = buildHisabWiseTransactionsCsv(transactions);
  return saveCsvText(csv);
};

export const shareFinancialPdfReport = async (userId: string): Promise<string> => {
  let transactions;
  try {
    transactions = await fetchAllTransactionsForUser(userId);
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] fetch transactions failed', e);
    }
    throw new Error('FETCH_FAILED');
  }

  if (transactions.length === 0) {
    throw new Error('NO_DATA');
  }

  const analytics = computeExportAnalytics(transactions);
  let bytes: Uint8Array;
  try {
    bytes = await buildFinancialReportPdfBytes(analytics, transactions, new Date());
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] PDF build failed', e);
    }
    throw new Error('PDF_FAILED');
  }

  const path = getOutputPath('pdf');

  try {
    await ReactNativeBlobUtil.fs.writeFile(path, Array.from(bytes), 'ascii');
    await notifyAndroidMediaScanner(path, 'application/pdf');
    await registerAndroidDownload(path, `${EXPORT_PDF_FILENAME}.pdf`, 'application/pdf');
  } catch (e) {
    if (__DEV__) {
      console.warn('[HisabWise][export] write PDF failed', e);
    }
    throw new Error('FILE_WRITE');
  }

  return path;
};
