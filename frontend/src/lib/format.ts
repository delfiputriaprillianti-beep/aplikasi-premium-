export function formatRupiah(amount: number): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(amount || 0));
}

export function formatDateTimeId(isoString: string | null | undefined): string {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(isoString)) + ' WIB';
  } catch {
    return isoString;
  }
}

export function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-[#DCFCE7] text-[#15803D]';
    case 'processing':
      return 'bg-[#E6F4F1] text-[#0F766E]';
    case 'pending_payment':
    case 'waiting_verification':
      return 'bg-[#FEF3C7] text-[#B45309]';
    case 'cancelled':
    case 'expired':
      return 'bg-[#FEE2E2] text-[#B91C1C]';
    default:
      return 'bg-[#EDEBE4] text-[#4E5A54]';
  }
}

export function getAccountTypeLabel(type: string): string {
  switch (type) {
    case 'private':
      return 'Private';
    case 'sharing':
      return 'Sharing';
    case 'invite':
      return 'Invite Email';
    case 'voucher':
      return 'Voucher';
    default:
      return type;
  }
}
