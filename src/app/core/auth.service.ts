import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {Router} from '@angular/router';



interface LoginResponse {
  token: string;
  user: any;
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private isBrowser: boolean;
  private tokenKey = 'auth_token';
  private userSubject = new BehaviorSubject<any>(null);
  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);

    if (this.isBrowser) {
      const token = localStorage.getItem(this.tokenKey);
      if (token) this.userSubject.next({ token });
    }
  }
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/login', { email, password })
      .pipe(tap(res => {
        localStorage.setItem(this.tokenKey, res.token);
        this.userSubject.next(res.user);
        void this.router.navigate(['/orders']);
      }));
  }
}
