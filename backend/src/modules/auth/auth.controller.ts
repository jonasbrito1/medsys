import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../shared/middleware/auth';
import { loginSchema, registerSchema } from './auth.validation';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response) {
    const validatedData = loginSchema.parse(req.body);
    const result = await authService.login(validatedData);

    res.json({
      message: 'Login realizado com sucesso',
      data: result,
    });
  }

  async register(req: Request, res: Response) {
    const validatedData = registerSchema.parse(req.body);
    const user = await authService.register(validatedData);

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      data: user,
    });
  }

  async refresh(req: Request, res: Response) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token não fornecido' });
    }

    const result = await authService.refreshToken(refreshToken);

    res.json({
      message: 'Token atualizado com sucesso',
      data: result,
    });
  }

  async logout(req: Request, res: Response) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token não fornecido' });
    }

    await authService.logout(refreshToken);

    res.json({ message: 'Logout realizado com sucesso' });
  }

  async me(req: AuthRequest, res: Response) {
    const user = await authService.getCurrentUser(req.user!.id);

    res.json({
      data: user,
    });
  }
}
