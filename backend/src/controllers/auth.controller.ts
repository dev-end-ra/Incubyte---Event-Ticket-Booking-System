import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

/**
 * HTTP controller handling registration and login endpoints.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password } = req.body ?? {};
    // Public registration always creates a standard 'user' account.
    const result = await this.authService.register({ name, email, password }, 'user');
    res.status(201).json(result);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body ?? {};
    const result = await this.authService.login({ email, password });
    res.status(200).json(result);
  };
}

