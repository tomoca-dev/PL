
export type TimePeriod = 'monthly' | 'quarterly' | 'annual';
export type ScenarioType = 'Base' | 'Optimistic' | 'Conservative' | 'Custom' | 'Template';
export type ThemeMode = 'light' | 'dark' | 'midnight' | 'forest';
export type NavigationPage = 
  | 'dashboard' 
  | 'pnl_breakdown' 
  | 'data_importer' 
  | 'shop_importer'
  | 'portfolio' 
  | 'shops'
  | 'ai_chat' 
  | 'audit_notes' 
  | 'chat' 
  | 'connections' 
  | 'integrations'
  | 'scenarios' 
  | 'reports' 
  | 'exports' 
  | 'settings'
  | 'security' 
  | 'developer' 
  | 'organization'
  | 'governance'
  | 'presentation'
  | 'audit_hub'
  | 'help_center';

export type UserRole = 'Owner' | 'Admin' | 'Analyst' | 'Department Head' | 'Viewer';
export type AuditLogCategory = 'Data' | 'Security' | 'Access' | 'System' | 'Financial';
export type Department = 'Marketing' | 'Operations' | 'Logistics' | 'Sales' | 'Product R&D';

export interface SmartRule {
  id: string;
  triggerField: string;
  triggerValue: string;
  action: 'Split' | 'Allocate' | 'Flag';
  config: any; // e.g. { R&D: 0.6, Ops: 0.4 }
}

export interface OCRValue {
  text: string;
  confidence: number; // 0-1
  boundingBox?: [number, number, number, number];
}

export interface BatchLog {
  batchId: string;
  uploader: string;
  approver?: string;
  timestamp: number;
  recordCount: number;
  status: 'pending' | 'posted' | 'rejected';
  confidenceScore: number;
  reasoningFactors?: string[];
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  lastLogin: number;
  mfaEnabled: boolean;
  organizationId: string;
  trustedScore: number; // 0-100
}

export interface ShopData {
  id: string;
  name: string;
  location: string;
  type: 'Flagship' | 'Online' | 'Partner' | 'Wholesale';
  manager: string;
  performance: {
    revenue: number;
    profit: number;
    margin: number;
    footfall?: number;
    conversion?: number;
  };
  productSales: Record<string, number>; // productId -> revenue in this shop
}

export interface ExecutiveSummary {
  headline: string;
  revenueSummary: string;
  expenseInsights: string;
  productPerformance: {
    topPerformer: string;
    underperformer: string;
    analysis: string;
  };
  riskAlerts: string[];
  strategicOutlook: string;
  generatedDate: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'ETB' | 'CAD' | 'AED' | 'SAR' | 'KES' | 'NGN' | 'CNY' | 'INR';

export interface ExchangeRates {
  [key: string]: number;
}

export interface ProfitLensSettings {
  currency: CurrencyCode;
  dateFormat: string;
  defaultTaxRate: number;
  theme: ThemeMode;
  alertThresholds: {
    lowMargin: number;
    highWastage: number;
  };
  features: {
    enableAiAdvisory: boolean;
    enableForecasting: boolean;
    enableAutoExports: boolean;
  };
}

export interface RevenueDrivers {
  sellingPrice: number;
  unitsSold: number;
  discounts: number;
}

export interface COGSDrivers {
  rawMaterials: number;
  packaging: number;
  directLabor: number;
  manufacturing: number;
  wastage: number;
  importDuties: number;
  inboundFreight: number;
  qualityControl: number;
}

export interface OPEXDrivers {
  marketing: number;
  commissions: number;
  distribution: number;
  storage: number;
  utilities: number;
  rentAllocation: number;
  staffAllocation: number;
  adminOverhead: number;
  depreciation: number;
  paymentFees: number;
  taxes: number;
}

export interface FinancialDrivers {
  interestCosts: number;
  fxImpact: number;
  oneOffCosts: number;
}

export interface MetricSnapshot {
  period: string;
  revenueDrivers: RevenueDrivers;
  cogsDrivers: COGSDrivers;
  opexDrivers: OPEXDrivers;
  financialDrivers: FinancialDrivers;
  assumptions?: string;
  
  // Computed values
  revenue: number; 
  cogs: number;
  opex: number;
  netProfit: number;
  grossMargin: number;
  netMargin: number;
  satisfactionScore?: number; // 0-100
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  type: ScenarioType;
  snapshot: MetricSnapshot;
  createdAt: number;
  status: 'draft' | 'in_review' | 'approved' | 'published';
  author: string;
  tags?: string[];
  parentId?: string; // For cloning lineage
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: string;
  url: string;
  uploadedAt: number;
}

export interface StrategicNote {
  id: string;
  productId: string;
  scenarioId?: string; // Optional: Link to a specific simulation
  title: string;
  content: string;
  author: string;
  timestamp: number;
  category: 'Assumption' | 'Risk' | 'Market Context' | 'Internal Policy';
  isLocked: boolean; // Immutable if published
  attachments: Attachment[];
  comments: Comment[];
  tags: string[];
}

export interface PnLRow {
  label: string;
  value: number;
  margin: number;
  weight: number;
  isTotal?: boolean;
  indent?: number;
  children?: PnLRow[];
}

export interface PnLBreakdown {
  engineVersion: string;
  netRevenue: number;
  grossProfit: number;
  ebitda: number;
  ebit: number;
  netProfit: number;
  grossMargin: number;
  netMargin: number;
  rows: PnLRow[];
  breakEven: {
    units: number;
    revenue: number;
    contributionMargin: number;
  };
}

export interface AIAdvisory {
  id: string;
  timestamp: number;
  marginHealth: string;
  pricingAdvice: {
    action: 'Increase' | 'Decrease' | 'Maintain';
    percentage: number;
    rationale: string;
  };
  priceRange: {
    floor: number;
    target: number;
    stretch: number;
  };
  costOptimizations: string[];
  mathRationale: string;
  abTesting: {
    optionA: { label: string; price: number; outcome: string; marginImpact: string };
    optionB: { label: string; price: number; outcome: string; marginImpact: string };
  };
  confidenceScore: number;
  provenance: string;
}

export interface ImportMapping {
  id: string;
  name: string;
  sourceType: 'Shopify' | 'POS' | 'ERP' | 'Custom' | 'Sage50' | 'OCR';
  fields: Record<string, string>; // ProfitLensField -> CSVHeader
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: 'error' | 'warning' | 'duplicate';
}

export interface AuditLog {
  id: string;
  timestamp: number;
  user: string;
  action: string;
  productName: string;
  category: AuditLogCategory;
  batchId?: string;
  changeDetails: {
    field: string;
    before: any;
    after: any;
  }[];
  metadata?: {
    ip: string;
    browser: string;
    sessionId: string;
  };
}

export interface ExportJob {
  id: string;
  name: string;
  format: 'PDF' | 'PPTX' | 'XLSX' | 'SAGE50_CSV';
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  timestamp: number;
  downloadUrl?: string;
  isScheduled?: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly';
}

export interface ProductData {
  id: string;
  sku: string;
  name: string;
  category: 'Foods' | 'Beverage' | 'Home' | 'Services';
  metrics: Record<TimePeriod, MetricSnapshot[]>;
  owner?: string;
  status?: 'active' | 'archived';
  healthScore?: number;
  lastSyncStatus?: 'healthy' | 'warning' | 'error';
}

export interface KPIStats {
  revenue: number;
  totalCost: number;
  grossProfit: number;
  grossMargin: number;
  netProfit: number;
  netMargin: number;
  status: 'Profitable' | 'Break-even' | 'Loss-making';
}

export interface AIInsight {
  headline: string;
  summary: string;
  recommendations: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface Connector {
  id: string;
  name: string;
  type: 'Shopify' | 'CSV' | 'Excel' | 'Stripe' | 'ERP' | 'Custom' | 'Sage50';
  status: 'Connected' | 'Disconnected' | 'Syncing' | 'Error';
  lastSync?: number;
  icon: string;
  description: string;
}

export interface ReconciliationDiff {
  field: string;
  currentValue: number;
  incomingValue: number;
  delta: number;
  unit: 'currency' | 'percent' | 'count';
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  tier: 'Enterprise' | 'Scale' | 'Growth';
  ssoEnabled: boolean;
  domainWhitelist: string[];
}

export interface SecurityStatus {
  rateLimits: {
    aiTokens: number;
    exportCount: number;
    apiRequests: number;
  };
  encryption: 'AES-256' | 'FIPS 140-2';
  compliance: string[];
}

export interface ForecastPoint {
  date: string;
  observed?: number;
  predicted: number;
  lowerBound: number;
  upperBound: number;
}

export interface Anomaly {
  id: string;
  field: string;
  timestamp: number;
  value: number;
  expectedRange: [number, number];
  severity: 'Critical' | 'Warning' | 'Info';
  description: string;
  status: 'Open' | 'Resolved' | 'Ignored';
  type: 'Fraud' | 'Error' | 'Variance' | 'Duplicate'; // Added for specific detection
  aiConfidence: number;
  zScore?: number;
}

export interface MLModelStatus {
  id: string;
  name: string;
  version: string;
  accuracy: number;
  lastRetrained: number;
  status: 'Healthy' | 'Degraded' | 'Training';
  trainingSamples: number;
}

export interface PipelineJob {
  id: string;
  name: string;
  status: 'success' | 'running' | 'failed' | 'pending';
  duration: string;
  timestamp: number;
}

export interface APIDoc {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  summary: string;
  params: string[];
}
