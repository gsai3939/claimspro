import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MockClaimsService, ClaimStatus, ClaimType, Claim } from '../../mocks/claims.mock';

@Component({
  selector: 'app-claim-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './claim-edit.component.html',
  styleUrls: ['./claim-edit.component.scss']
})
export class ClaimEditComponent implements OnInit {
  statuses: ClaimStatus[] = ['OPEN', 'REVIEW', 'APPROVED', 'REJECTED', 'CLOSED'];
  types:    ClaimType[]   = ['AUTO', 'HOME', 'HEALTH', 'LIFE', 'COMMERCIAL'];

  form!: FormGroup;
  saving = false;
  errorMsg = '';

  isEditMode = false;
  claimId: number | null = null;
  loadedClaim: Claim | undefined;

  constructor(
    private fb: FormBuilder,
    private svc: MockClaimsService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      policyNumber: ['', [Validators.required, Validators.minLength(6)]],
      claimantName: ['', [Validators.required]],
      type: ['AUTO' as ClaimType, Validators.required],
      status: ['OPEN' as ClaimStatus, Validators.required],
      amount: [0, [Validators.required, Validators.min(0)]],
      incidentDate: ['', Validators.required], // yyyy-MM-dd
      riskScore: [0, [Validators.min(0), Validators.max(100)]],
      tags: ['']
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!idParam;
    if (!this.isEditMode) return;

    this.claimId = Number(idParam);
    this.svc.byId(this.claimId).pipe(filter(Boolean)).subscribe((claim) => {
      this.loadedClaim = claim as Claim;
      this.form.patchValue({
        policyNumber: this.loadedClaim.policyNumber,
        claimantName: this.loadedClaim.claimantName,
        type:         this.loadedClaim.type,
        status:       this.loadedClaim.status,
        amount:       this.loadedClaim.amount,
        incidentDate: this.toInputDate(this.loadedClaim.incidentDate),
        riskScore:    this.loadedClaim.riskScore,
        tags:         this.loadedClaim.tags.join(', ')
      });
    });
  }

  private toInputDate(iso: string): string {
    const d = new Date(iso);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;

    const v = this.form.value;
    const payload = {
      policyNumber: v.policyNumber as string,
      claimantName: v.claimantName as string,
      type: v.type as ClaimType,
      status: v.status as ClaimStatus,
      amount: Number(v.amount),
      incidentDate: new Date(v.incidentDate as string).toISOString(),
      riskScore: Number(v.riskScore ?? 0),
      tags: (v.tags ?? '').toString().split(',').map((s: string) => s.trim()).filter(Boolean)
    };

    if (this.isEditMode && this.claimId != null) {
      this.svc.update(this.claimId, payload).subscribe({
        next: () => { this.saving = false; this.router.navigate(['/claims', this.claimId]); },
        error: (e) => { console.error(e); this.errorMsg = 'Failed to save changes.'; this.saving = false; }
      });
    } else {
      this.svc.add(payload).subscribe({
        next: (created) => { this.saving = false; this.router.navigate(['/claims', created.id]); },
        error: (e) => { console.error(e); this.errorMsg = 'Failed to create claim.'; this.saving = false; }
      });
    }
  }
}
