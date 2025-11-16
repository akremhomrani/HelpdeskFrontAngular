import { Role } from './role.model';
import { Permissions } from './permission.model';
import { Category } from './category.model';

export interface UserCreationDto {
  name: string;
  email: string;
  contact?: string;
  role: Role;
  permissions: Permissions[];
  categories: Category[];
}