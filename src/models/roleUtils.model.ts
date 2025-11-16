import { Role } from './role.model';
import { Permissions } from './permission.model';

export class RoleUtils {
  static getDefaultPermissions(role: Role): Permissions[] {
    switch (role) {
      case Role.ADMIN:
        return [
                            Permissions.ADD_USER,
                        Permissions.EDIT_USER,
                        Permissions.ADD_CATEGORY,
                        Permissions.DELETE_CATEGORY,
                        Permissions.ADD_ROLE,
                        Permissions.DELETE_ROLE,
                        Permissions.EDIT_ROLE_PERMISSIONS,
                        Permissions.EDIT_USER_PERMISSIONS,
                        Permissions.VIEW_ALL_TICKETS,
                        Permissions.VIEW_ALL_USERS,
                        Permissions.ACTIVATE_USER,
                        Permissions.DEACTIVATE_USER
        ];
      case Role.TECH_SUPPORT:
        return [ 
             Permissions.ACCEPT_TICKET,
                        Permissions.EDIT_TICKET,
                        Permissions.VIEW_TICKET_DETAIL
         ];
      case Role.DEVELOPER:
        return [
            Permissions.ACCEPT_TICKET_SUPPORT,
                        Permissions.EDIT_TICKET,
                        Permissions.VIEW_TICKET_DETAIL

        ];
      case Role.CLIENT:
        return [
            Permissions.CREATE_TICKET,
                        Permissions.VIEW_TICKET_DETAIL
         ];
      default:
        return [];
    }
  }

   
}