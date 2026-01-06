import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../core/services/auth';
import { Router } from '@angular/router';
import { NotificationDto, NotificationService } from '../../core/services/notification';

@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [
    CommonModule, MatToolbarModule, MatButtonModule, 
    MatIconModule, MatBadgeModule, MatMenuModule
  ],
  templateUrl: './top-nav.html',
  styleUrl: './top-nav.css'
})
export class TopNavComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private titleService = inject(Title);
  private notificationService = inject(NotificationService);

  notifications = signal<NotificationDto[]>([]);

  unreadCount = computed(() => 
    this.notifications().filter(n => !n.isRead).length
  );

  ngOnInit() {
    this.loadNotifications();
  }

  loadNotifications() {
    const role = this.authService.getUserRole();
    const obs = role === 'WarehouseManager' 
      ? this.notificationService.getWarehouseAlerts() 
      : this.notificationService.getMyNotifications();

    obs.subscribe(data => this.notifications.set(data));
  }

  handleMarkAsRead(id: number, event: Event) {
  // This is the key: it prevents the click from reaching the MatMenu 
  // which would normally trigger a close action.
  event.stopPropagation();

  this.notificationService.markAsRead(id).subscribe({
    next: () => {
      this.notifications.update(list => 
        list.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
    }
  });
}

  getPageTitle(): string {
    return this.titleService.getTitle() || 'Dashboard';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}