
export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  organizationId: string;
  role: 'ADMIN' | 'MEMBER';
};
