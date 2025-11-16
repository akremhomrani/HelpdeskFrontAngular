import { Category } from "./category.model";
import { Permissions } from "./permission.model";
import { Role } from "./role.model";
export interface User {
  id: number;
  email: string;
  password?: string;
  name: string;
  contact?: string;
  active?: boolean;
  disabled?: boolean;
  pending?: boolean;
  role: Role;
  categories: Category[];
  permissions: Permissions[];
}