import {assessAiSpend} from '../dist/index.js';
console.log(assessAiSpend({tenantId:'demo',partnerId:'example',periodStart:'2026-01-01',periodEnd:'2026-12-31',currency:'NOK',invoiceMinor:1000,usageMinor:800,evidence:[]}));
