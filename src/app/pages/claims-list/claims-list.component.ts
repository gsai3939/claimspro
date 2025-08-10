import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MockClaimsService, Claim, ClaimStatus, ClaimType } from '../../mocks/claims.mock';
import { StatsBarComponent } from '../../shared/stats-bar/stats-bar.component';

type SortKey = 'id'|'policyNumber'|'claimantName'|'type'|'status'|'amount'|'incidentDate'|'updatedAt'|'riskScore';
type SortDir = 'asc'|'desc';

@Component({
  selector: 'app-claims-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, StatsBarComponent],
  templateUrl: './claims-list.component.html',
  styleUrls: ['./claims-list.component.scss']
})
export class ClaimsListComponent {
  claims: Claim[] = [];
  view: Claim[] = [];
  page: Claim[] = [];

  pageIndex = 0;
  pageSize = 10;
  total = 0;
  totalPages = 0;
  pages: number[] = [];

  form: FormGroup;
  statuses: (ClaimStatus | 'ALL')[] = ['ALL','OPEN','REVIEW','APPROVED','REJECTED','CLOSED'];
  types: (ClaimType | 'ALL')[]     = ['ALL','AUTO','HOME','HEALTH','LIFE','COMMERCIAL'];
  sortKey: SortKey = 'updatedAt';
  sortDir: SortDir = 'desc';

  constructor(private mock: MockClaimsService, fb: FormBuilder) {
    this.form = fb.group({ q: [''], status: ['ALL'], type: ['ALL'], from: [''], to: [''], size: [10] });

    this.mock.list().subscribe((data: Claim[]) => { this.claims = data; this.applyAll(); });
    this.form.valueChanges.subscribe(() => { this.pageSize = Number(this.form.value.size || 10); this.pageIndex = 0; this.applyAll(); });
  }

  get startRow(): number { return this.total ? this.pageIndex * this.pageSize + 1 : 0; }
  get endRow(): number { const v = (this.pageIndex + 1) * this.pageSize; return v < this.total ? v : this.total; }

  setSort(key: SortKey) {
    if (this.sortKey === key) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDir = key === 'id' ? 'desc' : 'asc'; }
    this.applyAll();
  }
  goToPage(i: number) { if (i < 0 || i >= this.totalPages) return; this.pageIndex = i; this.slicePage(); }
  clearFilters() { this.form.patchValue({ q:'', status:'ALL', type:'ALL', from:'', to:'', size:10 }, { emitEvent: true }); }

  private applyAll() { this.filter(); this.sort(); this.paginate(); }
  private filter() {
    const { q, status, type, from, to } = this.form.value;
    const qstr = (q || '').toString().trim().toLowerCase();
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to) : null;

    this.view = this.claims.filter((c: Claim) => {
      if (qstr) {
        const hay = `${c.policyNumber} ${c.claimantName} ${c.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(qstr)) return false;
      }
      if (status && status !== 'ALL' && c.status !== status) return false;
      if (type && type !== 'ALL' && c.type !== type) return false;
      const inc = new Date(c.incidentDate);
      if (fromDate && inc < fromDate) return false;
      if (toDate && inc > toDate) return false;
      return true;
    });
    this.total = this.view.length;
  }
  private sort() {
    const key = this.sortKey;
    const dir = this.sortDir === 'asc' ? 1 : -1;
    this.view = [...this.view].sort((a: Claim, b: Claim) => {
      const av = (a as any)[key], bv = (b as any)[key];
      if (key === 'incidentDate' || key === 'updatedAt') return (new Date(av).getTime() - new Date(bv).getTime()) * dir;
      if (key === 'id' || key === 'amount' || key === 'riskScore') return ((av as number) - (bv as number)) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }
  private paginate() {
    this.totalPages = Math.max(1, Math.ceil(this.total / this.pageSize));
    if (this.pageIndex >= this.totalPages) this.pageIndex = this.totalPages - 1;
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i);
    this.slicePage();
  }
  private slicePage() {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.page = this.view.slice(start, end);
  }

  trackById = (_: number, item: Claim) => item.id;
  sortIcon(col: SortKey): '▲'|'▼'|'' { return this.sortKey === col ? (this.sortDir === 'asc' ? '▲' : '▼') : ''; }
}
