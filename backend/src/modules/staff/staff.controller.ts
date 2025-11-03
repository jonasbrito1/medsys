import { Request, Response } from 'express';
import { StaffService } from './staff.service';

const staffService = new StaffService();

export class StaffController {
  async getDoctors(req: Request, res: Response) {
    const doctors = await staffService.getDoctors();
    res.json({ data: doctors });
  }

  async getAllStaff(req: Request, res: Response) {
    const staff = await staffService.getAllStaff();
    res.json({ data: staff });
  }
}
