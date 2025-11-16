import { User } from './user.model';
import { Category } from './category.model';
import { Role } from './role.model';


export enum TicketStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  IN_PROGRESS = 'IN_PROGRESS',
  REJECTED = 'REJECTED',
  AWAITING_CLIENT = 'AWAITING_CLIENT',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum TicketPriority {
  // LOW, MEDIUM, HIGH, CRITICAL
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}
export enum TicketType {
 
  PROBLEM = 'PROBLEM',
  INCIDENT = 'INCIDENT',
  REQUEST = 'REQUEST',

}

// Enum for SupportLevel
export enum SupportLevel {
  FIRST_LEVEL = 'FIRST_LEVEL',
  SECOND_LEVEL = 'SECOND_LEVEL',
  THIRD_LEVEL = 'THIRD_LEVEL',
}

export interface Ticket {
  id?: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: Category;
  creator: User;
  assignedTo?: User;
  createdAt?: string;
  updatedAt?: string;
  resolvedAt?: string;
  contact?: string;
  email?: string;
  attachmentPath?: string;
  estimatedResolutionTime?: number;
  feedback?: string;
  supportLevel: SupportLevel;

  // Getters for frontend display
  get creatorName(): string;
  get assignedToName(): string;
}

// Implementation of getters
export const createTicket = (data: Partial<Ticket> = {}): Ticket => ({
  id: data.id,
  title: data.title || '',
  description: data.description || '',
  status: data.status || TicketStatus.PENDING,
  priority: data.priority || TicketPriority.MEDIUM,
  category: data.category,
  creator: data.creator || { id: 0, name: '', email: '', role: Role.TECH_SUPPORT,categories: [],permissions:[]} as User,
  assignedTo: data.assignedTo,
  createdAt: data.createdAt,
  updatedAt: data.updatedAt,
  resolvedAt: data.resolvedAt,
  contact: data.contact,
  email: data.email,
  attachmentPath: data.attachmentPath,
  estimatedResolutionTime: data.estimatedResolutionTime,
  feedback: data.feedback,
  supportLevel: data.supportLevel || SupportLevel.FIRST_LEVEL,

  get creatorName(): string {
    return this.creator?.name || '';
  },

  get assignedToName(): string {
    return this.assignedTo?.name || 'Unassigned';
  },
});