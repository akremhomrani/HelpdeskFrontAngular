import { Role } from '../../models/user.model';

export const AVAILABLE_PERMISSIONS = [
  'P1: Create Ticket',
  'P2: View Ticket Detail - Client',
  'P3: Consult All Ticket Details',
  'P4: Consult Profile Details',
  'P5: Add and Edit Users',
  'P6: Add and Edit Roles',
  'P7: Add and Delete Category',
  'P8: Add and Delete Permissions',
  'P9: Accept Ticket',
  'P10: Edit Ticket Details',
];

export const AVAILABLE_CATEGORIES = [
  'IT',
  'Development',
  'Hardware',
  'Network',
  'Customer Support',
  'Security',
];

export const ROLE_DEFAULT_PERMISSIONS: Record<Role, string[]> = {
  Client: ['P1: Create Ticket', 'P2: View Ticket Detail - Client'],
  Administrator: [
    'P3: Consult All Ticket Details',
    'P4: Consult Profile Details',
    'P5: Add and Edit Users',
    'P6: Add and Edit Roles',
    'P7: Add and Delete Category',
    'P8: Add and Delete Permissions',
  ],
  Support: ['P9: Accept Ticket', 'P10: Edit Ticket Details'],
  Developer: ['P9: Accept Ticket', 'P10: Edit Ticket Details'],
};