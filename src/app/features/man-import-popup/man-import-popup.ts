import {
  Component,
  inject,
  signal,
  HostListener,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, filter, switchMap, takeUntil } from 'rxjs';
import { OrdersService } from '../../core/orders.service';
import { Order, OrderOutput } from '../../core/orders.model';
import {Router} from '@angular/router';

type Stage = 'form' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-import-manual-bs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DecimalPipe, DatePipe],
  templateUrl: './man-import-popup.html',
  styleUrl: './man-import-popup.css',
})
export class ManImportPopup {
  private readonly router = inject(Router);
  private readonly svc      = inject(OrdersService);
  private readonly fb       = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  @Output() close   = new EventEmitter<void>();
  @Output() created = new EventEmitter<Order>();

  stage      = signal<Stage>('form');
  taxLoading = signal(false);
  calcOrder  = signal<Order | null>(null);   // результат расчёта от API
  savedOrder = signal<Order | null>(null);   // сохранённый заказ
  errorMsg   = signal('');

  form = this.fb.group({
    longitude: ['', Validators.required],
    latitude:  ['', Validators.required],
    subtotal:  [null as number | null, [Validators.required, Validators.min(0.01)]],
    timestamp: [this.nowLocal(), Validators.required],
  });

  constructor() {
    this.form.valueChanges.pipe(
      debounceTime(600),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      filter(() => this.form.valid),
      switchMap(({ longitude, latitude, subtotal, timestamp }) => {
        this.taxLoading.set(true);
        this.calcOrder.set(null);

        const payload: OrderOutput = {
          longitude: longitude!,
          latitude:  latitude!,
          subtotal:  subtotal!,
          timestamp: timestamp!,
        };
        return this.svc.importManual(payload);
      }),
      takeUntil(this.destroy$),
    ).subscribe({
      next: (res) => {
        this.calcOrder.set(res.order);
        this.taxLoading.set(false);
        if (this.stage() === 'error') this.stage.set('form');
      },
      error: (err) => {
        this.taxLoading.set(false);
        this.errorMsg.set(err.message || 'Failed to calculate taxes');
        this.stage.set('error');
      },
    });
  }

  submit() {
    if (this.form.invalid || !this.calcOrder()) return;
    const { longitude, latitude, subtotal, timestamp } = this.form.value;

    this.stage.set('submitting');

    this.svc.importManual({
      longitude: longitude!,
      latitude:  latitude!,
      subtotal:  subtotal!,
      timestamp: timestamp!,
    }).subscribe({
      next: (res) => {
        this.savedOrder.set(res.order);
        this.stage.set('success');
        this.created.emit(res.order);
      },
      error: (err) => {
        this.errorMsg.set(err.message || 'Failed to save order');
        this.stage.set('error');
      },
    });
  }
  breakdownEntries(): { key: string; value: number }[] {
    const b = this.calcOrder()?.breakdowns;
    return b ? Object.entries(b).map(([key, value]) => ({ key, value })) : [];
  }

  isInvalid(f: string): boolean {
    const c = this.form.get(f);
    return !!(c?.invalid && c?.touched);
  }

  getErr(f: string): string {
    const e = this.form.get(f)?.errors;
    if (!e) return '';
    if (e['required']) return 'Required';
    if (e['min'])      return `Min value: ${e['min'].min}`;
    return 'Invalid value';
  }

  private nowLocal(): string {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  onBackdropClick(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('modal')) this.closeModal();
  }

  @HostListener('document:keydown.escape') onEsc() { this.closeModal(); }
  closeModal() {
    void this.router.navigate(['/orders', { outlets: { modal: null } }]);
  }

}
