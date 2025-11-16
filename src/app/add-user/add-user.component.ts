import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'; 
import { User } from '../../models/user.model';
import { Role, RoleValues, formatRole } from '../../models/role.model';
import { Permissions, formatPermission } from '../../models/permission.model';
import { Category, formatCategory } from '../../models/category.model';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
})
export class AddUserComponent implements OnChanges {
  @Input() availablePermissions: Permissions[] = [];
  @Input() availableCategories: Category[] = [];
  @Input() roleDefaultPermissions: Record<Role, Permissions[]> = {} as Record<Role, Permissions[]>;
  @Output() userAdded = new EventEmitter<User>();
  @Output() cancelled = new EventEmitter<void>();

  newUser: User = {
    id: 0,
    name: '',
    email: '',
    contact: '',
    role: Role.CLIENT,
    permissions: [],
    categories: [],
    active: true,
    disabled: false,
    pending: false,
  };

  roleValues: Role[] = RoleValues;
  selectedPermissions: Record<Permissions, boolean> = {} as Record<Permissions, boolean>;
  selectedCategories: Record<number, boolean> = {} as Record<number, boolean>;
  isSubmitting = false;

  role = Role;
  formatRole = formatRole;
  formatPermission = formatPermission;
  formatCategory = formatCategory;

  constructor(private userService: UserService, private snackBar: MatSnackBar) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['availablePermissions'] || changes['availableCategories'] || changes['roleDefaultPermissions']) {
      this.initializePermissions();
      this.initializeCategories();
    }
  }

  initializePermissions(): void {
    this.selectedPermissions = {} as Record<Permissions, boolean>;
    
    // Get default permissions for current role
    const defaultPermissions = this.roleDefaultPermissions[this.newUser.role] || [];
    
    // Initialize all available permissions
    this.availablePermissions.forEach((permission) => {
      // Check if this permission is in the user's current permissions OR if it's a default permission for the role
      this.selectedPermissions[permission] = 
        this.newUser.permissions.includes(permission) || defaultPermissions.includes(permission);
    });

    // Update the user's permissions to include defaults
    this.updateUserPermissions();
  }

  initializeCategories(): void {
    this.selectedCategories = {} as Record<number, boolean>;
    this.availableCategories.forEach((category) => {
      this.selectedCategories[category.id] = this.newUser.categories.some(
        (cat) => cat.id === category.id
      );
    });
  }

  updatePermissions(): void {
    // When role changes, reinitialize permissions with new defaults
    this.initializePermissions();
  }

  private updateUserPermissions(): void {
    // Get default permissions for current role
    const defaultPermissions = this.roleDefaultPermissions[this.newUser.role] || [];
    
    // Get additional selected permissions (excluding defaults)
    const additionalPermissions = this.availablePermissions.filter(
      (p) => this.selectedPermissions[p] && !defaultPermissions.includes(p)
    );

    // Combine default and additional permissions
    this.newUser.permissions = [...defaultPermissions, ...additionalPermissions];
  }

  togglePermission(permission: Permissions): void {
    const defaultPermissions = this.roleDefaultPermissions[this.newUser.role] || [];
    
    // Don't allow toggling default permissions
    if (!defaultPermissions.includes(permission)) {
      this.selectedPermissions[permission] = !this.selectedPermissions[permission];
      this.updateUserPermissions();
    }
  }

  toggleCategory(category: Category): void {
    this.selectedCategories[category.id] = !this.selectedCategories[category.id];
    this.newUser.categories = this.availableCategories.filter(
      (c) => this.selectedCategories[c.id]
    );
  }

async addUser(): Promise<void> {
    if (!this.newUser.name || !this.newUser.email) {
      this.snackBar.open('Please fill in all required fields.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.newUser.email)) {
      this.snackBar.open('Please enter a valid email address.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isSubmitting = true;

    try {
      const createdUser = await this.userService.createUser(this.newUser).toPromise();
      this.userAdded.emit(createdUser);
      
      this.snackBar.open(`User ${createdUser?.name} added successfully!`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
      
      this.resetForm();
      this.cancelled.emit(); // Add this line to close the popup
    } catch (err) {
      console.error('Error creating user:', err);
      this.snackBar.open('Failed to add user. Please try again.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    } finally {
      this.isSubmitting = false;
    }
  }

  cancel(): void {
    this.resetForm();
    this.cancelled.emit();
  }

  resetForm(): void {
    this.newUser = {
      id: 0,
      name: '',
      email: '',
      contact: '',
      role: Role.CLIENT,
      permissions: [],
      categories: [],
      active: true,
      disabled: false,
      pending: false,
    };
    this.isSubmitting = false;
    this.initializePermissions();
    this.initializeCategories();
  }

  // Helper methods for template
  isPermissionDefault(permission: Permissions): boolean {
    const defaultPermissions = this.roleDefaultPermissions[this.newUser.role] || [];
    return defaultPermissions.includes(permission);
  }

  shouldShowCategories(): boolean {
    return this.newUser.role === Role.DEVELOPER || this.newUser.role === Role.TECH_SUPPORT;
  }

  getPermissionCount(): number {
    return Object.values(this.selectedPermissions).filter(Boolean).length;
  }

  getCategoryCount(): number {
    return Object.values(this.selectedCategories).filter(Boolean).length;
  }

  // Track by functions for performance
  trackByRole(index: number, role: Role): Role {
    return role;
  }

  trackByPermission(index: number, permission: Permissions): Permissions {
    return permission;
  }

  trackByCategory(index: number, category: Category): number {
    return category.id;
  }
}