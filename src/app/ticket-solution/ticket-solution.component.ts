import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TicketService } from '../services/ticket.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-ticket-solution',
  imports:[CommonModule,ReactiveFormsModule],
  templateUrl: './ticket-solution.component.html',
  styleUrls: ['./ticket-solution.component.scss']
})
export class TicketSolutionComponent {
  ticketId: number;
  selectedFile: File | null = null;
  isUploading = false;
  isDragging = false;

  constructor(
    private ticketService: TicketService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<TicketSolutionComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { ticketId: number }
  ) {
    this.ticketId = data.ticketId;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.selectedFile = event.dataTransfer.files[0];
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  removeFile(): void {
    this.selectedFile = null;
  }

getFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

  uploadSolution(): void {
    if (!this.selectedFile) {
      this.showError('Please select a file first');
      return;
    }

    this.isUploading = true;
    
    this.ticketService.uploadSolution(this.ticketId, this.selectedFile).subscribe({
      next: () => {
        this.showSuccess('Solution uploaded successfully');
        this.dialogRef.close(true);
      },
      error: (err: HttpErrorResponse) => {
        const errorMessage = err.error?.message || 'Failed to upload solution';
        this.showError(errorMessage);
        this.isUploading = false;
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['bg-green-50', 'text-green-800']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['bg-red-50', 'text-red-800']
    });
  }
}