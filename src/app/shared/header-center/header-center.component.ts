import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockClaimsService, Claim } from '../../mocks/claims.mock';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

type Counts = {
  total: number;
  open: number;
  review: number;
  approved: number;
  rejected: number;
  closed: number;
  pendingAmount: number; // OPEN + REVIEW amount
};

@Component({
  selector: 'app-header-center',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header-center.component.html',
  styleUrls: ['./header-center.component.scss']
})
export class HeaderCenterComponent {
  counts$!: Observable<Counts>; // initialize in constructor (fix TS2729)

  constructor(private svc: MockClaimsService) {
    this.counts$ = this.svc.list().pipe(
      map((list: Claim[]) => {
        const c: Counts = { total: 0, open: 0, review: 0, approved: 0, rejected: 0, closed: 0, pendingAmount: 0 };
        for (const x of list) {
          c.total++;
          if (x.status === 'OPEN')    { c.open++;    c.pendingAmount += x.amount; }
          if (x.status === 'REVIEW')  { c.review++;  c.pendingAmount += x.amount; }
          if (x.status === 'APPROVED'){ c.approved++; }
          if (x.status === 'REJECTED'){ c.rejected++; }
          if (x.status === 'CLOSED')  { c.closed++; }
        }
        return c;
      })
    );
  }
}
