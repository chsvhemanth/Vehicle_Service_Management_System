import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard.component';
import { ApprovalsComponent } from './approvals/approvals.component';
import { InventoryComponent } from './inventory/inventory.component';
import { AdminInvoicesComponent } from './invoices/admin-invoices.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'approvals', component: ApprovalsComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'invoices', component: AdminInvoicesComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
