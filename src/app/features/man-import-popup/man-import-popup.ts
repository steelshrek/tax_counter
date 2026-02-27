import { Component } from '@angular/core';
import{FormsModule} from '@angular/forms';

@Component({
  selector: 'app-man-import-popup',
  imports: [FormsModule],
  templateUrl: './man-import-popup.html',
  styleUrl: './man-import-popup.css',
})
export class ManImportPopup {
amount: number=0;
coordinates:number=0;
submit(){}

}
