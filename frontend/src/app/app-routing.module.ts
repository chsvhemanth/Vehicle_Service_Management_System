import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login',  component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  // ── Admin ──────────────────────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [AuthGuard],
    data: { roles: ['ADMIN'] },
    loadChildren: () => import('./pages/admin/admin.module').then(m => m.AdminModule)
  },

  // ── Customer ───────────────────────────────────────────────────────
  {
    path: 'customer',
    canActivate: [AuthGuard],
    data: { roles: ['CUSTOMER'] },
    loadChildren: () => import('./pages/customer/customer.module').then(m => m.CustomerModule)
  },

  // ── Agent ──────────────────────────────────────────────────────────
  {
    path: 'agent',
    canActivate: [AuthGuard],
    data: { roles: ['SERVICE_AGENT'] },
    loadChildren: () => import('./pages/agent/agent.module').then(m => m.AgentModule)
  },

  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
