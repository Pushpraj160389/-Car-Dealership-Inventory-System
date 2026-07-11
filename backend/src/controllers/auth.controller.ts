import { Request, Response } from 'express';
import { AuthService, AuthError } from '../services/auth.service';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = (req: Request, res: Response) => {
    try {
      const { email, password, role } = req.body;
      const result = this.authService.register(email, password, role === 'admin' ? 'admin' : 'customer');
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  login = (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const result = this.authService.login(email, password);
      res.status(200).json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
