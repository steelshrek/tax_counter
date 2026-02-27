import { Routes } from '@angular/router';
import {Auth} from './features/auth/auth';
import {Orders} from './features/orders/orders';
import {CsvImportPopup} from './features/csv-import-popup/csv-import-popup';
import {ManImportPopup} from './features/man-import-popup/man-import-popup';
import {authGuard} from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component:  Auth
  },
  {
    path: 'orders',
    component: Orders,
    //canActivate: [authGuard],
    children: [
      {
        path: 'import-csv',
        outlet: 'modal',
        loadComponent: () => CsvImportPopup
      },
      {
        path: 'import-manual',
        outlet: 'modal',
        loadComponent: () => ManImportPopup
      },
    ],
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
