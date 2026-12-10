export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getCategoryBadgeClass(category: string): string {
  switch (category.toLowerCase()) {
    case 'concert':
      return 'bg-stone-100 text-stone-700 border-stone-200';
    case 'conference':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'sports':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'theatre':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-stone-100 text-stone-700 border-stone-200';
  }
}

const CATEGORY_BANNERS: Record<string, string> = {
  concert: '/assets/cat-concert.jpg',
  conference: '/assets/cat-conference.jpg',
  sports: '/assets/cat-sports.jpg',
  theatre: '/assets/cat-theatre.jpg',
};

export function getCategoryBannerSrc(category: string): string {
  return CATEGORY_BANNERS[category.toLowerCase()] ?? '/assets/cat-conference.jpg';
}
