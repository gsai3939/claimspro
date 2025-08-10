import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

/* ===== Types ===== */
export type ClaimStatus = 'OPEN' | 'REVIEW' | 'APPROVED' | 'REJECTED' | 'CLOSED';
export type ClaimType   = 'AUTO' | 'HOME' | 'HEALTH' | 'LIFE' | 'COMMERCIAL';

export interface Claim {
  id: number;
  policyNumber: string;
  claimantName: string;
  amount: number;
  currency: 'USD';
  status: ClaimStatus;
  type: ClaimType;
  incidentDate: string;
  createdAt: string;
  updatedAt: string;
  riskScore: number;
  tags: string[];
}

/* ===== Mock data (100 rows) ===== */
const withinLastYear = () => {
  const now = Date.now();
  const oneYear = 365 * 24 * 60 * 60 * 1000;
  return new Date(now - Math.random() * oneYear);
};

export const MOCK_CLAIMS: Claim[] = Array.from({ length: 100 }, (_, i) => {
  const statuses: ClaimStatus[] = ['OPEN', 'REVIEW', 'APPROVED', 'REJECTED', 'CLOSED'];
  const types: ClaimType[] = ['AUTO', 'HOME', 'HEALTH', 'LIFE', 'COMMERCIAL'];

  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const type = types[Math.floor(Math.random() * types.length)];
  const id = 1000 + i;
  const amount = parseFloat((Math.random() * 20000).toFixed(2));

  const incident = withinLastYear();
  const updated  = new Date(incident.getTime() + Math.random() * (30 * 24 * 60 * 60 * 1000));

  return {
    id,
    policyNumber: `POL-${String(id).padStart(6, '0')}`,
    claimantName: `Claimant ${i + 1}`,
    amount,
    currency: 'USD',
    status,
    type,
    incidentDate: incident.toISOString(),
    createdAt: incident.toISOString(),
    updatedAt: updated.toISOString(),
    riskScore: Math.floor(Math.random() * 100),
    tags: ['auto-gen', status.toLowerCase(), type.toLowerCase()],
  };
});

/* ===== Stateful service ===== */
@Injectable({ providedIn: 'root' })
export class MockClaimsService {
  private readonly _claims$ = new BehaviorSubject<Claim[]>(MOCK_CLAIMS);
  private nextId = Math.max(...MOCK_CLAIMS.map((c: Claim) => c.id)) + 1;

  list(): Observable<Claim[]> {
    return this._claims$.asObservable().pipe(delay(120));
  }

  byId(id: number): Observable<Claim | undefined> {
    return this._claims$.pipe(map(list => list.find(c => c.id === id)));
  }

  byStatus(status: ClaimStatus): Observable<Claim[]> {
    return this._claims$.pipe(map(list => list.filter(c => c.status === status)));
  }

  add(input: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'currency'>): Observable<Claim> {
    const now = new Date().toISOString();
    const newClaim: Claim = {
      ...input,
      id: this.nextId++,
      currency: 'USD',
      createdAt: now,
      updatedAt: now,
    };
    this._claims$.next([newClaim, ...this._claims$.value]);
    return of(newClaim).pipe(delay(150));
  }

  update(id: number, patch: Partial<Claim>): Observable<Claim | undefined> {
    const arr = this._claims$.value.slice();
    const idx = arr.findIndex(c => c.id === id);
    if (idx >= 0) {
      arr[idx] = { ...arr[idx], ...patch, updatedAt: new Date().toISOString() };
      this._claims$.next(arr);
      return of(arr[idx]).pipe(delay(120));
    }
    return of(undefined);
  }

  remove(id: number): Observable<boolean> {
    const before = this._claims$.value;
    const after = before.filter(c => c.id !== id);
    this._claims$.next(after);
    return of(after.length !== before.length).pipe(delay(80));
  }
}
