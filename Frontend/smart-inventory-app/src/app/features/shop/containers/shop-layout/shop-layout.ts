import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { TopNavComponent } from '../../../../shared/top-nav/top-nav';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-shop-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, TopNavComponent, MatIcon],
  templateUrl: './shop-layout.html',
  styleUrl: './shop-layout.css'
})
export class ShopLayoutComponent {
  private authService = inject(AuthService);
  
  userRole = this.authService.getUserRole(); 
}