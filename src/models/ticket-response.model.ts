import { Category } from './category.model';
import { TicketStatus, TicketPriority, TicketType } from './ticket.model';

export interface TicketResponse {
  assignedUser: any;
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: Category | null;
  createdAt: string;
  updatedAt: string | null;
  resolvedAt: string | null;
  estimatedResolutionTime: string | null;
  feedback: string | null;
    type:TicketType;
  hasAttachment: boolean;
  attachmentName: string | null;
  creatorName: string;
    transferredBy?: string;
  transferredFromCategory?: string;
  creatorEmail: string;
  hasSolution?: boolean;
  solutionName: string | null;
  solutionUploadedAt?: string;
solutionFileType?: string;

}