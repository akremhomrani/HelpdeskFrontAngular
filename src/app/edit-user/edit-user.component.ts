import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user.model';
import { Role, RoleValues, formatRole } from '../../models/role.model';
import { Permissions, formatPermission } from '../../models/permission.model';
import { Category, formatCategory } from '../../models/category.model';
import { UserService } from '../services/user.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule,MatSnackBarModule],
})
export class EditUserComponent implements OnChanges {
  @Input() editUser: User | null = null;
  @Input() availablePermissions: Permissions[] = [];
  @Input() availableCategories: Category[] = [];
  @Input() roleDefaultPermissions: Record<Role, Permissions[]> = {} as Record<Role, Permissions[]>;
  @Output() userUpdated = new EventEmitter<User>();
  @Output() cancelled = new EventEmitter<void>();

  roleValues: Role[] = RoleValues;
  selectedPermissions: Record<Permissions, boolean> = {} as Record<Permissions, boolean>;
  selectedCategories: Record<number, boolean> = {} as Record<number, boolean>;
  isLoading = false;
  errorMessage = '';

  // Expose Role enum to template
  role = Role;

  // Expose format functions to template
  formatRole = formatRole;
  formatPermission = formatPermission;
  formatCategory = formatCategory;

  constructor(private userService: UserService,    private snackBar: MatSnackBar ) {}

  ngOnChanges(): void {
    if (this.editUser) {
      this.initializePermissions();
      this.initializeCategories();
      this.resetForm();
    }
  }

  private resetForm(): void {
    this.isLoading = false;
    this.errorMessage = '';
  }

  initializePermissions(): void {
    this.selectedPermissions = {} as Record<Permissions, boolean>;
    this.availablePermissions.forEach((permission) => {
      this.selectedPermissions[permission] = this.editUser?.permissions.includes(permission) || false;
    });
  }

  initializeCategories(): void {
    this.selectedCategories = {} as Record<number, boolean>;
    this.availableCategories.forEach((category) => {
      this.selectedCategories[category.id] = this.editUser?.categories.some(
        (cat) => cat.id === category.id
      ) || false;
    });
  }

  updatePermissions(): void {
    if (!this.editUser) return;

    const defaultPermissions = this.roleDefaultPermissions[this.editUser.role] || [];
    
    // Reset permissions to defaults
    this.editUser.permissions = [...defaultPermissions];
    
    // Add selected additional permissions
    const additionalPermissions = this.availablePermissions.filter(
      (p) => this.selectedPermissions[p] && !defaultPermissions.includes(p)
    );
    
    this.editUser.permissions = [...defaultPermissions, ...additionalPermissions];
    
    // Reinitialize the checkboxes
    this.initializePermissions();
  }

  togglePermission(permission: Permissions): void {
    if (!this.editUser) return;

    const defaultPermissions = this.roleDefaultPermissions[this.editUser.role] || [];
    
    // Don't allow toggling default permissions
    if (defaultPermissions.includes(permission)) {
      return;
    }

    this.selectedPermissions[permission] = !this.selectedPermissions[permission];
    
    // Update the user's permissions
    const additionalPermissions = this.availablePermissions.filter(
      (p) => this.selectedPermissions[p] && !defaultPermissions.includes(p)
    );
    
    this.editUser.permissions = [...defaultPermissions, ...additionalPermissions];
  }

  toggleCategory(category: Category): void {
    if (!this.editUser) return;

    this.selectedCategories[category.id] = !this.selectedCategories[category.id];
    
    this.editUser.categories = this.availableCategories.filter(
      (c) => this.selectedCategories[c.id]
    );
  }

async updateUser(): Promise<void> {
    if (!this.editUser || !this.editUser.name || !this.editUser.email || this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      // Validate email format
      if (!this.isValidEmail(this.editUser.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Ensure user has at least one status
      if (!this.editUser.active && !this.editUser.disabled && !this.editUser.pending) {
        this.editUser.active = true; // Default to active
      }

      const updatedUser = await this.userService.updateUser(this.editUser.id!, this.editUser).toPromise();
      
    if (updatedUser) {
        this.userUpdated.emit(updatedUser);
        this.snackBar.open(`User ${updatedUser.name} updated successfully!`, 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        this.cancel();
      }
    }  catch (error: any) {
      console.error('Error updating user:', error);
      this.snackBar.open('Failed to update user. Please try again.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    } finally {
      this.isLoading = false;
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private showSuccessMessage(): void {
    // You could implement a toast notification here
    console.log('User updated successfully');
  }

  cancel(): void {
    if (this.isLoading) return;
    this.cancelled.emit();
  }

  // Validation helpers
  get isFormValid(): boolean {
    return !!(this.editUser?.name && this.editUser?.email && this.isValidEmail(this.editUser.email));
  }

  get hasUnsavedChanges(): boolean {
    // You could implement logic to track form changes here
    return false;
  }

  // TrackBy functions for *ngFor optimization
  trackByRole(index: number, role: Role): Role {
    return role;
  }

  trackByPermission(index: number, permission: Permissions): Permissions {
    return permission;
  }

  trackByCategory(index: number, category: Category): number {
    return category.id;
  }

  // Utility methods for template
  getRoleDescription(role: Role): string {
    const descriptions: Record<Role, string> = {
      [Role.ADMIN]: 'Full system access and user management',
      [Role.DEVELOPER]: 'Technical support and development',
      [Role.TECH_SUPPORT]: 'Customer support and ticket handling',
      [Role.CLIENT]: 'Basic access to submit and view tickets'
    };
    return descriptions[role] || '';
  }

  getPermissionDescription(permission: Permissions): string {
    // You could add descriptions for each permission here
    return '';
  }

  // Handle keyboard events for accessibility
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.cancel();
    } else if (event.key === 'Enter' && event.ctrlKey) {
      this.updateUser();
    }
  }
}