import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgentLayoutComponent } from './layout/agent-layout.component';
import { AgentDashboardComponent } from './dashboard/agent-dashboard.component';
import { AvailableServicesComponent } from './available-services/available-services.component';
import { AgentMyServicesComponent } from './my-services/my-services.component';
import { ServiceDetailComponent } from './service-detail/service-detail.component';

const routes: Routes = [
  {
    path: '',
    component: AgentLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AgentDashboardComponent },
      { path: 'available', component: AvailableServicesComponent },
      { path: 'my-services', component: AgentMyServicesComponent },
      { path: 'service/:id', component: ServiceDetailComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentRoutingModule { }
