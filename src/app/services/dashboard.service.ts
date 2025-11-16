import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject, combineLatest } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { Role } from '../../models/role.model';
import { User } from '../../models/user.model';
import { TicketStats, NotificationCount, ResolvedTicketData, TeamStats, Activity } from '../../models/dashboard.model';
import { UserService } from './user.service';
import { CategoryService } from './category.service';
import { StorageService } from './storage.service';
import { Category } from '../../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private categories$ = new BehaviorSubject<Category[]>([]);
  private categoriesFetched = false;

  constructor(
    private userService: UserService,
    private categoryService: CategoryService,
    private storageService: StorageService
  ) {
    this.fetchCategories();
  }

  private fetchCategories(): void {
    if (!this.categoriesFetched) {
      this.categoriesFetched = true;
      this.categoryService.getAllCategories().pipe(
        catchError((err) => {
          console.error('Error fetching categories:', err);
          return of([]);
        })
      ).subscribe((categories) => {
        this.categories$.next(categories);
      });
    }
  }

  fetchTicketStats(): TicketStats {
    return {
      total: 128,
      solved: 84,
      inProgress: 29,
      escalated: 15,
      growth: 12,
      solvedRate: 65,
      avgResponseTime: 2.5,
      escalationRate: 11,
    };
  }

  fetchTeamStats(): Observable<TeamStats> {
    return combineLatest([
      this.userService.getAllUsers(),
      this.categories$
    ]).pipe(
      map(([users, categories]) => {
        const totalUsers = users.length || 1; // Avoid division by zero

        // Define category names for classification
        const customerSupportNames = ['CUSTOMER_SUPPORT', 'SUPPORT'];
        const developmentNames = ['DEVELOPMENT', 'SOFTWARE'];
        const techCategories = ['IT', 'HARDWARE', 'NETWORK', 'SECURITY'];

        // Count users by role or category
        const clients = users.filter(user =>
          user.role === Role.CLIENT ||
          user.categories.some(cat => customerSupportNames.includes(cat.name.toUpperCase()))
        ).length;
        const developers = users.filter(user =>
          user.role === Role.DEVELOPER ||
          user.categories.some(cat => developmentNames.includes(cat.name.toUpperCase()))
        ).length;
        const support = users.filter(user =>
          user.role === Role.TECH_SUPPORT ||
          user.categories.some(cat => techCategories.includes(cat.name.toUpperCase()))
        ).length;

        // Calculate percentages
        const clientsPercent = parseFloat(((clients / totalUsers) * 100).toFixed(2));
        const developersPercent = parseFloat(((developers / totalUsers) * 100).toFixed(2));
        const supportPercent = parseFloat(((support / totalUsers) * 100).toFixed(2));

        return {
          total: totalUsers,
          clients,
          developers,
          support,
          clientsPercent,
          developersPercent,
          supportPercent,
        };
      }),
      catchError((err) => {
        console.error('Error fetching team stats:', err);
        return of({
          total: 0,
          clients: 0,
          developers: 0,
          support: 0,
          clientsPercent: 0,
          developersPercent: 0,
          supportPercent: 0,
        });
      })
    );
  }

  fetchUserData(): { id?: number; email: string; name: string; role: Role } {
    const token = this.storageService.getItem('auth_token');
    if (!token) {
      return { email: 'unknown email', name: 'Unknown User', role: Role.CLIENT };
    }
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Handle authorities as either string or array
      let authorities: string[] = [];
      if (typeof payload.authorities === 'string') {
        // Split comma-separated string into array
        authorities = payload.authorities.split(',').map((auth: string) => auth.trim());
      } else if (Array.isArray(payload.authorities)) {
        authorities = payload.authorities;
      }
      
      // Find role from authorities
      const roleAuthority = authorities.find((auth: string) => auth.startsWith('ROLE_'));
      const role = roleAuthority ? roleAuthority.replace('ROLE_', '') as Role : Role.CLIENT;
      
      return {
        id: payload.id || 0,
        email: payload.sub || this.storageService.getItem('current_email') || 'unknown email',
        name: payload.name || 'Admin User',
        role: role,
      };
    } catch (error) {
      console.error('Error decoding user data:', error);
      return { email: 'unknown email', name: 'Unknown User', role: Role.CLIENT };
    }
  }

  fetchNotifications(): NotificationCount {
    return {
      messages: 5,
      alerts: 3,
    };
  }

  fetchRecentActivities(): Activity[] {
    return [
      {
        user: 'Hadhemi ben brahim',
        userInitial: 'HB',
        action: 'resolved ticket #1234',
        time: '5 minutes ago',
      },
      {
        user: 'Manar',
        userInitial: 'M',
        action: 'commented on ticket #5678',
        time: '25 minutes ago',
      },
      {
        user: 'Ahmed',
        userInitial: 'A',
        action: 'created a new ticket',
        time: '1 hour ago',
      },
      {
        user: 'Mona',
        userInitial: 'M',
        action: 'escalated ticket #9012',
        time: '2 hours ago',
      },
    ];
  }

  fetchResolvedTicketData(): ResolvedTicketData[] {
    return [
      { user: 'Hadhemi ben brahim', resolvedCount: 30 },
      { user: 'Manar', resolvedCount: 25 },
      { user: 'Ahmed', resolvedCount: 15 },
      { user: 'Mona', resolvedCount: 19 },
    ];
  }
}