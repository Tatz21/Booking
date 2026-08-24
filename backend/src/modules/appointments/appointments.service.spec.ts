import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsService } from './appointments.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';
import { AppointmentStatus, PaymentStatus } from '@prisma/client';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let prisma: any;

  const mockBusiness = {
    id: 'biz-1',
    name: 'Luxe Salon',
    slug: 'luxe-salon',
    timezone: 'UTC',
    status: 'ACTIVE',
  };

  const mockService = {
    id: 'srv-1',
    businessId: 'biz-1',
    name: 'Haircut',
    durationMinutes: 30,
    priceMinor: BigInt(50000), // Authoritative ₹500
    currency: 'INR',
    status: 'ACTIVE',
  };

  const mockStaff = {
    id: 'staff-1',
    businessId: 'biz-1',
    name: 'John Barber',
    status: 'ACTIVE',
    staffServices: [{ serviceId: 'srv-1' }],
  };

  beforeEach(async () => {
    prisma = {
      business: { findUnique: jest.fn() },
      service: { findFirst: jest.fn() },
      staff: { findFirst: jest.fn(), findMany: jest.fn() },
      appointment: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
      customer: { findFirst: jest.fn(), create: jest.fn() },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  });

  it('should successfully book an appointment atomically with authoritative price snapshot', async () => {
    prisma.business.findUnique.mockResolvedValue(mockBusiness);
    prisma.service.findFirst.mockResolvedValue(mockService);
    prisma.staff.findFirst.mockResolvedValue(mockStaff);

    const createdAppointment = {
      id: 'apt-1',
      businessId: 'biz-1',
      customerId: 'cust-1',
      staffId: 'staff-1',
      serviceId: 'srv-1',
      startAt: new Date(Date.now() + 86400000),
      endAt: new Date(Date.now() + 86400000 + 1800000),
      status: AppointmentStatus.CONFIRMED,
      paymentStatus: PaymentStatus.UNPAID,
      priceMinor: BigInt(50000),
      currency: 'INR',
    };

    prisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        appointment: {
          findFirst: jest.fn().mockResolvedValue(null), // No conflict
          create: jest.fn().mockResolvedValue(createdAppointment),
        },
        customer: {
          findFirst: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockResolvedValue({ id: 'cust-1', name: 'Alice', email: 'alice@example.com' }),
        },
      };
      return callback(tx);
    });

    const startAt = new Date(Date.now() + 86400000).toISOString();
    const result = await service.createPublicBooking('luxe-salon', {
      serviceId: 'srv-1',
      staffId: 'staff-1',
      startAt,
      customerName: 'Alice',
      customerEmail: 'alice@example.com',
      customerPhone: '+919876543210',
    });

    expect(result.id).toBe('apt-1');
    expect(result.priceMinor).toEqual(BigInt(50000));
  });

  it('should reject booking with ConflictException when overlapping appointment exists (anti-double booking)', async () => {
    prisma.business.findUnique.mockResolvedValue(mockBusiness);
    prisma.service.findFirst.mockResolvedValue(mockService);
    prisma.staff.findFirst.mockResolvedValue(mockStaff);

    prisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        appointment: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'existing-conflict-apt',
            staffId: 'staff-1',
          }), // Existing conflicting appointment found inside transaction
        },
        customer: {
          findFirst: jest.fn(),
          create: jest.fn(),
        },
      };
      return callback(tx);
    });

    const startAt = new Date(Date.now() + 86400000).toISOString();

    await expect(
      service.createPublicBooking('luxe-salon', {
        serviceId: 'srv-1',
        staffId: 'staff-1',
        startAt,
        customerName: 'Bob',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
