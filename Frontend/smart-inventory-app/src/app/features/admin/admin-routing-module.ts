import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from './containers/admin-layout/admin-layout';
import { CategoriesPage } from './pages/category/categories/categories';
import { WarehousesPage } from './pages/warehouse/warehouses/warehouses';
import { ProductsPage } from './pages/products/products';
import { UsersPage } from './pages/users/users';


const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'products', component: ProductsPage },
      { path: 'categories', component: CategoriesPage },
      { path: 'warehouses', component: WarehousesPage },
      { path: 'users', component: UsersPage },
      
      // Future placeholders:
      // { path: 'products', loadComponent: ... }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }