import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { MockClaimsService, Claim } from '../../mocks/claims.mock';

@Component({
  selector: 'app-claim-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './claim-detail.component.html',
  styleUrls: ['./claim-detail.component.scss']
})
export class ClaimDetailComponent {
  claim$!: Observable<Claim | undefined>;
  constructor(private route: ActivatedRoute, private svc: MockClaimsService) {
    this.claim$ = this.route.paramMap.pipe(
      switchMap(params => this.svc.byId(Number(params.get('id'))))
    );
  }
}
