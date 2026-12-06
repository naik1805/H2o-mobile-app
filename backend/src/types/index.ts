export interface AuthedRequestUser {
  id: string;
  role: "client" | "supplier";
}

// Extend Express's Request type with our auth payload.
declare global {
  namespace Express {
    interface Request {
      user?: AuthedRequestUser;
    }
  }
}
