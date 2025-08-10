export interface Claim {
  id: string;
  policyNumber: string;
  claimantName: string;
  status: 'OPEN' | 'APPROVED' | 'REJECTED' | 'PENDING';
  amount: number;
  createdAt: string; // ISO date
  description?: string;
}

export interface Page<T> {
  items: T[];
  total: number;
}
