import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AgentRoutingModule } from './agent-routing.module';
import { AgentLayoutComponent } from './layout/agent-layout.component';
import { AgentDashboardComponent } from './dashboard/agent-dashboard.component';
import { AvailableServicesComponent } from './available-services/available-services.component';
import { AgentMyServicesComponent } from './my-services/my-services.component';
import { ServiceDetailComponent } from './service-detail/service-detail.component';

@NgModule({
  declarations: [
    AgentLayoutComponent,
    AgentDashboardComponent,
    AvailableServicesComponent,
    AgentMyServicesComponent,
    ServiceDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    AgentRoutingModule
  ]
})
export class AgentModule {}
