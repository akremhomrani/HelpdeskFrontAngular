import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CreateTicketComponent } from './tickets/create-ticket/create-ticket.component';
import { AllTicketsComponent } from './tickets/all-tickets/all-tickets.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';


export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'tickets/create', component: CreateTicketComponent },
  { path: 'tickets/all', component: AllTicketsComponent },
   { path: 'reset-password', component: ResetPasswordComponent }, 
  { path: '**', redirectTo: '/login' }
];  
