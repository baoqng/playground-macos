// bloom-deps:

export enum DateFormat {
  ISO = 'ISO',
  US = 'US',
  EU = 'EU',
}

export enum TransactionStatus {
  Pending = 'pending',
  Settled = 'settled',
  Failed = 'failed',
}

export interface ReportRow {
  formattedDate: string;
  amount: number;
  status: TransactionStatus;
  isSettled: boolean;
}

export function formatDate(date: Date, format: DateFormat): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  switch (format) {
    case DateFormat.ISO:
      return `${year}-${month}-${day}`;
    case DateFormat.US:
      return `${month}/${day}/${year}`;
    case DateFormat.EU:
      return `${day}.${month}.${year}`;
    default:
      return `${year}-${month}-${day}`;
  }
}

export function buildReportRow(entry: {
  date: Date;
  amount: number;
  status: TransactionStatus;
}): ReportRow {
  const formattedDate = formatDate(entry.date, DateFormat.ISO);
  const isSettled = entry.status === TransactionStatus.Settled;

  return {
    formattedDate,
    amount: entry.amount,
    status: entry.status,
    isSettled,
  };
}

export function generateReport(
  entries: { date: Date; amount: number; status: TransactionStatus }[],
  sortDirection: 'asc' | 'desc'
): ReportRow[] {
  const rows = entries.map((entry) => buildReportRow(entry));

  rows.sort((a, b) => {
    if (sortDirection === 'asc') {
      return a.formattedDate.localeCompare(b.formattedDate);
    } else {
      return b.formattedDate.localeCompare(a.formattedDate);
    }
  });

  return rows;
}