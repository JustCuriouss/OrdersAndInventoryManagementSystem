import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ShopLayoutComponent } from './containers/shop-layout/shop-layout';
import { ProductCatalogComponent } from './pages/product-catalogue/product-catalogue';
import { CartComponent } from './pages/cart/cart';
import { MyOrdersComponent } from './pages/my-orders/my-orders';
import { ExecutiveCartComponent } from './pages/executive-cart/executive-cart';

const routes: Routes = [
  {
    path: '',
    component: ShopLayoutComponent,
    children: [
      {
        path: 'customer',
        children: [
          { path: 'catalog', component :ProductCatalogComponent},
          { path: 'cart', component : CartComponent },
          { path: 'my-orders', component :MyOrdersComponent }
        ]
      },
      {
        path: 'sales',
        children: [
          { path: 'catalog', component :ProductCatalogComponent },
          { path: 'checkout', component : ExecutiveCartComponent },
          { path: 'all-orders', component :MyOrdersComponent}
        ]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ShopRoutingModule { }
