import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user.model';
import { Role, RoleValues, formatRole } from '../../models/role.model';
import { Permissions, formatPermission } from '../../models/permission.model';
import { Category, formatCategory } from '../../models/category.model';
import { UserService } from '../services/user.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class UserListComponent {
  @Input() users: User[] = [];
  @Output() showChart = new EventEmitter<void>();
  @Output() editUser = new EventEmitter<User>();
  @Output() userDeleted = new EventEmitter<number>();

  searchTerm: string = '';
  searchBy: 'name' | 'email' | 'role' | 'contact' | 'all' = 'all';
  roleValues: Role[] = RoleValues;
 constructor(private userService: UserService) {}
  // Expose  to template
  role = Role;
  formatRole = formatRole;
  formatPermission = formatPermission;
  formatCategory = formatCategory;

  get filteredUsers(): User[] {
    if (!this.searchTerm) {
      return this.users;
    }

    const term = this.searchTerm.toLowerCase();

    return this.users.filter((user) => {
      switch (this.searchBy) {
        case 'name':
          return user.name.toLowerCase().includes(term);
        case 'email':
          return user.email.toLowerCase().includes(term);
        case 'role':
          return formatRole(user.role).toLowerCase().includes(term);
        case 'contact':
          return user.contact?.toLowerCase().includes(term) || false;
        case 'all':
        default:
          return (
            user.name.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term) ||
            formatRole(user.role).toLowerCase().includes(term) ||
            user.contact?.toLowerCase().includes(term) ||
            user.id?.toString().includes(term) ||
            user.permissions.some((p) => formatPermission(p).toLowerCase().includes(term)) ||
            user.categories.some((c) => formatCategory(c).toLowerCase().includes(term)) ||
            user.active?.toString().includes(term) ||
            user.disabled?.toString().includes(term) ||
            user.pending?.toString().includes(term)
          );
      }
    });
  }

  onShowChart(): void {
    this.showChart.emit();
  }

  onEditUser(user: User): void {
    this.editUser.emit(user);
  }

  clearSearch(): void {
    this.searchTerm = '';
  }

  // TrackBy methods for *ngFor optimization
  trackById(index: number, user: User): number | undefined {
    return user.id;
  }

  trackByPermission(index: number, permission: Permissions): Permissions {
    return permission;
  }

  trackByCategory(index: number, category: Category): Category {
    return category;
  }
    onDeleteUser(user: User): void {
    Swal.fire({
      title: 'Are you sure?',
      text: `You are about to delete ${user.name}. This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.userService.deleteUser(user.id).subscribe({
          next: () => {
            this.userDeleted.emit(user.id);
            Swal.fire(
              'Deleted!',
              `${user.name} has been deleted.`,
              'success'
            );
          },
          error: (err) => {
            console.error('Error deleting user:', err);
            Swal.fire(
              'Error!',
              'There was an error deleting the user.',
              'error'
            );
          }
        });
      }
    });
  }
}