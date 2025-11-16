import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../services/category.service';
import { Category } from '../../models/category.model';
import { Permissions } from '../../models/permission.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./category-list-component.component.html",
  styleUrls: ["./category-list-component.component.scss"],
})
export class CategoryListComponent implements OnInit {
  @Output() editCategoryEvent = new EventEmitter<Category>();
  @Output() addCategory = new EventEmitter<void>();
  categories: Category[] = [];
  errorMessage: string | null = null;
  Permissions = Permissions;

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.fetchCategories();
  }

  fetchCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        console.log('Categories loaded:', this.categories);
        this.errorMessage = null;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load categories';
        console.error('Error fetching categories:', err);
        setTimeout(() => (this.errorMessage = null), 5000);
      },
    });
  }

  openAddCategoryModal(): void {
    this.addCategory.emit();
  }

  editCategory(category: Category): void {
    this.editCategoryEvent.emit(category);
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => {
          this.categories = this.categories.filter((cat) => cat.id !== id);
          this.errorMessage = null;
        },
        error: (err) => {
          this.errorMessage = 'Failed to delete category';
          console.error('Error deleting category:', err);
          setTimeout(() => (this.errorMessage = null), 5000);
        },
      });
    }
  }

  hasPermission(permission: Permissions): boolean {
    // Mock permission check (replace with actual logic from DashboardComponent)
    const userPermissions: Permissions[] = JSON.parse(localStorage.getItem('user_permissions') || '[]');
    return userPermissions.includes(permission);
  }

  trackByCategory(index: number, category: Category): number {
    return category.id;
  }
}