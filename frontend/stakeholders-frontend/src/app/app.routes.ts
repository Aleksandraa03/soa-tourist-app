import { Routes } from '@angular/router';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { AdminUsersComponent } from './pages/admin-users/admin-users';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin/users', component: AdminUsersComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];
