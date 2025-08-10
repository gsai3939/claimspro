import { Routes } from '@angular/router';
import { ClaimsListComponent } from './pages/claims-list/claims-list.component';
import { ClaimDetailComponent } from './pages/claim-detail/claim-detail.component';
import { ClaimEditComponent } from './pages/claim-edit/claim-edit.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'claims' },
  { path: 'claims', component: ClaimsListComponent },
  { path: 'claims/new', component: ClaimEditComponent },
  { path: 'claims/:id', component: ClaimDetailComponent },
  { path: 'claims/:id/edit', component: ClaimEditComponent },
  { path: '**', redirectTo: 'claims' },
];
