/** Task allocation gate over period-wide provider reconciliation.
 * A paid invoice does not prove which task incurred its charges.
 * This read-only module requires independently authenticated task attribution
 * and exact coverage before labeling individual costs invoice-reconciled.
 */
import type { ProviderReconciliation } from './provider-reconciliation.js';

export interface TaskChargeAllocation {
  partnerId: string;
  customerId: string;
  provider: string;
  currency: string;
  invoiceId: string;
  usageId: string;
  taskId: string;
  amountMinor: number;
  attributionEvidenceRef: string;
}
export interface AllocationVerdict {
  provider: string;
  currency: string;
  allocatedMinor: number;
  invoiceMinor: number | null;
  invoiceReconciled: boolean;
  taskAllocationVerified: boolean;
  scope: 'PERIOD_INVOICE_TO_TASK';
  reason: string | null;
  authorityGranted: false;
}

/** No allocations are independently verified by their mere presence.
 * A trusted verifier must establish invoice↔usage↔task provenance.
 */
export function verifyTaskInvoiceAllocation(
  reconciliation: ProviderReconciliation,
  allocations: readonly TaskChargeAllocation[],
  scope: {partnerId:string; customerId:string},
  verifyAttribution: (row: TaskChargeAllocation) => boolean,
): AllocationVerdict {
  if (!reconciliation || !scope.partnerId || !scope.customerId || !Array.isArray(allocations))
    throw Error('INVALID_ALLOCATION_INPUT');
  if (typeof verifyAttribution !== 'function') throw Error('ATTRIBUTION_VERIFIER_REQUIRED');
  const verdict = (reason: string | null, allocatedMinor: number): AllocationVerdict => ({
    provider:reconciliation.provider,currency:reconciliation.currency,allocatedMinor,
    invoiceMinor:reconciliation.invoiceMinor,
    invoiceReconciled:reconciliation.status==='MATCH',
    taskAllocationVerified:reason===null,
    scope:'PERIOD_INVOICE_TO_TASK',reason,authorityGranted:false,
  });
  if (reconciliation.status !== 'MATCH' || reconciliation.invoiceMinor === null ||
      reconciliation.differenceMinor !== 0 || reconciliation.usageMinor !== reconciliation.invoiceMinor)
    return verdict('INVOICE_NOT_EXACTLY_RECONCILED',0);
  if (!allocations.length) return verdict('NO_TASK_ATTRIBUTION',0);
  const invoiceIds = new Set(reconciliation.invoiceIds);
  const usageIds = new Set(reconciliation.usageIds);
  const seen = new Set<string>();
  let allocatedMinor=0;
  for (const row of allocations) {
    if (row.partnerId!==scope.partnerId || row.customerId!==scope.customerId ||
        row.provider!==reconciliation.provider || row.currency!==reconciliation.currency)
      throw Error('ALLOCATION_SCOPE_MISMATCH');
    if (!invoiceIds.has(row.invoiceId) || !usageIds.has(row.usageId) ||
        !row.taskId || !row.attributionEvidenceRef)
      throw Error('UNTRACED_TASK_ALLOCATION');
    // Each usage line must be allocated once; splits require a separately modeled
    // allocation contract, not silent double counting.
    if (seen.has(row.usageId)) throw Error('DUPLICATE_USAGE_ALLOCATION');
    seen.add(row.usageId);
    if (!Number.isSafeInteger(row.amountMinor) || row.amountMinor<0)
      throw Error('INVALID_ALLOCATION_AMOUNT');
    if (!verifyAttribution(row)) throw Error('UNVERIFIED_TASK_ATTRIBUTION');
    allocatedMinor+=row.amountMinor;
    if (!Number.isSafeInteger(allocatedMinor)) throw Error('ALLOCATION_OVERFLOW');
  }
  if (seen.size!==usageIds.size) return verdict('UNALLOCATED_USAGE_LINES',allocatedMinor);
  if (allocatedMinor!==reconciliation.invoiceMinor) return verdict('ALLOCATION_TOTAL_MISMATCH',allocatedMinor);
  return verdict(null,allocatedMinor);
}
