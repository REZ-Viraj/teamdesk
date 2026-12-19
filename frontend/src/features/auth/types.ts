export type CurrentUser = {
  id: string;
  email: string;
  fullName: string;
  organization: {
    id: string;
    name: string;
  };
  role: 'ADMIN' | 'MEMBER';
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  fullName: string;
  organizationName: string;
  email: string;
  password: string;
};
