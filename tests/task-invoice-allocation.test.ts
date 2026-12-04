import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyTaskInvoiceAllocation,type TaskChargeAllocation} from '../src/task-invoice-allocation.js';
import type {ProviderReconciliation} from '../src/provider-reconciliation.js';

const recon:ProviderReconciliation={
 provider:'provider',currency:'USD',usageMinor:300,invoiceMinor:300,differenceMinor:0,
 status:'MATCH',invoiceIds:['invoice-1'],usageIds:['usage-1','usage-2']
};
const base:TaskChargeAllocation={
 partnerId:'partner',customerId:'customer',provider:'provider',currency:'USD',
 invoiceId:'invoice-1',usageId:'usage-1',taskId:'task-1',amountMinor:100,
 attributionEvidenceRef:'proof-usage-1',
};
const pair=[base,{...base,usageId:'usage-2',taskId:'task-2',amountMinor:200,attributionEvidenceRef:'proof-usage-2'}];
const scope={partnerId:'partner',customerId:'customer'};
const trusted=(row:TaskChargeAllocation)=>row.attributionEvidenceRef==='proof-'+row.usageId;
test('period invoice requires exact reconciliation and independently attested allocation',()=>{
 const v=verifyTaskInvoiceAllocation(recon,pair,scope,trusted);
 assert.equal(v.taskAllocationVerified,true);
 assert.equal(v.invoiceReconciled,true);
 assert.equal(v.allocatedMinor,300);
 assert.equal(v.authorityGranted,false);
});
test('matched within tolerance cannot masquerade as exact reconciliation',()=>{
 const v=verifyTaskInvoiceAllocation({...recon,usageMinor:299,differenceMinor:1},pair,scope,trusted);
 assert.equal(v.reason,'INVOICE_NOT_EXACTLY_RECONCILED');
});
test('partial allocation does not become verified total',()=>{
 assert.equal(verifyTaskInvoiceAllocation(recon,[base],scope,trusted).reason,'UNALLOCATED_USAGE_LINES');
 assert.equal(verifyTaskInvoiceAllocation(recon,[base,{...pair[1],amountMinor:199}],scope,trusted).reason,'ALLOCATION_TOTAL_MISMATCH');
});
test('rejects attribution forgery, duplication and tenant crossing',()=>{
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,pair,scope,undefined as unknown as typeof trusted),/ATTRIBUTION_VERIFIER_REQUIRED/);
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[{...base,attributionEvidenceRef:'forged'},pair[1]],scope,trusted),/UNVERIFIED_TASK_ATTRIBUTION/);
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[base,{...base,taskId:'task-2'}],scope,trusted),/DUPLICATE_USAGE_ALLOCATION/);
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[{...base,customerId:'other'},pair[1]],scope,trusted),/ALLOCATION_SCOPE_MISMATCH/);
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[{...base,invoiceId:'fake'},pair[1]],scope,trusted),/UNTRACED_TASK_ALLOCATION/);
});
test('rejects invalid amounts and overflow',()=>{
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[{...base,amountMinor:-1},pair[1]],scope,trusted),/INVALID_ALLOCATION_AMOUNT/);
 assert.throws(()=>verifyTaskInvoiceAllocation(recon,[{...base,amountMinor:Number.MAX_SAFE_INTEGER},pair[1]],scope,trusted),/ALLOCATION_OVERFLOW/);
});
