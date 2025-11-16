export enum Role {
  ADMIN = 'ADMIN',
  TECH_SUPPORT = 'TECH_SUPPORT',
  DEVELOPER = 'DEVELOPER',
  CLIENT = 'CLIENT'
}
export const RoleValues = Object.values(Role);
export function formatRole(role: Role): string {
  return role
    .toString()
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
export function  getUserRole(): Role {
    const token = localStorage.getItem('auth_token');
    if (!token) return Role.CLIENT;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const authorities: string = payload.authorities || '';

      // Handle role-based permissions
      const role = authorities
        .split(',')
        .find((auth) => auth.startsWith('ROLE_'))
        ?.replace('ROLE_', '') as Role;
  
      return role;
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return Role.CLIENT;
    }
  }