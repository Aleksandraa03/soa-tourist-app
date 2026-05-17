import { Routes } from '@angular/router';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { AdminUsersComponent } from './pages/admin-users/admin-users';
import { ProfileComponent } from './pages/profile/profile';
import { TourCreateComponent } from './pages/tour-create/tour-create';
import { KeyPointCreateComponent } from './pages/key-point-create/key-point-create';
import { BlogListComponent } from './pages/blog-list/blog-list';
import { BlogDetailComponent } from './pages/blog-detail/blog-detail';
import { PositionSimulatorComponent } from './pages/position-simulator/position-simulator';


export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin/users', component: AdminUsersComponent },
  { path: 'profile', component: ProfileComponent },
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  { path: 'tours', component: TourCreateComponent },
  { path: 'blogs', component: BlogListComponent },
  { path: 'blogs/:blogId', component: BlogDetailComponent },
  { path: 'tours/:tourId/key-points/create',component: KeyPointCreateComponent},
  { path: 'position-simulator', component: PositionSimulatorComponent }

];
