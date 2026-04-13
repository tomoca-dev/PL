
import { MetricSnapshot, PnLBreakdown, PnLRow } from '../types';

/**
 * ProfitLens Deterministic P&L Engine
 * Version: 1.0.0-stable
 * Logic: Sequential deduction from Gross Revenue to Net Profit
 */
export const PNL_ENGINE_VERSION = '1.0.0-stable';

export const calculatePnL = (snapshot: MetricSnapshot): PnLBreakdown => {
  const { revenueDrivers: rev, cogsDrivers: cogs, opexDrivers: opex, financialDrivers: fin } = snapshot;

  const grossRevenue = rev.sellingPrice * rev.unitsSold;
  const netRevenue = grossRevenue - rev.discounts;

  const totalCogs = Object.values(cogs).reduce((a, b) => a + b, 0);
  const totalOpex = Object.values(opex).reduce((a, b) => a + b, 0);
  const totalFinance = Object.values(fin).reduce((a, b) => a + b, 0);

  const grossProfit = netRevenue - totalCogs;
  const ebit = grossProfit - totalOpex; // Operating Profit
  const netProfit = ebit - totalFinance;

  const totalCosts = totalCogs + totalOpex + totalFinance;

  const getMargin = (val: number) => netRevenue !== 0 ? (val / netRevenue) * 100 : 0;
  const getWeight = (val: number) => totalCosts !== 0 ? (val / totalCosts) * 100 : 0;

  // Build Table Rows
  const rows: PnLRow[] = [
    { 
      label: 'Revenue', 
      value: netRevenue, 
      margin: 100, 
      weight: 0, 
      isTotal: true,
      children: [
        { label: 'Gross Sales', value: grossRevenue, margin: getMargin(grossRevenue), weight: 0, indent: 1 },
        { label: 'Discounts & Returns', value: -rev.discounts, margin: getMargin(-rev.discounts), weight: 0, indent: 1 },
      ]
    },
    {
      label: 'Cost of Goods Sold (COGS)',
      value: -totalCogs,
      margin: getMargin(-totalCogs),
      weight: getWeight(totalCogs),
      isTotal: true,
      children: Object.entries(cogs).map(([key, val]) => ({
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        value: -val,
        margin: getMargin(-val),
        weight: getWeight(val),
        indent: 1
      }))
    },
    { label: 'Gross Profit', value: grossProfit, margin: getMargin(grossProfit), weight: 0, isTotal: true },
    {
      label: 'Operating Expenses (OPEX)',
      value: -totalOpex,
      margin: getMargin(-totalOpex),
      weight: getWeight(totalOpex),
      isTotal: true,
      children: Object.entries(opex).map(([key, val]) => ({
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        value: -val,
        margin: getMargin(-val),
        weight: getWeight(val),
        indent: 1
      }))
    },
    { label: 'Operating Profit (EBIT)', value: ebit, margin: getMargin(ebit), weight: 0, isTotal: true },
    {
      label: 'Finance & One-offs',
      value: -totalFinance,
      margin: getMargin(-totalFinance),
      weight: getWeight(totalFinance),
      isTotal: true,
      children: Object.entries(fin).map(([key, val]) => ({
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        value: -val,
        margin: getMargin(-val),
        weight: getWeight(val),
        indent: 1
      }))
    },
    { label: 'Net Profit', value: netProfit, margin: getMargin(netProfit), weight: 0, isTotal: true },
  ];

  // Break-even Analysis
  // Variable cost per unit = Total COGS / Units
  // Contribution Margin per unit = (Net Revenue / Units) - (Total COGS / Units)
  const units = rev.unitsSold || 1;
  const variableCostPerUnit = totalCogs / units;
  const netPricePerUnit = netRevenue / units;
  const contributionMarginPerUnit = netPricePerUnit - variableCostPerUnit;
  
  // Fixed costs = OPEX + Finance
  const fixedCosts = totalOpex + totalFinance;
  const breakEvenUnits = contributionMarginPerUnit > 0 ? fixedCosts / contributionMarginPerUnit : Infinity;

  return {
    engineVersion: PNL_ENGINE_VERSION,
    netRevenue,
    grossProfit,
    ebitda: ebit + (opex.depreciation || 0),
    ebit,
    netProfit,
    // Add computed margins to the breakdown result
    grossMargin: getMargin(grossProfit),
    netMargin: getMargin(netProfit),
    rows,
    breakEven: {
      units: Math.ceil(breakEvenUnits),
      revenue: Math.ceil(breakEvenUnits * netPricePerUnit),
      contributionMargin: getMargin(contributionMarginPerUnit * units)
    }
  };
};
