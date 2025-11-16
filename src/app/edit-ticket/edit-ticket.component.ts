import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { TicketResponse } from '../../models/ticket-response.model';
import { TicketRequest } from '../../models/ticket-request.model';
import { Category } from '../../models/category.model';
import { TicketPriority, TicketType, TicketStatus } from '../../models/ticket.model';
import { TicketService } from '../services/ticket.service';
import { CategoryService } from '../services/category.service';

@Component({
  selector: 'app-edit-ticket-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-ticket.component.html',
  styleUrls: ['./edit-ticket.component.scss']
})
export class EditTicketModalComponent implements OnInit {
  @Input() showModal: boolean = false;
  @Input() ticket: TicketResponse | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() ticketUpdated = new EventEmitter<TicketResponse>();

  ticketRequest: TicketRequest = {
    title: '',
    description: '',
    category: { id: 0 },
    priority: TicketPriority.MEDIUM,
    type: TicketType.PROBLEM,
    status: TicketStatus.RESOLVED // Add status to the request
  };
  selectedFile: File | null = null;
  categories: Category[] = [];
  priorities = Object.values(TicketPriority);
  types = Object.values(TicketType);
  statuses = [TicketStatus.IN_PROGRESS, TicketStatus.CLOSED,TicketStatus.RESOLVED]; 
  isLoading = false;

  constructor(
    private ticketService: TicketService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

ngOnChanges(): void {
  console.log('Ticket status:', this.ticket?.status); // Add this line
  if (this.ticket) {
    this.ticketRequest = {
      title: this.ticket.title,
      description: this.ticket.description,
      category: this.ticket.category ? { id: this.ticket.category.id } : { id: 0 },
      priority: this.ticket.priority,
      type: this.ticket.type,
      status: this.ticket.status
    };
    console.log('TicketRequest status:', this.ticketRequest.status); // Add this line
  }
}

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        if (this.ticket && this.ticket.category) {
          this.ticketRequest.category.id = this.ticket.category.id;
        }
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load categories. Please try again.',
        });
      }
    });
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] as File;
  }

onSubmit(): void {
    if (!this.ticket) return;

    this.isLoading = true;
    
    // First update the ticket details
    this.ticketService.updateTicket(
      this.ticket.id,
      this.ticketRequest.title,
      this.ticketRequest.description,
      this.ticketRequest.type,
      this.ticketRequest.category.id,
      this.ticketRequest.priority,
      this.ticketRequest.status, // Add this line
      this.selectedFile || undefined
    ).subscribe({
      next: (updatedTicket) => {
        this.ticketUpdated.emit(updatedTicket);
        this.closeModal();
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Ticket updated successfully.',
        });
      },
      error: (err) => {
        console.error('Error updating ticket:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to update ticket. Please try again.',
        });
      },
      complete: () => {
        this.isLoading = false;
      }
    });
}


  private handleError(err: any): void {
    console.error('Error updating ticket:', err);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to update ticket. Please try again.',
    });
    this.isLoading = false;
  }

  closeModal(): void {
    this.close.emit();
  }
}