import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthLayout } from './containers/auth-layout/auth-layout';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';

const routes: Routes = [
  {
    path: '',
    component: AuthLayout, // This component holds the branding
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule { }
