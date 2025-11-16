import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../services/category.service';
import { Category } from '../../models/category.model';
@Component({
  selector: 'app-add-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-lg">
      <h2 class="text-lg font-semibold text-gray-800 mb-4">
        {{ editMode ? 'Edit Category' : 'Add Category' }}
      </h2>
      <form [formGroup]="categoryForm" (ngSubmit)="onSubmit()">
        <div class="mb-4">
          <label for="name" class="block text-sm font-medium text-gray-700">Name</label>
          <input
            id="name"
            type="text"
            formControlName="name"
            class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Enter category name"
            [class.border-red-500]="hasError('name')"
            required
          />
          <p *ngIf="hasError('name')" class="mt-1 text-sm text-red-600">
            {{ getError('name') }}
          </p>
        </div>

        <div class="mb-4">
          <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            id="description"
            formControlName="description"
            class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Enter description (optional)"
          ></textarea>
        </div>

        <div class="flex justify-end space-x-3">
          <button
            type="button"
            (click)="cancel()"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="categoryForm.invalid || isSubmitting"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {{ editMode ? 'Update' : 'Create' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AddCategoryComponent implements OnInit {
  @Input() category?: Category;
  @Output() categoryAdded = new EventEmitter<Category>();
  @Output() categoryUpdated = new EventEmitter<Category>();
  @Output() cancelled = new EventEmitter<void>();

  categoryForm: FormGroup;
  isSubmitting = false;
  editMode = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  ngOnInit(): void {
    if (this.category) {
      this.editMode = true;
      this.categoryForm.patchValue({
        name: this.category.name,
        description: this.category.description || '',
      });
    }
  }

  onSubmit(): void {
    if (this.categoryForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    const formValue = this.categoryForm.value;

    const request = {
      name: formValue.name.trim(),
      description: formValue.description?.trim() || undefined,
    };

    if (this.editMode && this.category?.id) {
      this.categoryService.updateCategory(this.category.id, request).subscribe({
        next: (updatedCategory) => {
          this.categoryUpdated.emit(updatedCategory);
          this.isSubmitting = false;
          this.categoryForm.reset();
        },
        error: (err) => {
          console.error('Error updating category:', err);
          this.isSubmitting = false;
        },
      });
    } else {
      this.categoryService.createCategory(request).subscribe({
        next: (newCategory) => {
          this.categoryAdded.emit(newCategory);
          this.isSubmitting = false;
          this.categoryForm.reset();
        },
        error: (err) => {
          console.error('Error creating category:', err);
          this.isSubmitting = false;
        },
      });
    }
  }

  cancel(): void {
    this.cancelled.emit();
    this.categoryForm.reset();
  }

  hasError(fieldName: string): boolean {
    const field = this.categoryForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getError(fieldName: string): string {
    const field = this.categoryForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
      }
      if (field.errors['minlength']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }
}