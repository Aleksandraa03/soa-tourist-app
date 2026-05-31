import { Routes } from '@angular/router';
import { RegisterComponent } from './pages/register/register';
import { LoginComponent } from './pages/login/login';
import { AdminUsersComponent } from './pages/admin-users/admin-users';
import { ProfileComponent } from './pages/profile/profile';
import { TourCreateComponent } from './pages/tour-create/tour-create';
import { MyToursComponent } from './pages/my-tours/my-tours';
import { KeyPointCreateComponent } from './pages/key-point-create/key-point-create';
import { BlogListComponent } from './pages/blog-list/blog-list';
import { BlogDetailComponent } from './pages/blog-detail/blog-detail';
import { BlogCreateComponent } from './pages/blog-create/blog-create';
import { PositionSimulatorComponent } from './pages/position-simulator/position-simulator';
import { TourListComponent } from './pages/tour-list/tour-list';
import { TourDetailComponent } from './pages/tour-detail/tour-detail';
import { UsersComponent } from './pages/users/users';
import { CartComponent } from './pages/cart/cart';
import { ActiveTourComponent } from './pages/active-tour/active-tour';


export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin/users', component: AdminUsersComponent },
  { path: 'profile', component: ProfileComponent },
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  { path: 'tours-list', component: TourListComponent },
  { path: 'my-tours', component: MyToursComponent },
  { path: 'tours/:tourId', component: TourDetailComponent },
  { path: 'tours', component: TourCreateComponent },
  { path: 'blogs', component: BlogListComponent },
  { path: 'blogs/create', component: BlogCreateComponent },
  { path: 'blogs/:blogId', component: BlogDetailComponent },
  { path: 'users', component: UsersComponent },
  { path: 'tours/:tourId/key-points/create', component: KeyPointCreateComponent },
  { path: 'cart', component: CartComponent },
  { path: 'position-simulator', component: PositionSimulatorComponent },
  {path: 'active-tour/:executionId',component: ActiveTourComponent},

];
