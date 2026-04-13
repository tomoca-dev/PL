import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePnL } from '../utils/pnlEngine';
import type { MetricSnapshot } from '../types';

const snapshot: MetricSnapshot = {
  period: '2026-01',
  assumptions: 'Unit test fixture',
  revenue: 0,
  cogs: 0,
  opex: 0,
  netProfit: 0,
  grossMargin: 0,
  netMargin: 0,
  revenueDrivers: {
    unitsSold: 100,
    sellingPrice: 25,
    discounts: 100,
  },
  cogsDrivers: {
    rawMaterials: 600,
    packaging: 100,
    directLabor: 300,
    manufacturing: 200,
    wastage: 25,
    importDuties: 50,
    inboundFreight: 25,
    qualityControl: 10,
  },
  opexDrivers: {
    marketing: 75,
    commissions: 40,
    distribution: 30,
    storage: 20,
    utilities: 50,
    rentAllocation: 100,
    staffAllocation: 200,
    adminOverhead: 15,
    depreciation: 20,
    paymentFees: 10,
    taxes: 30,
  },
  financialDrivers: {
    interestCosts: 10,
    fxImpact: 5,
    oneOffCosts: 0,
  },
};

test('calculatePnL returns consistent profitability metrics', () => {
  const pnl = calculatePnL(snapshot);

  assert.equal(pnl.netRevenue, 2400);
  assert.equal(pnl.grossProfit, 1090);
  assert.equal(pnl.ebit, 500);
  assert.equal(pnl.ebitda, 520);
  assert.equal(pnl.netProfit, 485);
  assert.ok(Math.abs(pnl.grossMargin - 45.4166666667) < 1e-9);
  assert.ok(Math.abs(pnl.netMargin - 20.2083333333) < 1e-9);
  assert.equal(pnl.breakEven.units, 56);
  assert.equal(pnl.breakEven.revenue, 1333);
  assert.ok(Math.abs(pnl.breakEven.contributionMargin - 45.4166666667) < 1e-9);
  assert.equal(pnl.rows.length, 7);
});
