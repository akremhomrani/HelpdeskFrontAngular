import { TicketPriority, TicketStatus, TicketType } from "./ticket.model";

export interface TicketRequest {
  title: string;
  description: string;
  category: { id: number }; 
  priority: TicketPriority;
  type:TicketType;
  attachment?: File;
  status?:TicketStatus
}