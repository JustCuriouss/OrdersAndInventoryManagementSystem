import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FinanceLayoutComponent } from './containers/finance-layout/finance-layout';
import { InvoiceRegistryComponent } from './pages/invoice-registry/invoice-registry';

const routes:  Routes = [
  {
    path: '',
    component: FinanceLayoutComponent,
    children: [
      { path: 'invoices', component: InvoiceRegistryComponent },
      { path: '', redirectTo: 'invoices', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FinanceRoutingModule { }
