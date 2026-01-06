import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { TopNavComponent } from '../../../../shared/top-nav/top-nav';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-finance-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet,TopNavComponent, MatIcon],
  templateUrl: './finance-layout.html',
  styleUrl: './finance-layout.css'
})
export class FinanceLayoutComponent {}