import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerLayoutComponent } from './layout/customer-layout.component';
import { CustomerDashboardComponent } from './dashboard/customer-dashboard.component';
import { VehiclesComponent } from './vehicles/vehicles.component';
import { CustomerServicesComponent } from './services/customer-services.component';
import { CustomerInvoicesComponent } from './invoices/customer-invoices.component';

@NgModule({
  declarations: [
    CustomerLayoutComponent,
    CustomerDashboardComponent,
    VehiclesComponent,
    CustomerServicesComponent,
    CustomerInvoicesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    CustomerRoutingModule
  ]
})
export class CustomerModule {}
