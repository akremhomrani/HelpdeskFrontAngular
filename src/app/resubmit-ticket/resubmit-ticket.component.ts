import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketService } from '../services/ticket.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TicketResponse } from '../../models/ticket-response.model';
import { CategoryService } from '../services/category.service';
import { Category } from '../../models/category.model';
import { TicketPriority, TicketType } from '../../models/ticket.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-resubmit-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './resubmit-ticket.component.html',
  styleUrls: ['./resubmit-ticket.component.scss']
})
export class ResubmitTicketModalComponent implements OnInit {
  resubmitForm: FormGroup;
  isSubmitting = false;
  categories: Category[] = [];
  priorities = Object.values(TicketPriority);
  types = Object.values(TicketType);
  selectedFile: File | null = null;

  constructor(
    public dialogRef: MatDialogRef<ResubmitTicketModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { ticket: TicketResponse },
    private fb: FormBuilder,
    private ticketService: TicketService,
    private categoryService: CategoryService,
    private snackBar: MatSnackBar
  ) {
    this.resubmitForm = this.fb.group({
      title: [data.ticket.title, Validators.required],
      description: [data.ticket.description, Validators.required],
      categoryId: [data.ticket.category?.id, Validators.required],
      priority: [data.ticket.priority, Validators.required],
      type: [data.ticket.type, Validators.required],
      attachment: [null]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.snackBar.open('Failed to load categories', 'Close', { duration: 3000 });
      }
    });
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] as File;
  }

  removeFile(): void {
    this.selectedFile = null;
    this.resubmitForm.patchValue({ attachment: null });
  }

  onSubmit(): void {
    if (this.resubmitForm.invalid) {
      return;
    }

    this.isSubmitting = true;
    const formData = this.resubmitForm.value;

    this.ticketService.resubmitTicket(
      this.data.ticket.id,
      formData.title,
      formData.description,
      formData.categoryId,
      formData.priority,
      this.selectedFile || undefined
    ).subscribe({
      next: (updatedTicket) => {
        this.snackBar.open('Ticket resubmitted successfully', 'Close', { duration: 3000 });
        this.dialogRef.close(updatedTicket);
      },
      error: (err) => {
        this.snackBar.open(err.message || 'Failed to resubmit ticket', 'Close', { duration: 3000 });
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}