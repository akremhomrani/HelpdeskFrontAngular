import { Component, CUSTOM_ELEMENTS_SCHEMA, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TicketService } from '../../services/ticket.service';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../services/category.service'; 
import { TicketResponse } from '../../../models/ticket-response.model';
import { TicketType } from '../../../models/ticket.model';
import { TicketPriority } from '../../../models/ticket.model';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-ticket.component.html',
  styleUrls: ['./create-ticket.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CreateTicketComponent implements OnInit {
  ticketForm: FormGroup;
  fileUploaded = false;
  fileName = '';
  errorMessage: string | null = null;
  successMessage: string | null = null;
  isSubmitting = false;
  availableCategories: Category[] = [];
  categoryError = false;

  @Output() ticketCreated = new EventEmitter<TicketResponse>();
  @Output() close = new EventEmitter<void>();

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private categoryService: CategoryService
  ) {
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      type: ['', Validators.required],
      category: ['', Validators.required],
      priority: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      attachment: [null, Validators.required]
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.availableCategories = categories;
        this.categoryError = false;
      },
      error: () => {
        this.categoryError = true;
        this.availableCategories = [
          { id: 1, name: 'Hardware' },
          { id: 2, name: 'Software' },
          { id: 3, name: 'Network' },
          { id: 4, name: 'Security' },
          { id: 5, name: 'Other' }
        ];
      }
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    if (!file) return;

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) { 
      this.errorMessage = 'File size must be less than 10MB';
      setTimeout(() => this.errorMessage = null, 5000);
      input.value = ''; 
      return;
    }
    
    // Validate file type
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 
      'application/pdf', 'text/plain',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      this.errorMessage = 'Invalid file type. Please upload JPG, PNG, GIF, PDF, DOC, DOCX, or TXT files only.';
      setTimeout(() => this.errorMessage = null, 5000);
      input.value = ''; 
      return;
    }

    this.fileUploaded = true;
    this.fileName = file.name;
    this.ticketForm.patchValue({ attachment: file });
    this.ticketForm.get('attachment')?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.ticketForm.invalid || this.isSubmitting) return;

    this.errorMessage = null;
    this.successMessage = null;
    this.isSubmitting = true;

    const formValue = this.ticketForm.value;
    const { title, type, description, category, priority, attachment } = formValue;

    this.ticketService.createTicket(
      title.trim(),
      description.trim(),
      type as TicketType,
      category,
      priority as TicketPriority,
      attachment
    ).subscribe({
      next: (response) => {
        this.successMessage = 'Ticket created successfully!';
        this.ticketCreated.emit(response);
        this.resetForm();
        
        setTimeout(() => {
          this.successMessage = null;
          this.close.emit();
        }, 2000);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to create ticket. Please try again.';
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  removeFile(): void {
    this.fileUploaded = false;
    this.fileName = '';
    this.ticketForm.patchValue({ attachment: null });
    this.ticketForm.get('attachment')?.setErrors({ required: true });
    
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  private resetForm() {
    this.ticketForm.reset();
    this.fileUploaded = false;
    this.fileName = '';
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  hasFieldError(fieldName: string): boolean {
    const field = this.ticketForm.get(fieldName);
    return !!field?.invalid && (field?.dirty || field?.touched);
  }
  formatCategory(category: Category): string {
    return category.name;
  }
  trackByCategory(index: number, category: Category): number {
    return category.id;
  }
  getFieldError(fieldName: string): string {
    const field = this.ticketForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength']) return 'Description must be at least 10 characters';
    if (field.errors['maxlength']) return 'Title must be less than 100 characters';
    
    return '';
  }
}