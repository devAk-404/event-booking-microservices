import { Request, Response, NextFunction } from 'express';

import { BookingService } from '../services/booking.service';
import { BookingStatus } from '../generated/prisma';

export class BookingController {
  private bookingService = new BookingService();

  createBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const correlationId = req.correlationId;

      const booking = await this.bookingService.createBooking(
        {
          organizationId: req.user!.organizationId!,

          userId: req.user!.userId,

          eventId: req.body.eventId,

          seatId: req.body.seatId,
        },
        correlationId
      );

      res.status(201).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  getMyBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const bookings = await this.bookingService.getMyBookings(
        req.user!.userId,
        req.user!.organizationId!
      );

      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  };

  getBookingById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const booking = await this.bookingService.getBookingById(
        req.params.id as string,
        req.user!.organizationId!,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  confirmBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const correlationId = req.correlationId;

      const booking = await this.bookingService.confirmBooking(
        req.params.id as string,
        req.user!.organizationId!,
        req.user!.userId,
        req.user!.role,
        correlationId
      );

      res.status(200).json({
        success: true,
        message: 'Booking confirmed successfully',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  cancelBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const correlationId = req.correlationId;

      const booking = await this.bookingService.cancelBooking(
        req.params.id as string,
        req.user!.organizationId!,
        req.user!.userId,
        req.user!.role,
        correlationId
      );

      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  getActiveBookingsByEvent = async (req: Request, res: Response) => {
    const bookings = await this.bookingService.getActiveBookingsByEvent(
      req.params.eventId as string
    );

    res.status(200).json({
      success: true,
      data: bookings,
    });
  };

  getAllBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const bookings = await this.bookingService.getAllBookings({
        page: Number(req.query.page) || 1,

        limit: Number(req.query.limit) || 10,

        status: req.query.status as BookingStatus,
      });

      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  };

  getStats = async (req: Request, res: Response) => {
    const stats = await this.bookingService.getStats();

    res.json({
      success: true,
      data: stats,
    });
  };

  getOrganizationStats = async (req: Request, res: Response) => {
    const stats = await this.bookingService.getOrganizationStats(
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      data: stats,
    });
  };
}
