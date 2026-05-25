import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerLayoutComponent } from './layout/customer-layout.component';
import { CustomerDashboardComponent } from './dashboard/customer-dashboard.component';
import { VehiclesComponent } from './vehicles/vehicles.component';
import { CustomerServicesComponent } from './services/customer-services.component';
import { CustomerInvoicesComponent } from './invoices/customer-invoices.component';

const routes: Routes = [
  {
    path: '',
    component: CustomerLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: CustomerDashboardComponent },
      { path: 'vehicles', component: VehiclesComponent },
      { path: 'services', component: CustomerServicesComponent },
      { path: 'invoices', component: CustomerInvoicesComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustomerRoutingModule { }
