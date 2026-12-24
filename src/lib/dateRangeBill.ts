const amountFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

export function sumExpenseAmounts(amounts: number[]): number {
  return amounts.reduce((sum, amount) => sum + amount, 0)
}

export function formatDateRangeAmount(amount: number): string {
  return amountFormatter.format(amount)
}
