import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { TicketResponse } from '../../../models/ticket-response.model';
import { TicketStatus, TicketPriority } from '../../../models/ticket.model';
import { Permissions } from '../../../models/permission.model';
import { ViewTicketModalComponent } from '../../view-ticket-details-component/view-ticket-details-component.component';
import { EditTicketModalComponent } from '../../edit-ticket/edit-ticket.component';
import { AIAnalysisComponent } from '../../aianalysis/aianalysis.component';
import { RoleUtils } from '../../../models/roleUtils.model';
import { getUserRole, Role } from '../../../models/role.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReviewTicketComponent } from '../../review-ticket/review-ticket.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import Swal from 'sweetalert2';
import { TransfertTicketComponent } from '../../transfert-ticket/transfert-ticket.component';
import { TicketSolutionComponent } from '../../ticket-solution/ticket-solution.component';

@Component({
  selector: 'app-all-tickets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ViewTicketModalComponent,
      MatDialogModule,
    MatSnackBarModule,
    EditTicketModalComponent,
    AIAnalysisComponent,
  ],
  templateUrl: './all-tickets.component.html',
  styles: [],
})
export class AllTicketsComponent implements OnInit {
  searchTerm = '';
  tickets: TicketResponse[] = [];
  filteredTickets: TicketResponse[] = [];
  isLoading = true;
  error = '';
  sortField: keyof TicketResponse = 'id';
  sortDirection: 'asc' | 'desc' = 'asc';
  Permissions = Permissions;
    @Input() ticket: TicketResponse | null = null;

  TicketStatus = TicketStatus; 
  statusUpdateError: { [ticketId: number]: string } = {}; 

  // Modal State
  showViewModal = false;
  showEditModal = false;
  showAIModal = false;
  selectedTicket: TicketResponse | null = null;

  constructor(private ticketService: TicketService,private dialog: MatDialog) {}

  ngOnInit(): void {
    this.fetchTickets();
  }
openReviewDialog(ticketId: number): void {
  const dialogRef = this.dialog.open(ReviewTicketComponent, {
    width: '500px',
    data: { ticketId }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      // Refresh the ticket list or update the specific ticket
      this.fetchTickets();
    }
  });
}
 getAttachmentFileName(attachmentName: string | null): string {
    if (!attachmentName) return 'N/A';
    return attachmentName.split(/[\\/]/).pop() || 'N/A';
  }

  downloadAttachment(): void {
    if (!this.ticket?.id || !this.ticket.attachmentName) {
      console.error('Ticket ID or attachment name is missing');
      return;
    }

    console.log('Attempting to download attachment for ticket:', this.ticket.id);
    
    this.ticketService.downloadAttachment(this.ticket.id).subscribe({
      next: (blob: Blob) => {
        console.log('Received blob data, creating download link');
        
        // Create a download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.getAttachmentFileName(this.ticket!.attachmentName!);
        
        // Trigger the download
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
      },
      error: (err) => {
        console.error('Failed to download attachment:', err);
        alert('Failed to download attachment. Please try again or contact support.');
      }
    });
  }
openTransferDialog(ticketId: number): void {
  this.ticketService.getTicketById(ticketId).subscribe({
    next: (ticket) => {
      const dialogRef = this.dialog.open(TransfertTicketComponent, {
        width: '600px',
        data: { ticket }
      });

      dialogRef.afterClosed().subscribe((result: boolean) => {
        if (result) {
          // Refresh the ticket list after successful transfer
          this.fetchTickets();
        }
      });
    },
    error: (err) => {
      console.error('Error fetching ticket details:', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load ticket details. Please try again.',
      });
    }
  });
}
fetchTickets(): void {
  this.isLoading = true;
  
  // For ADMIN role, show all tickets
  if (getUserRole() === Role.ADMIN) {
    this.ticketService.getAllTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.filteredTickets = [...this.tickets];
        this.isLoading = false;
        this.applyFilters();
      },
      error: (err) => {
        this.error = 'Failed to load tickets. Please try again later.';
        this.isLoading = false;
        console.error('Error fetching tickets:', err);
      }
    });
  } 
  // For other roles, show only assigned tickets
  else {
    this.ticketService.getAssignedTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.filteredTickets = [...this.tickets];
        this.isLoading = false;
        this.applyFilters();
      },
      error: (err) => {
        this.error = 'Failed to load assigned tickets. Please try again later.';
        this.isLoading = false;
        console.error('Error fetching assigned tickets:', err);
      }
    });
  }
}

  applyFilters(): void {
    this.filteredTickets = this.tickets.filter((ticket) => {
      const matchesSearch = this.searchTerm
        ? (
            ticket.title?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            ticket.description?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            ticket.status?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            ticket.priority?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            ticket.category?.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            ticket.creatorName?.toLowerCase().includes(this.searchTerm.toLowerCase()) 
          )
        : true;
      return matchesSearch;
    });

    this.sortTickets(this.sortField);
  }

  onInput(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applyFilters();
  }

  sortTickets(field: keyof TicketResponse, direction?: 'asc' | 'desc'): void {
    if (field === this.sortField && !direction) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else if (direction) {
      this.sortDirection = direction;
    }

    this.sortField = field;

    this.filteredTickets.sort((a, b) => {
      let aValue: any = a[field] ?? '';
      let bValue: any = b[field] ?? '';

      if (field === 'category') {
        aValue = a.category?.name ?? '';
        bValue = b.category?.name ?? '';
      } else if (field === 'createdAt' || field === 'updatedAt' || field === 'resolvedAt') {
        aValue = a[field] ? new Date(a[field]!).getTime() : 0;
        bValue = b[field] ? new Date(b[field]!).getTime() : 0;
      } else if (field === 'hasAttachment') {
        aValue = a[field] ? 1 : 0;
        bValue = b[field] ? 1 : 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        return this.sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      return 0;
    });
  }

  getStatusColor(status: TicketStatus): string {
    switch (status) {
      case TicketStatus.CLOSED:
        return 'bg-green-100 text-green-800';
      case TicketStatus.IN_PROGRESS:
        return 'bg-blue-100 text-blue-800';
      case TicketStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case TicketStatus.UNDER_REVIEW:
        return 'bg-indigo-100 text-indigo-800';
      case TicketStatus.REJECTED:
        return 'bg-red-100 text-red-800';
      case TicketStatus.AWAITING_CLIENT:
        return 'bg-orange-100 text-orange-800';
      case TicketStatus.RESOLVED:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getPriorityColor(priority: TicketPriority): string {
    switch (priority) {
      case TicketPriority.CRITICAL:
        return 'bg-red-100 text-red-800';
      case TicketPriority.HIGH:
        return 'bg-orange-100 text-orange-800';
      case TicketPriority.MEDIUM:
        return 'bg-blue-100 text-blue-800';
      case TicketPriority.LOW:
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  openViewModal(ticket: TicketResponse): void {
    this.selectedTicket = ticket;
    this.showViewModal = true;
  }

  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedTicket = null;
  }

  openEditModal(ticket: TicketResponse): void {
    this.selectedTicket = ticket;
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedTicket = null;
  }

  openAIModal(ticket: TicketResponse): void {
    this.selectedTicket = ticket;
    this.showAIModal = true;
  }

  closeAIModal(): void {
    this.showAIModal = false;
    this.selectedTicket = null;
  }

  onTicketUpdated(updatedTicket: TicketResponse): void {
    const index = this.tickets.findIndex((t) => t.id === updatedTicket.id);
    if (index !== -1) {
      this.tickets[index] = updatedTicket;
      this.filteredTickets = [...this.tickets];
      this.applyFilters();
    }
    this.closeEditModal();
  }

  trackById(index: number, ticket: TicketResponse): number {
    return ticket.id;
  }


  hasPermission(permission: Permissions): boolean {
    // Replace with actual permission check logic
    return true;
  }
exportToCSV(): void {
  if (!this.ticket) return;

  const headers = [
    'ID',
    'Title',
    'Description',
    'Status',
    'Priority',
    'Type',
    'Category',
    'Creator',
    'Creator Email',
    'Created At',
    'Updated At',
    'Resolved At',
    'Estimated Resolution Time',
    'Feedback',
    'Has Attachment',
    'Attachment Name'
  ];

  const data = [
    [
      this.ticket.id,
      `"${this.ticket.title?.replace(/"/g, '""') || 'N/A'}"`,
      `"${this.ticket.description?.replace(/"/g, '""') || 'No description provided'}"`,
      this.ticket.status || 'N/A',
      this.ticket.priority || 'N/A',
      this.ticket.type || 'N/A',
      `"${this.ticket.category?.name?.replace(/"/g, '""') || 'N/A'}"`,
      `"${this.ticket.creatorName?.replace(/"/g, '""') || 'N/A'}"`,
      `"${this.ticket.creatorEmail?.replace(/"/g, '""') || 'N/A'}"`,
      this.ticket.createdAt ? new Date(this.ticket.createdAt).toLocaleString() : 'N/A',
      this.ticket.updatedAt ? new Date(this.ticket.updatedAt).toLocaleString() : 'N/A',
      this.ticket.resolvedAt ? new Date(this.ticket.resolvedAt).toLocaleString() : 'N/A',
      this.ticket.estimatedResolutionTime ? new Date(this.ticket.estimatedResolutionTime).toLocaleString() : 'N/A',
      `"${this.ticket.feedback?.replace(/"/g, '""') || 'N/A'}"`,
      this.ticket.hasAttachment ? 'Yes' : 'No',
      `"${this.ticket.attachmentName?.replace(/"/g, '""') || 'N/A'}"`
    ]
  ];

  const csvContent = [
    headers.join(','),
    ...data.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ticket_${this.ticket.id}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

updateTicketStatus(ticket: TicketResponse, newStatus: TicketStatus): void {
  if (!this.hasPermission(Permissions.EDIT_TICKET)) {
    this.statusUpdateError[ticket.id] = 'Permission denied';
    return;
  }

  let comment: string = "undefined";
  if (newStatus === TicketStatus.REJECTED) {
    comment = prompt('Enter rejection comment:') || "undefined";
    if (comment === "undefined") {
      this.statusUpdateError[ticket.id] = 'Comment required for rejection';
      return;
    }
  }

  this.statusUpdateError[ticket.id] = '';
  this.ticketService.updateTicketStatus(ticket.id, newStatus, comment).subscribe({
    next: (updatedTicket) => {
      const index = this.tickets.findIndex((t) => t.id === updatedTicket.id);
      if (index !== -1) {
        this.tickets[index] = updatedTicket;
        this.filteredTickets = [...this.tickets];
        this.applyFilters();
      }
    },
    error: (err) => {
      this.statusUpdateError[ticket.id] = err.message || 'Failed to update status';
      console.error('Error updating ticket status:', err);
    },
  });
}
openSolutionDialog(ticket: TicketResponse): void {
  const dialogRef = this.dialog.open(TicketSolutionComponent, {
    width: '600px',
    data: { ticketId: ticket.id }
  });

  dialogRef.afterClosed().subscribe((result: boolean) => {
    if (result) {
      // Refresh the ticket list after successful solution submission
      this.fetchTickets();
    }
  });
}
}