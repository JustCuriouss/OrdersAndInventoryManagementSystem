import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { TopNavComponent } from '../../../../shared/top-nav/top-nav';

@Component({
  selector: 'app-inventory-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    RouterLinkActive, 
    MatTabsModule, 
    MatIconModule,
    TopNavComponent
  ],
  templateUrl: './inventory-layout.html',
  styleUrls: ['./inventory-layout.css']
})
export class InventoryLayoutComponent {
  private router = inject(Router);

  isInventoryActive(): boolean {
    const url = this.router.url;
    const inventoryRegex = /^\/inventory(\/(by-warehouse|by-product))?$/;
    return inventoryRegex.test(url);
  }
}