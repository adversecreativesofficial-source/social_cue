import { format } from 'date-fns';
import { fmtCurrency, fmtDuration } from './billing';
import type { Session } from './schemas';
import { requireStation } from './stations';

interface ReceiptInput {
  session: Session;
  finalBill: number;
  payment: 'cash' | 'card' | 'online';
  endTime: Date;
}

export function buildWhatsAppReceipt({
  session,
  finalBill,
  payment,
  endTime,
}: ReceiptInput): string {
  const station = requireStation(session.stationId);
  const start = format(session.startTime.toDate(), 'd MMM, h:mm a');
  const end = format(endTime, 'h:mm a');
  const lines = [
    `*The Social Cue* — receipt`,
    `Hi ${session.guestName.split(' ')[0] ?? session.guestName},`,
    ``,
    `${station.label}`,
    `${start} → ${end}  (${fmtDuration(session.totalSec)})`,
    `Time: ${fmtCurrency(session.sessionBill)}`,
  ];
  if (session.extras > 0) {
    lines.push(`Extras: ${fmtCurrency(session.extras)}`);
    for (const item of session.extrasItems) {
      lines.push(`  • ${item.name} — ${fmtCurrency(item.amount)}`);
    }
  }
  if (session.minApplied) {
    lines.push(`(Minimum charge applied.)`);
  }
  lines.push(`*Total: ${fmtCurrency(finalBill)}*  (${labelPayment(payment)})`);
  lines.push(``);
  lines.push(`Thanks for visiting!`);
  return lines.join('\n');
}

export function whatsAppUrl(phoneE164: string | undefined, text: string): string {
  const digits = (phoneE164 ?? '').replace(/\D/g, '');
  const number = digits.length > 0 ? digits : '';
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

function labelPayment(p: 'cash' | 'card' | 'online'): string {
  return p === 'cash' ? 'Cash' : p === 'card' ? 'Card' : 'Online';
}
