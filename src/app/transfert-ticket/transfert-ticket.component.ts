import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../../models/category.model';
import { User } from '../../models/user.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TicketResponse } from '../../models/ticket-response.model';
import { CategoryService } from '../services/category.service';
import { UserService } from '../services/user.service';
import { TicketService } from '../services/ticket.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { Role } from '../../models/role.model';

@Component({
  selector: 'app-transfert-ticket',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './transfert-ticket.component.html',
  styleUrl: './transfert-ticket.component.scss'
})
export class TransfertTicketComponent {
  transferForm: FormGroup;
  users: User[] = [];
  filteredUsers: User[] = [];
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<TransfertTicketComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { ticket: TicketResponse },
    private fb: FormBuilder,
    private userService: UserService,
    private ticketService: TicketService
  ) {
    this.transferForm = this.fb.group({
  newAssigneeId: [null, [Validators.required]]
    });

    this.loadUsers();
  }

loadUsers(): void {
  this.isLoading = true;
  this.userService.getAllUsers().subscribe({
    next: (users) => {
      console.log('All users:', users); // Debug log
      this.users = users.filter(user => 
        user.role !== Role.CLIENT && 
        !user.disabled && 
        user.active
      );
      console.log('Filtered users:', this.users); // Debug log
      this.isLoading = false;
    },
      error: (err) => {
        this.isLoading = false;
        console.error('Error loading users:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load users. Please try again.',
        });
      }
    });
  }

  formatUserDisplay(user: User): string {
    const primaryCategory = user.categories.length > 0 
      ? user.categories[0].name 
      : 'No Category';
    return `${user.email} - ${primaryCategory}`;
  }

submitTransfer(): void {
  if (this.transferForm.invalid) {
    console.log('Form is invalid:', this.transferForm.errors);
    return;
  }

  this.isLoading = true;
  const newAssigneeId = Number(this.transferForm.value.newAssigneeId); // Convert to number
  const selectedUser = this.users.find(u => u.id === newAssigneeId);

  if (!selectedUser) {
    this.isLoading = false;
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Selected user not found. Please refresh the page and try again.',
    });
    return;
  }

  this.ticketService.transferTicket(
    this.data.ticket.id,
    selectedUser.email
  ).subscribe({
    next: (updatedTicket) => {
      this.isLoading = false;
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Ticket transferred successfully!',
      });
      this.dialogRef.close(updatedTicket);
    },
    error: (err) => {
      this.isLoading = false;
      console.error('Full error details:', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message || 'Failed to transfer ticket. Please try again.',
      });
    }
  });
}
  closeDialog(): void {
    this.dialogRef.close();
  }
}