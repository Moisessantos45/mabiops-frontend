interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const initialUserState: User = {
  id: 0,
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

export { initialUserState };
export type { User };
