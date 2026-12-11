export function formatMonthLabel(monthStr) {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function calcReviewAverage(review) {
  if (!review) return 0;
  return Number(((review.output_quality + review.attendance + review.teamwork) / 3).toFixed(2));
}
