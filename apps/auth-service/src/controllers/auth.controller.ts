import { Request, Response } from 'express';

import { AuthService } from '../services/auth.service';

export class AuthController {
  private authService = new AuthService();

  register = async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  login = async (req: Request, res: Response) => {
    const result = await this.authService.login(
      req.body.email,
      req.body.password
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getMe = async (req: Request, res: Response) => {
    const user = await this.authService.getMe(req.user!.userId);

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  refresh = async (req: Request, res: Response) => {
    const result = await this.authService.refresh(req.body.refreshToken);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
