import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClaimsListComponent } from './pages/claims-list/claims-list.component';
import { ClaimDetailComponent } from './pages/claim-detail/claim-detail.component';
import { ClaimEditComponent } from './pages/claim-edit/claim-edit.component';

const routes: Routes = [
  { path: '', component: ClaimsListComponent },
  { path: 'claims/new', component: ClaimEditComponent },
  { path: 'claims/:id', component: ClaimDetailComponent },
  { path: 'claims/:id/edit', component: ClaimEditComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { bindToComponentInputs: true })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
