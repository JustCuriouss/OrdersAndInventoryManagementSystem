import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data['roles'] as Array<string>;

  if (authService.hasRole(expectedRoles)) {
    return true;
  }

  if (!authService.getUserRole()) {
    return router.createUrlTree(['/login']);
  }
  
  alert('Access Denied: You do not have permission to view this page.');
  return router.createUrlTree(['/']); 
};