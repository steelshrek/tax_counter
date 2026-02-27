import {Component, OnInit, inject, signal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { OrdersService } from '../../core/orders.service';
import {Order} from '../../core/orders.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly router = inject(Router);

  orders = signal<Order[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit() {
    this.loadOrders();
  }
  loadOrders() {
    this.loading.set(true);
    this.error.set(null);
    this.ordersService.getOrders().subscribe({
      next: (data) => {
        this.orders.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
  openImportCsv() {
    this.router.navigate(['/orders', { outlets: { modal: ['import-csv'] } }]);
  }

  openImportManual() {
    this.router.navigate([
      '/orders',
      { outlets: { modal: ['import-manual'] } },
    ]);
  }
  closeModal() {
    this.router.navigate(['/orders', { outlets: { modal: null } }]);
  }
  trackById(_: number, order: Order) {
    return order.id;
  }
}
