import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {Auth} from './features/auth/auth';
import {Orders} from './features/orders/orders';
import {ManImportPopup} from './features/man-import-popup/man-import-popup';
import {CsvImportPopup } from './features/csv-import-popup/csv-import-popup';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Auth,Orders, ManImportPopup, CsvImportPopup],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('tax_counter');
}
