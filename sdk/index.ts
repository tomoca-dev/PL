
import { analyzeProfitability, getAIAdvisory, detectIntelligenceAnomalies } from '../services/gemini';
import { calculatePnL } from '../utils/pnlEngine';
import { ProductData, TimePeriod, MetricSnapshot } from '../types';

/**
 * ProfitLens Enterprise SDK v1.0
 * Unified interface for Finance, Intelligence, and System services.
 */
export const sdk = {
  finance: {
    /** Calculates full P&L breakdown for a specific snapshot */
    getPnl: (snapshot: MetricSnapshot) => calculatePnL(snapshot),
    
    /** Gets AI-driven strategic advisory for pricing and costs */
    getAdvisory: (product: ProductData, snapshot: MetricSnapshot) => getAIAdvisory(product, snapshot),
    
    /** Performs high-level sentiment and performance analysis */
    analyze: (product: ProductData, period: TimePeriod) => analyzeProfitability(product, period),
  },
  
  intelligence: {
    /** Scans data streams for statistical anomalies */
    findAnomalies: (product: ProductData) => detectIntelligenceAnomalies(product),
    
    /** Trigger model retraining orchestration (Mock) */
    retrainModels: async (modelId: string) => {
      console.log(`[SDK] Retraining orchestrated for ${modelId}`);
      return new Promise(resolve => setTimeout(resolve, 2000));
    }
  },

  system: {
    /** Returns system health and rate limit data (Mock) */
    getHealth: async () => ({
      api: 'healthy',
      database: 'connected',
      aiEngine: 'active',
      uptime: '99.99%'
    })
  }
};
