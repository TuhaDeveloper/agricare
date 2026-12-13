const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

const BENGALI_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

/**
 * Converts Western digits in a number or string to Bengali numerals.
 */
export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats an integer/decimal BDT price with the ৳ symbol and Bengali digits.
 */
export function formatBdtPrice(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString("en-IN");
  return `৳ ${toBengaliNumber(formatted)}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable Bengali date.
 */
export function formatBengaliDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) {
    return isoDate;
  }
  const year = parts[0];
  const monthIndex = Number(parts[1]) - 1;
  const day = parts[2].padStart(2, "0");
  const monthName = BENGALI_MONTHS[monthIndex];

  if (!monthName) {
    return isoDate;
  }

  return `${toBengaliNumber(day)} ${monthName} ${toBengaliNumber(year)}`;
}


