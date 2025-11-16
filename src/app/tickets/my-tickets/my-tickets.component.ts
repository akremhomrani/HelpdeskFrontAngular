import { Component, OnInit } from '@angular/core';
import { TicketService } from '../../services/ticket.service';
import { TicketResponse } from '../../../models/ticket-response.model';
import { CommonModule } from '@angular/common';
import { Permissions } from '../../../models/permission.model';
import { Role } from '../../../models/role.model';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ViewTicketModalComponent } from '../../view-ticket-details-component/view-ticket-details-component.component';
import { EditTicketModalComponent } from '../../edit-ticket/edit-ticket.component';
import { MatDialog } from '@angular/material/dialog';
import { ResubmitTicketModalComponent } from '../../resubmit-ticket/resubmit-ticket.component';
import { TransfertTicketComponent } from '../../transfert-ticket/transfert-ticket.component';

@Component({
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.component.html',
  styleUrls: ['./my-tickets.component.scss'],
  standalone: true,
  imports: [CommonModule,ViewTicketModalComponent,EditTicketModalComponent]
})
export class MyTicketsComponent implements OnInit {
  tickets: TicketResponse[] = [];
  errorMessage: string | null = null;
  modalType: 'view' | 'edit' | 'resubmit' = 'view'; 
  showModal = false;
  selectedTicket: TicketResponse | null = null;
  constructor(
    private ticketService: TicketService,
    private router: Router,
        private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.fetchMyTickets();
  }
  openResubmitDialog(ticketId: number): void {
    this.ticketService.getTicketById(ticketId).subscribe({
      next: (ticket) => {
        const dialogRef = this.dialog.open(ResubmitTicketModalComponent, {
          width: '600px',
          data: { ticket }
        });

        dialogRef.afterClosed().subscribe((updatedTicket: TicketResponse) => {
          if (updatedTicket) {
            const index = this.tickets.findIndex(t => t.id === updatedTicket.id);
            if (index !== -1) {
              this.tickets[index] = updatedTicket;
            }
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
fetchMyTickets(): void {
  if (this.getUserRole() === Role.TECH_SUPPORT) {
    // For tech support, get both assigned and transferred tickets
    this.ticketService.getAssignedTickets().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.errorMessage = null;
      },
      error: (err) => {
        console.error('Error fetching assigned tickets:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load assigned tickets. Please try again.',
        });
      }
    });
  } else {
    // For regular users, just get their created tickets
    this.ticketService.getMyTickets().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.errorMessage = null;
      },
      error: (err) => {
        console.error('Error fetching my tickets:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load your tickets. Please try again.',
        });
      }
    });
  }
}


viewDetails(ticketId: number): void {
    this.ticketService.getTicketById(ticketId).subscribe({
      next: (ticket) => {
        this.selectedTicket = ticket;
        this.modalType = 'view';  // Explicitly set to 'view'
        this.showModal = true;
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
  closeModal(): void {
    this.showModal = false;
    this.selectedTicket = null;
        this.modalType = 'view';
  }

editTicket(ticketId: number): void {
  this.ticketService.getTicketById(ticketId).subscribe({
    next: (ticket) => {
      this.selectedTicket = ticket;
      this.modalType = 'edit';
      this.showModal = true;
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
onTicketUpdated(updatedTicket: TicketResponse): void {
  const index = this.tickets.findIndex(t => t.id === updatedTicket.id);
  if (index !== -1) {
    this.tickets[index] = updatedTicket;
  }
  this.closeModal();
}
    onEditTicket(ticket: TicketResponse): void {
    this.closeModal();
    this.router.navigate(['/tickets/edit', ticket.id]);
  }
  deleteTicket(ticketId: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.ticketService.deleteTicket(ticketId).subscribe({
          next: () => {
            this.tickets = this.tickets.filter(ticket => ticket.id !== ticketId);
            Swal.fire(
              'Deleted!',
              'Your ticket has been deleted.',
              'success'
            );
          },
          error: (err) => {
            console.error('Error deleting ticket:', err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to delete ticket. Please try again.',
            });
          }
        });
      }
    });
  }

  getUserRole(): Role {
    const token = localStorage.getItem('auth_token');
    if (!token) return Role.CLIENT;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const authorities: string = payload.authorities || '';
      const role = authorities
        .split(',')
        .find((auth) => auth.startsWith('ROLE_'))
        ?.replace('ROLE_', '') as Role;
  
      return role || Role.CLIENT;
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return Role.CLIENT;
    }
  }
}