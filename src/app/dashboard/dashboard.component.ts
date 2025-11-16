import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserListComponent } from '../user-list/user-list.component';
import { AddUserComponent } from '../add-user/add-user.component';
import { EditUserComponent } from '../edit-user/edit-user.component';
import { TeamOverviewComponent } from '../team-overview/team-overview.component';
import { AllTicketsComponent } from '../tickets/all-tickets/all-tickets.component';
import { CreateTicketComponent } from '../tickets/create-ticket/create-ticket.component';
import { AddCategoryComponent } from '../add-category-component/add-category-component.component';
import { CategoryListComponent } from '../category-list-component/category-list-component.component';
import Chart from 'chart.js/auto';
import { User } from '../../models/user.model';
import { Role, getUserRole, RoleValues, formatRole } from '../../models/role.model';
import { Permissions, formatPermission } from '../../models/permission.model';
import { Category } from '../../models/category.model';
import { RoleUtils } from '../../models/roleUtils.model';
import { TicketStats, ResolvedTicketData, TeamStats, Activity } from '../../models/dashboard.model';
import { TicketResponse } from '../../models/ticket-response.model';
import { DashboardService } from '../services/dashboard.service';
import { UserService } from '../services/user.service';
import { TicketService } from '../services/ticket.service';
import { CategoryService } from '../services/category.service';
import { MyTicketsComponent } from '../tickets/my-tickets/my-tickets.component';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    UserListComponent,
    AddUserComponent,
    EditUserComponent,
    TeamOverviewComponent,
    AllTicketsComponent,
    CreateTicketComponent,
    AddCategoryComponent,
    CategoryListComponent,
    MyTicketsComponent
  ],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('ticketChart') ticketChart!: ElementRef<HTMLCanvasElement>;
  private chart: Chart | null = null;
  usersMenuOpen = false;
  ticketsMenuOpen = false;
  categoriesMenuOpen = false; 
  viewMode: 'chart' | 'tickets' | 'users' | 'create-ticket' | 'categories' | 'my-tickets' = 'chart';
  showAddUserModal = false;
  showEditUserModal = false;
  newNotifications: TicketResponse[] = [];
  showCreateTicketModal = false;
  showAddCategoryModal = false;
  showProfileModal = false; // New property for profile modal
  editCategory: Category | undefined = undefined;
  unreadNotifications = 0;
  users: User[] = [];
  IS_ADMIN = getUserRole() == Role.ADMIN;
  editUser: User | null = null;
  ticketStats: TicketStats = {
    total: 0,
    solved: 0,
    inProgress: 0,
    escalated: 0,
    growth: 0,
    solvedRate: 0,
    avgResponseTime: 0,
    escalationRate: 0,
  };
  teamStats: TeamStats = {
    clients: 0,
    developers: 0,
    support: 0,
    clientsPercent: 0,
    developersPercent: 0,
    supportPercent: 0,
  };
  userData: { email: string; name: string; role: Role } = {
    email: '',
    name: '',
    role: Role.TECH_SUPPORT,
  };
  recentActivities: Activity[] = [];
  resolvedTicketData: ResolvedTicketData[] = [];
  availablePermissions: Permissions[] = Object.values(Permissions);
  availableCategories: Category[] = [];
  roleDefaultPermissions: Record<Role, Permissions[]> = {
    [Role.ADMIN]: RoleUtils.getDefaultPermissions(Role.ADMIN),
    [Role.TECH_SUPPORT]: RoleUtils.getDefaultPermissions(Role.TECH_SUPPORT),
    [Role.DEVELOPER]: RoleUtils.getDefaultPermissions(Role.DEVELOPER),
    [Role.CLIENT]: RoleUtils.getDefaultPermissions(Role.CLIENT),
  };
  roleValues: Role[] = RoleValues;
  userPermissions: Permissions[] = [];
  Permissions = Permissions;
showNotifications = false;
  formatRole = formatRole;
  IS_TECH_SUPPORT = getUserRole() == Role.TECH_SUPPORT;
  IS_CLIENT=getUserRole()==Role.CLIENT
  formatPermission = formatPermission;
assignedTickets: TicketResponse[] = [];
pollingInterval: any;
lastPollTime: Date = new Date(0); // Initialize to earliest possible time
notificationMessage = '';
  constructor(
    private router: Router,
      private notificationService: NotificationService,
    private dashboardService: DashboardService,
    private userService: UserService,
    public  ticketService: TicketService,
    private categoryService: CategoryService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

ngOnInit(): void {
  this.userPermissions = this.getUserPermissions();
  this.fetchInitialData();
  this.fetchCategories();
  

    this.startPolling();
  
}
// In dashboard.component.ts
startPolling(): void {
  this.stopPolling();
  this.pollingInterval = setInterval(() => {
    this.checkForNewAssignedTickets();
  }, 1000); // 30 seconds
}

stopPolling(): void {
  if (this.pollingInterval) {
    clearInterval(this.pollingInterval);
    this.pollingInterval = null;
  }
}
checkForNewAssignedTickets(): void {
  const lastCheck = this.ticketService.getLastCheckTime();
  
  this.ticketService.getAssignedTickets().subscribe({
    next: (tickets) => {
      // Store all tickets
      this.assignedTickets = tickets;
      
      // Filter for new tickets since last check that are unread
      this.newNotifications = tickets.filter(ticket => {
        const ticketDate = new Date(ticket.createdAt || ticket.updatedAt || new Date());
        const isNew = !lastCheck || ticketDate > lastCheck;
        const isUnread = ticket.id && !this.ticketService.isRead(ticket.id);
        return isNew && isUnread;
      });
      
      // Update the badge count with the number of new unread notifications
      this.unreadNotifications = this.newNotifications.length;
      this.notificationService.updateUnreadCount(this.unreadNotifications);
      
      this.lastPollTime = new Date();
    },
    error: (err) => console.error('Error polling tickets:', err)
  });
}

toggleNotifications(): void {
  this.showNotifications = !this.showNotifications;
  
  if (!this.showNotifications) {
    // When closing notifications, mark this as the new "last checked" time
    this.ticketService.setLastCheckTime();
    this.markAllAsRead();
  }
}

viewTicket(ticketId: number): void {
  this.ticketService.markAsRead(ticketId);
  this.unreadNotifications--;
  this.notificationService.updateUnreadCount(this.unreadNotifications);
  
  // Navigate to ticket or show details
  this.router.navigate(['/tickets', ticketId]);
  this.showNotifications = false;
}
markAllAsRead(): void {
  this.assignedTickets.forEach(ticket => {
    if (ticket.id) {
      this.ticketService.markAsRead(ticket.id);
    }
  });
  this.unreadNotifications = 0;
  this.notificationService.updateUnreadCount(0);
}


  fetchCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.availableCategories = categories || [];
        console.log('Dashboard categories loaded:', this.availableCategories);
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
      },
    });
  }

  ngAfterViewInit(): void {
    if (this.viewMode === 'chart' && isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        if (this.resolvedTicketData.length === 0) {
          this.fetchResolvedTicketData();
        }
        this.renderChart();
      }, 500);
    }
  }

ngOnDestroy(): void {
  if (this.chart) {
    this.chart.destroy();
    this.chart = null;
  }
  this.stopPolling(); // Clean up polling interval
}

  fetchInitialData(): void {
    this.fetchTicketStats();
    this.fetchResolvedTicketData();
    this.dashboardService.fetchTeamStats().subscribe({
      next: (stats) => {
        this.teamStats = stats;
      },
      error: (err) => {
        console.error('Failed to fetch team stats:', err);
      },
    });
    this.userData = this.dashboardService.fetchUserData();
    try {
      this.recentActivities = this.dashboardService.fetchRecentActivities();
    } catch (err: any) {
      console.error('Failed to fetch recent activities:', err);
    }
    if (this.hasPermission(Permissions.VIEW_ALL_USERS)) {
      this.userService.getAllUsers().subscribe({
        next: (users) => {
          this.users = users;
        },
        error: (err) => {
          console.error('Error fetching users:', err);
        },
      });
    }
  }

  fetchResolvedTicketData(): void {
    if (!this.hasPermission(Permissions.VIEW_ALL_TICKETS)) return;
    this.ticketService.getAllTickets().subscribe({
      next: (ticketResponses: TicketResponse[]) => {
        const resolvedByUser = ticketResponses
          .filter((ticket) => ticket.status === 'RESOLVED')
          .reduce((acc, ticket) => {
            const user = ticket.creatorEmail || 'Unknown';
            acc[user] = (acc[user] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);

        this.resolvedTicketData = Object.entries(resolvedByUser).map(([user, resolvedCount]) => ({
          user,
          resolvedCount,
        }));
      },
      error: (err) => {
        console.error('Error fetching resolved ticket data:', err);
      },
    });
  }

  fetchTicketStats(): void {
    if (!this.hasPermission(Permissions.VIEW_ALL_TICKETS)) return;
    this.ticketService.getAllTickets().subscribe({
      next: (ticketResponses: TicketResponse[]) => {
        const total = ticketResponses.length;
        const solved = ticketResponses.filter((t) => t.status === 'RESOLVED').length;
        const inProgress = ticketResponses.filter((t) => t.status === 'IN_PROGRESS').length;
        const escalated = ticketResponses.filter((t) => t.priority === 'CRITICAL').length;

        const solvedRate = total > 0 ? (solved / total) * 100 : 0;
        const escalationRate = total > 0 ? parseFloat((escalated / total * 100).toFixed(2)) : 0;

        this.ticketStats = {
          total,
          solved,
          inProgress,
          escalated,
          growth: 0,
          solvedRate,
          avgResponseTime: 0,
          escalationRate,
        };
      },
      error: (err) => {
        console.error('Error fetching ticket stats:', err);
      },
    });
  }

  renderChart(): void {
    if (!this.ticketChart || !isPlatformBrowser(this.platformId) || this.resolvedTicketData.length === 0) {
      return;
    }
    const canvas = this.ticketChart.nativeElement;
    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = 300;
      canvas.style.height = '300px';
      canvas.style.width = '100%';
    }
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.resolvedTicketData.map((data) => data.user),
        datasets: [
          {
            label: 'Resolved Tickets',
            data: this.resolvedTicketData.map((data) => data.resolvedCount),
            backgroundColor: [
              'rgba(16, 185, 129, 0.6)',
              'rgba(59, 130, 246, 0.6)',
              'rgba(245, 158, 11, 0.6)',
              'rgba(239, 68, 68, 0.6)',
            ],
            borderColor: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Number of Tickets Resolved' },
          },
          x: {
            title: { display: true, text: 'Support Team Members' },
          },
        },
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: 'Tickets Resolved by Support Team',
            font: { size: 16 },
          },
        },
      },
    });
  }

  hasPermission(permission: Permissions): boolean {
    return this.userPermissions.includes(permission);
  }

  toggleUsersMenu(): void {
    this.usersMenuOpen = !this.usersMenuOpen;
    if (this.usersMenuOpen) {
      this.ticketsMenuOpen = false;
      this.categoriesMenuOpen = false;
    }
  }

  toggleTicketsMenu(): void {
    this.ticketsMenuOpen = !this.ticketsMenuOpen;
    if (this.ticketsMenuOpen) {
      this.usersMenuOpen = false;
      this.categoriesMenuOpen = false;
    }
  }

  toggleCategoriesMenu(): void {
    this.categoriesMenuOpen = !this.categoriesMenuOpen;
    if (this.categoriesMenuOpen) {
      this.usersMenuOpen = false;
      this.ticketsMenuOpen = false;
    }
  }

  toggleProfileModal(): void { // New method to toggle profile modal
    this.showProfileModal = !this.showProfileModal;
    console.log('Profile modal toggled:', this.showProfileModal);
  }

  closeProfileModal(): void { // New method to close profile modal
    this.showProfileModal = false;
    console.log('Profile modal closed');
  }

  showAllTickets(): void {
    if (this.hasPermission(Permissions.VIEW_ALL_TICKETS)) {
      this.viewMode = 'tickets';
    }
  }

showMyTickets(): void {
  if (this.IS_ADMIN) {
    return; // Prevent admin from viewing "My Tickets"
  }
  this.viewMode = 'my-tickets';
  
  // Load the tickets for the current user
  this.ticketService.getMyTickets().subscribe({
    next: (tickets) => {
      // Handle the tickets data if needed
    },
    error: (err) => {
      console.error('Error fetching my tickets:', err);
    }
  });
}

  showChart(): void {
    if (this.hasPermission(Permissions.VIEW_ALL_TICKETS)) {
      this.viewMode = 'chart';
      if (isPlatformBrowser(this.platformId)) {
        setTimeout(() => {
          if (this.resolvedTicketData.length === 0) {
            this.fetchResolvedTicketData();
          }
          this.renderChart();
        }, 500);
      }
    } else {
      this.viewMode = 'my-tickets'; // Fallback for users without VIEW_ALL_TICKETS
    }
  }

  showUserList(): void {
    if (this.hasPermission(Permissions.VIEW_ALL_USERS)) {
      this.viewMode = 'users';
      this.userService.getAllUsers().subscribe({
        next: (users) => {
          this.users = users;
        },
        error: (err) => {
          console.error('Error fetching users:', err);
        },
      });
    }
  }

  showCategoryList(): void {
    console.log('showCategoryList called, permissions:', {
      add: this.hasPermission(Permissions.ADD_CATEGORY),
      delete: this.hasPermission(Permissions.DELETE_CATEGORY),
    });
    if (this.hasPermission(Permissions.ADD_CATEGORY) || this.hasPermission(Permissions.DELETE_CATEGORY)) {
      this.viewMode = 'categories';
      console.log('viewMode set to categories');
      this.fetchCategories();
    }
  }

  showCreateTicket(): void {
    if (this.hasPermission(Permissions.CREATE_TICKET)) {
      this.viewMode = 'create-ticket';
      this.showCreateTicketModal = true;
      console.log("create ticket clicked");
      this.ticketsMenuOpen = false;
      this.fetchCategories(); // Ensure categories are loaded for create-ticket
    }
  }

  closeCreateTicketModal(): void {
    this.showCreateTicketModal = false;
  }

  onTicketCreated(ticket: TicketResponse): void {
    console.log('New ticket created:', ticket);
    this.closeCreateTicketModal();
    if (this.viewMode === 'tickets') {
      this.showAllTickets();
    }
  }

  openAddUserModal(): void {
    if (this.hasPermission(Permissions.ADD_USER)) {
      this.showAddUserModal = true;
    }
  }

  closeAddUserModal(): void {
    this.showAddUserModal = false;
  }

  openEditUserModal(user: User): void {
    if (this.hasPermission(Permissions.EDIT_USER)) {
      this.editUser = { ...user };
      this.showEditUserModal = true;
    }
  }

  closeEditUserModal(): void {
    this.showEditUserModal = false;
    this.editUser = null;
  }

  openAddCategoryModal(category?: Category): void {
    if (this.hasPermission(Permissions.ADD_CATEGORY)) {
      this.editCategory = category || undefined;
      this.showAddCategoryModal = true;
    }
  }

  closeAddCategoryModal(): void {
    this.showAddCategoryModal = false;
    this.editCategory = undefined;
  }

  onCategoryAdded(category: Category): void {
    this.availableCategories = [...this.availableCategories, category];
    this.closeAddCategoryModal();
    if (this.viewMode === 'categories') {
      this.fetchCategories();
    }
  }

  onCategoryUpdated(category: Category): void {
    const index = this.availableCategories.findIndex((c) => c.id === category.id);
    if (index !== -1) {
      this.availableCategories[index] = category;
      this.availableCategories = [...this.availableCategories];
    }
    this.closeAddCategoryModal();
    if (this.viewMode === 'categories') {
      this.fetchCategories();
    }
  }

  onUserAdded(user: User): void {
    if (this.hasPermission(Permissions.ADD_USER)) {
      this.userService.createUser(user).subscribe({
        next: (createdUser) => {
          this.users = [...this.users, createdUser];
          this.closeAddUserModal();
          if (this.viewMode === 'users') {
            this.userService.getAllUsers().subscribe({
              next: (users) => {
                this.users = users;
              },
              error: (err) => {
                console.error('Error refreshing users:', err);
              },
            });
          }
        },
        error: (err) => {
          console.error('Error creating user:', err);
        },
      });
    }
  }

  onUserUpdated(user: User): void {
    if (this.hasPermission(Permissions.EDIT_USER)) {
      this.userService.updateUser(user.id!, user!).subscribe({
        next: (updatedUser) => {
          const index = this.users.findIndex((u) => u.id === user.id);
          if (index !== -1) {
            this.users[index] = updatedUser;
            this.users = [...this.users];
            this.closeEditUserModal();
            if (this.viewMode === 'users') {
              this.userService.getAllUsers().subscribe({
                next: (users) => {
                  this.users = users;
                },
                error: (err) => {
                  console.error('Error refreshing users:', err);
                },
              });
            }
          }
        },
        error: (err) => {
          console.error('Error updating user:', err);
        },
      });
    }
  }

  logout(): void {
    console.log('Logging out...');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_permissions');
    this.router.navigate(['(/login']);
  }

  getUserPermissions(): Permissions[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    const token = localStorage.getItem('auth_token');
    if (!token) return [];

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const authorities: string = payload.authorities || '';
      console.log('Decoded JWT payload:', payload);
      console.log('Authorities:', authorities);
      let permissions = authorities
        .split(',')
        .filter((auth) => !auth.startsWith('ROLE_'))
        .map((auth) => auth as Permissions)
        .filter((perm) => Object.values(Permissions).includes(perm));

      const role = authorities
        .split(',')
        .find((auth) => auth.startsWith('ROLE_'))
        ?.replace('ROLE_', '') as Role;
      if (role && this.roleDefaultPermissions[role]) {
        permissions.push(...this.roleDefaultPermissions[role]);
      }
      if (role === Role.CLIENT && !permissions.includes(Permissions.CREATE_TICKET)) {
        permissions.push(Permissions.CREATE_TICKET);
      }
      permissions = [...new Set(permissions)];
      console.log('Final permissions:', permissions);
      localStorage.setItem('user_permissions', JSON.stringify(permissions));
      return permissions;
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return [];
    }
  }
}