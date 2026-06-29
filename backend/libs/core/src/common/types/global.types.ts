export interface RoleInfo {
  id: string;
  name: string;
  permissions?: string[]; // optional to avoid duplication in responses
  isActive?: boolean;
}

export interface IUserContextAccess {
  id: string;
  state?: { id: number; name: string } | null;
  city?: { id: number; name: string } | null;
  company?: { id: number; name: string } | null;
  department?: { id: number; name: string } | null;
}
export interface RequestUser {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  roles: {
    id: string;
    name: string;
    isActive: boolean;
  }[];
  permissions: string[];
}

export interface AuthUser {
  firstName: string;
  middleName?: string;
  lastName: string;
  userId: string;
  email: string;
  roles: {
    id: string;
    name: string;
    isActive: boolean;
  }[];
  permissions: string[];
}

// Permission system types
export interface Permission {
  action: string;
  resource: string;
}

export interface PermissionCheck {
  permission: string;
  allowedRoles?: string[];
}
