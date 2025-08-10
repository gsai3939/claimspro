import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  open = false;
  links = [
    { label: 'Claims', to: '/claims' },
    { label: 'New Claim', to: '/claims/new' },
    // { label: 'Reports', to: '/reports' }, // add later if you add the route
  ];
  toggle() { this.open = !this.open; }
  close() { this.open = false; }
}
