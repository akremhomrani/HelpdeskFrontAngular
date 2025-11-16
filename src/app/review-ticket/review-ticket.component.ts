import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TicketStatus } from '../../models/ticket.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TicketService } from '../services/ticket.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-review-ticket',
    imports: [    CommonModule,
    FormsModule],
  templateUrl: './review-ticket.component.html',
  styleUrls: ['./review-ticket.component.scss']
})
export class ReviewTicketComponent {
  comment: string = '';
  isSubmitting = false;

  constructor(
    public dialogRef: MatDialogRef<ReviewTicketComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { ticketId: number },
    private ticketService: TicketService,
    private snackBar: MatSnackBar
  ) {}

  acceptTicket(): void {
    this.isSubmitting = true;
    this.ticketService.reviewTicket(this.data.ticketId, true, this.comment)
      .subscribe({
        next: () => {
          this.snackBar.open('Ticket accepted successfully', 'Close', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.snackBar.open(err.message || 'Failed to accept ticket', 'Close', { duration: 3000 });
          this.isSubmitting = false;
        }
      });
  }

  rejectTicket(): void {
    if (!this.comment) {
      this.snackBar.open('Comment is required when rejecting a ticket', 'Close', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;
    this.ticketService.reviewTicket(this.data.ticketId, false, this.comment)
      .subscribe({
        next: () => {
          this.snackBar.open('Ticket rejected successfully', 'Close', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.snackBar.open(err.message || 'Failed to reject ticket', 'Close', { duration: 3000 });
          this.isSubmitting = false;
        }
      });
  }

  closeDialog(): void {
    this.dialogRef.close(false);
  }
}