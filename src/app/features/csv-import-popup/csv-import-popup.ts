import {
  Component, inject, signal, HostListener, Output, EventEmitter,} from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { OrdersService } from '../../core/orders.service';
import { Order } from '../../core/orders.model';

type Stage = 'drop' | 'loading' | 'preview' | 'confirming' | 'error';

@Component({
  selector: 'app-import-csv-bs',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe],
  templateUrl:'csv-import-popup.html',
  styleUrl:'csv-import-popup.css',})
export class CsvImportPopup {
  private readonly svc = inject(OrdersService);

  @Output() close    = new EventEmitter<void>();
  @Output() imported = new EventEmitter<Order[]>();

  stage         = signal<Stage>('drop');
  isDragover    = signal(false);
  errorMsg      = signal('');
  previewOrders = signal<Order[]>([]);

  @HostListener('document:keydown.escape') onEsc() { this.closeModal(); }

  onBackdropClick(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('modal')) this.closeModal();
  }

  onDragEnter(e: DragEvent) { e.preventDefault(); this.isDragover.set(true); }
  onDragOver(e: DragEvent)  { e.preventDefault(); }
  onDragLeave(e: DragEvent) {
    const t = e.currentTarget as HTMLElement;
    if (!t.contains(e.relatedTarget as Node)) this.isDragover.set(false);
  }
  onDrop(e: DragEvent) {
    e.preventDefault(); this.isDragover.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.upload(file);
  }
  onFileSelect(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) this.upload(file);
    (e.target as HTMLInputElement).value = '';
  }

  private upload(file: File) {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.errorMsg.set('Only .csv files are supported');
      this.stage.set('error');
      return;
    }
    this.stage.set('loading');
    // POST multipart → API считает налоги → возвращает Order[]
    this.svc.importCsv(file).subscribe({
      next: (res) => {
        this.previewOrders.set(res.orders);
        this.stage.set('preview');
      },
      error: (err) => {
        this.errorMsg.set(err.message || 'Failed to process CSV');
        this.stage.set('error');
      },
    });
  }
  confirm() {
    this.stage.set('confirming');
    this.svc.confirmCsvImport(this.previewOrders()).subscribe({
      next: (res) => {
        this.imported.emit(res.orders);
        this.close.emit();
      },
      error: (err) => {
        this.errorMsg.set(err.message || 'Confirmation failed');
        this.stage.set('error');
      },
    });
  }
  // Динамические ключи breakdowns из первой строки
  breakdownKeys(): string[] {
    const first = this.previewOrders()[0];
    return first ? Object.keys(first.breakdowns) : [];
  }
  // Уникальные jurisdictions по всем заказам
  allJurisdictions(): string[] {
    const set = new Set<string>();
    this.previewOrders().forEach(o => o.jurisdictions.forEach(j => set.add(j)));
    return [...set];
  }
  closeModal() { this.close.emit(); }
  trackById(_: number, order: Order) {
    return order.id;
  }
}
