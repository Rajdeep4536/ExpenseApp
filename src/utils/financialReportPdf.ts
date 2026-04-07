import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { Transaction } from '../types/expense';
import type { ExportAnalytics } from './exportAnalytics';
import { formatExpenseDateLabel, parseExpenseDate } from './expenseDisplay';

const MAX_TRANSACTION_ROWS = 500;
const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 50;
const BOTTOM = 48;
const GAP = 3;

const COLOR_INCOME = rgb(0.067, 0.678, 0.196);
const COLOR_EXPENSE = rgb(0.831, 0.035, 0.141);
const COLOR_MUTED = rgb(0.45, 0.45, 0.45);
const COLOR_TEXT = rgb(0.1, 0.1, 0.1);

const formatMoney = (amount: number) => `Rs.${Math.abs(amount).toLocaleString('en-IN')}`;

const formatSigned = (amount: number, type: Transaction['type']) => {
  const s = formatMoney(amount);
  return type === 'income' ? `+${s}` : `-${s}`;
};

const formatBalance = (n: number) => {
  const sign = n < 0 ? '-' : '';
  return `${sign}Rs.${Math.abs(n).toLocaleString('en-IN')}`;
};

const fitCell = (text: string, f: PDFFont, size: number, maxW: number): string => {
  if (f.widthOfTextAtSize(text, size) <= maxW) {
    return text;
  }
  let t = text;
  const ell = '…';
  while (t.length > 0 && f.widthOfTextAtSize(t + ell, size) > maxW) {
    t = t.slice(0, -1);
  }
  return t + ell;
};

const wrapLines = (text: string, font: PDFFont, size: number, maxW: number): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) <= maxW) {
      line = test;
    } else {
      if (line) {
        lines.push(line);
      }
      if (font.widthOfTextAtSize(w, size) <= maxW) {
        line = w;
      } else {
        let remainder = w;
        while (remainder.length > 0) {
          let cut = remainder.length;
          while (cut > 0 && font.widthOfTextAtSize(remainder.slice(0, cut), size) > maxW) {
            cut -= 1;
          }
          if (cut === 0) {
            cut = 1;
          }
          lines.push(remainder.slice(0, cut));
          remainder = remainder.slice(cut);
        }
        line = '';
      }
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines.length > 0 ? lines : [''];
};

/**
 * Builds a real PDF (standard fonts, Rs. for amounts — avoids missing ₹ glyphs in Helvetica).
 */
export const buildFinancialReportPdfBytes = async (
  analytics: ExportAnalytics,
  transactions: Transaction[],
  generatedAt: Date,
): Promise<Uint8Array> => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const contentW = PAGE_W - 2 * MARGIN;

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  let cursorY = PAGE_H - MARGIN;

  const ensureSpace = (h: number) => {
    if (cursorY - h < BOTTOM) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      cursorY = PAGE_H - MARGIN;
    }
  };

  const drawLine = (t: string, size: number, f: PDFFont, color = COLOR_TEXT, after = GAP + size) => {
    ensureSpace(after);
    page.drawText(t, { x: MARGIN, y: cursorY - size, size, font: f, color });
    cursorY -= after;
  };

  const drawPara = (t: string, size: number, f: PDFFont, color = COLOR_TEXT) => {
    for (const ln of wrapLines(t, f, size, contentW)) {
      drawLine(ln, size, f, color);
    }
  };

  const section = (title: string) => {
    cursorY -= 4;
    ensureSpace(14);
    drawLine(title, 12, fontBold, COLOR_TEXT, 16);
  };

  drawLine('HisabWise Financial Report', 18, fontBold, COLOR_TEXT, 22);
  drawPara(
    `Generated ${generatedAt.toLocaleString('en-IN')} · ${transactions.length} transaction(s).`,
    9,
    font,
    COLOR_MUTED,
  );
  cursorY -= 2;

  section('1. Summary');
  drawLine(`Total income:     ${formatMoney(analytics.totalIncome)}`, 10, font, COLOR_INCOME);
  drawLine(`Total expenses:   ${formatMoney(analytics.totalExpense)}`, 10, font, COLOR_EXPENSE);
  drawLine(`Balance:          ${formatBalance(analytics.balance)}`, 10, font, analytics.balance >= 0 ? COLOR_INCOME : COLOR_EXPENSE);

  section('2. Spending analysis');
  if (analytics.topExpenseCategory) {
    drawPara(
      `Top category: ${analytics.topExpenseCategory.name} (${formatMoney(analytics.topExpenseCategory.amount)})`,
      10,
      font,
    );
  }
  if (analytics.expenseBreakdown.length === 0) {
    drawPara('No expenses recorded.', 10, font, COLOR_MUTED);
  } else {
    const c1 = MARGIN;
    const c2 = MARGIN + 200;
    const c3 = MARGIN + 400;
    ensureSpace(12);
    page.drawText('Category', { x: c1, y: cursorY - 10, size: 9, font: fontBold, color: COLOR_MUTED });
    page.drawText('Amount', { x: c2, y: cursorY - 10, size: 9, font: fontBold, color: COLOR_MUTED });
    page.drawText('Share', { x: c3, y: cursorY - 10, size: 9, font: fontBold, color: COLOR_MUTED });
    cursorY -= 14;
    for (const row of analytics.expenseBreakdown) {
      ensureSpace(12);
      const name = fitCell(row.name, font, 9, 180);
      page.drawText(name, { x: c1, y: cursorY - 9, size: 9, font, color: COLOR_TEXT });
      page.drawText(formatMoney(row.amount), { x: c2, y: cursorY - 9, size: 9, font, color: COLOR_TEXT });
      page.drawText(`${row.percentage}%`, { x: c3, y: cursorY - 9, size: 9, font, color: COLOR_TEXT });
      cursorY -= 12;
    }
  }

  section('3. Monthly overview');
  if (analytics.monthlyRows.length === 0) {
    drawPara('No monthly grouping available.', 10, font, COLOR_MUTED);
  } else {
    const m1 = MARGIN;
    const m2 = MARGIN + 120;
    const m3 = MARGIN + 240;
    const m4 = MARGIN + 360;
    ensureSpace(12);
    page.drawText('Month', { x: m1, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
    page.drawText('Income', { x: m2, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
    page.drawText('Expenses', { x: m3, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
    page.drawText('Net', { x: m4, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
    cursorY -= 14;
    for (const row of analytics.monthlyRows) {
      ensureSpace(12);
      const net = row.income - row.expense;
      page.drawText(fitCell(row.label, font, 9, 105), { x: m1, y: cursorY - 9, size: 9, font, color: COLOR_TEXT });
      page.drawText(formatMoney(row.income), { x: m2, y: cursorY - 9, size: 9, font, color: COLOR_INCOME });
      page.drawText(formatMoney(row.expense), { x: m3, y: cursorY - 9, size: 9, font, color: COLOR_EXPENSE });
      page.drawText(formatBalance(net), { x: m4, y: cursorY - 9, size: 9, font, color: net >= 0 ? COLOR_INCOME : COLOR_EXPENSE });
      cursorY -= 12;
    }
  }

  const sorted = [...transactions].sort((a, b) => {
    const ta = parseExpenseDate(a.date).getTime();
    const tb = parseExpenseDate(b.date).getTime();
    const sa = Number.isNaN(ta) ? a.createdAt : ta;
    const sb = Number.isNaN(tb) ? b.createdAt : tb;
    return sb - sa;
  });
  const tableRows = sorted.slice(0, MAX_TRANSACTION_ROWS);
  const truncated = transactions.length > MAX_TRANSACTION_ROWS;

  section('4. Transactions');
  const txD = MARGIN;
  const txC = MARGIN + 78;
  const txT = MARGIN + 230;
  const txA = PAGE_W - MARGIN - 72;
  ensureSpace(12);
  page.drawText('Date', { x: txD, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
  page.drawText('Category', { x: txC, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
  page.drawText('Type', { x: txT, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
  page.drawText('Amount', { x: txA, y: cursorY - 9, size: 9, font: fontBold, color: COLOR_MUTED });
  cursorY -= 14;

  for (const t of tableRows) {
    ensureSpace(11);
    const dateStr = fitCell(formatExpenseDateLabel(t.date), font, 8, 70);
    const catStr = fitCell(t.category, font, 8, 135);
    const typeStr = t.type === 'income' ? 'Income' : 'Expense';
    const amtStr = formatSigned(t.amount, t.type);
    const amtColor = t.type === 'income' ? COLOR_INCOME : COLOR_EXPENSE;
    page.drawText(dateStr, { x: txD, y: cursorY - 8, size: 8, font, color: COLOR_TEXT });
    page.drawText(catStr, { x: txC, y: cursorY - 8, size: 8, font, color: COLOR_TEXT });
    page.drawText(typeStr, { x: txT, y: cursorY - 8, size: 8, font, color: amtColor });
    const amtW = font.widthOfTextAtSize(amtStr, 8);
    page.drawText(amtStr, { x: PAGE_W - MARGIN - amtW, y: cursorY - 8, size: 8, font, color: amtColor });
    cursorY -= 11;
  }

  if (truncated) {
    drawPara(
      `Showing the most recent ${MAX_TRANSACTION_ROWS} of ${transactions.length} transactions. Export CSV for the full list.`,
      8,
      font,
      COLOR_MUTED,
    );
  }

  return doc.save();
};
