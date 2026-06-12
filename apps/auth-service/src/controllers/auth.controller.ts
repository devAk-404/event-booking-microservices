import { Request, Response } from 'express';

import { AuthService } from '../services/auth.service';
import { AppError } from '../common/errors/app-error';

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

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  };

  logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    res.clearCookie('refreshToken');

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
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

    if(!req.cookies.refreshToken) {
      throw new AppError(401, "No Refresh Token")
    }
    const result = await this.authService.refresh(req.cookies.refreshToken);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
