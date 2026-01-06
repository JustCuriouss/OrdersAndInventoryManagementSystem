import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InventoryLayoutComponent } from './containers/inventory-layout/inventory-layout';
import { StockByWarehousePage } from './pages/stock-by-warehouse/stock-by-warehouse';
import { InventoryByProductPage } from './pages/stock-by-product/stock-by-product';
import { InventoryTabsComponent } from './containers/inventory-tabs/inventory-tabs';
import { FulfillmentPage } from './pages/fulfillments/fulfillment/fulfillment';
import { AnalyticsPage } from './pages/analytics/analytics';

const routes: Routes = [
  {
    path: '',
    component: InventoryLayoutComponent, // The Sidebar Shell
    children: [
      {
        path: '', // When at /inventory...
        component: InventoryTabsComponent, // ...load the Top Tabs
        children: [
          { path: 'by-warehouse', component: StockByWarehousePage },
          { path: 'by-product', component: InventoryByProductPage },
          { path: '', redirectTo: 'by-warehouse', pathMatch: 'full' }
        ]
      },
      { path: 'fulfillment', component: FulfillmentPage },
      { 
        path: 'analytics', 
        component: AnalyticsPage 
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InventoryRoutingModule { }
