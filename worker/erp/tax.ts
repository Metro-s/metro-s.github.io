// Income tax for a resident individual in Malaysia. Metro's is an enterprise with two owners, so the business
// itself pays no income tax: each owner pays it on their own share, on top of their other income.
//
// YA 2026: LHDN's table for the earlier years, https://www.hasil.gov.my/en/individu/kadar-cukai/ and the RM400
// rebate, https://www.hasil.gov.my/en/individu/rebat/. Assumed to hold for 2026: not confirmed.
// YA 2027: announced in Budget 2027 (9 October 2026), taken from press reports. Not confirmed as law when this
// was written, so the pages say so. Check these again before anyone files a 2027 return.

export interface TaxRules {
  /** The year whose table this is. */
  year: number;
  confirmed: boolean;
  personalRelief: number; // sen
  /** [the band ends at (sen), percent on the part inside the band] */
  bands: [number, number][];
}

const RM = 100;

const UNTIL_2026: TaxRules = {
  year: 2026,
  confirmed: false,
  personalRelief: 9_000 * RM,
  bands: [
    [5_000 * RM, 0], [20_000 * RM, 1], [35_000 * RM, 3], [50_000 * RM, 6], [70_000 * RM, 11],
    [100_000 * RM, 19], [400_000 * RM, 25], [600_000 * RM, 26], [2_000_000 * RM, 28], [Infinity, 30],
  ],
};

const FROM_2027: TaxRules = {
  year: 2027,
  confirmed: false,
  personalRelief: 12_000 * RM,
  bands: [
    [5_000 * RM, 0], [20_000 * RM, 1], [35_000 * RM, 3], [50_000 * RM, 6], [70_000 * RM, 11],
    [100_000 * RM, 18], [150_000 * RM, 24], [400_000 * RM, 25], [600_000 * RM, 26], [1_000_000 * RM, 28], [Infinity, 30],
  ],
};

export function taxRules(year: number): TaxRules {
  return year >= 2027 ? FROM_2027 : UNTIL_2026;
}

/** Tax on a chargeable income, after the RM400 rebate (chargeable income up to RM35,000) and any zakat. */
export function taxOn(chargeable: number, rules: TaxRules, zakat = 0): number {
  let hundredths = 0;
  let from = 0;
  for (const [to, percent] of rules.bands) {
    if (chargeable > from) hundredths += (Math.min(chargeable, to) - from) * percent;
    from = to;
  }
  const rebate = chargeable <= 35_000 * RM ? 400 * RM : 0;
  return Math.max(0, Math.floor(hundredths / 100) - rebate - zakat);
}

export interface OwnerFigures {
  sharePercent: number;
  /** Other income for the year (salary and so on), before tax. */
  salary: number;
  /** Reliefs claimed besides the personal one. */
  reliefs: number;
  zakat: number;
}

export interface OwnerTax {
  /** Their part of the profit; negative in a loss year. */
  share: number;
  /** All their income tax for the year. */
  total: number;
  /** The part that Metro's adds. This is what to set aside. */
  fromMetros: number;
}

export function ownerTax(profit: number, owner: OwnerFigures, rules: TaxRules): OwnerTax {
  const share = Math.trunc((profit * owner.sharePercent) / 100);
  const relief = rules.personalRelief + owner.reliefs;
  const withMetros = Math.max(0, owner.salary + Math.max(0, share) - relief);
  const withoutMetros = Math.max(0, owner.salary - relief);
  const total = taxOn(withMetros, rules, owner.zakat);
  return { share, total, fromMetros: total - taxOn(withoutMetros, rules, owner.zakat) };
}
