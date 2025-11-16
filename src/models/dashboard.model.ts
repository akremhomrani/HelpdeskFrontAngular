export interface TicketStats {
  total: number;
  solved: number;
  inProgress: number;
  escalated: number;
  growth: number;
  solvedRate: number;
  avgResponseTime: number;
  escalationRate: number;
}

export interface NotificationCount {
  messages: number;
  alerts: number;
}

export interface Ticket {
  id: string;
  title: string;
  status: 'Open' | 'In Progress' | 'Solved' | 'Escalated';
  priority: 'Low' | 'Medium' | 'High';
  assignedTo: string;
  createdAt: string;
}

export interface ResolvedTicketData {
  user: string;
  resolvedCount: number;
}

export interface TeamStats {
  clients: number;
  developers: number;
  support: number;
  clientsPercent: number;
  developersPercent: number;
  supportPercent: number;
}

export interface Activity {
  user: string;
  userInitial: string;
  action: string;
  time: string;
}