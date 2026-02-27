import { Routes } from '@angular/router';
import {Auth} from './features/auth/auth';
import {Orders} from './features/orders/orders';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => Auth
  },
  {
    path: 'orders',
    loadComponent: () => Orders
  },
  {
    path: '',
    redirectTo: 'orders',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'orders',
  },
];
