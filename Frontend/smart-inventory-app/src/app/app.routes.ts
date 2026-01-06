import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role-guard';
import { AuthLayout } from './features/auth/containers/auth-layout/auth-layout';
import { LoginComponent } from './features/auth/pages/login/login';
import { RegisterComponent } from './features/auth/pages/register/register';

export const routes: Routes = [
  {
    path: '',
    component: AuthLayout, // This wraps everything below
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin-module').then(m => m.AdminModule),
    canActivate: [roleGuard], 
    data: { roles: ['Admin'] }
  },
  {
    path: 'inventory',
    loadChildren: () => import('./features/inventory/inventory-module').then(m => m.InventoryModule),
    canActivate: [roleGuard], 
    data: { roles: ['WarehouseManager'] }
  },
  {
    path: 'shop',
    loadChildren: () => import('./features/shop/shop-module').then(m => m.ShopModule),
    canActivate: [roleGuard],
    data: { roles: ['Customer', 'SalesExecutive'] }
  },
  {
    path: 'finance',
    loadChildren: () => import('./features/finance/finance-module').then(m => m.FinanceModule),
    canActivate: [roleGuard],
    data: { roles: ['FinanceOfficer'] }
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];