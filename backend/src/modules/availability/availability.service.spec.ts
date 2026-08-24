import { Test, TestingModule } from '@nestjs/testing';
import { AvailabilityService } from './availability.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('AvailabilityService', () => {
  let service: AvailabilityService;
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
    priceMinor: BigInt(50000),
    currency: 'INR',
    status: 'ACTIVE',
  };

  const mockStaff = {
    id: 'staff-1',
    businessId: 'biz-1',
    name: 'John Barber',
    status: 'ACTIVE',
    staffServices: [{ serviceId: 'srv-1' }],
    availabilityRules: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '12:00' }, // Monday 9am - 12pm
    ],
    availabilityExceptions: [],
    appointments: [
      {
        startAt: new Date(Date.UTC(2026, 8, 14, 9, 30, 0)), // 2026-09-14 09:30 UTC
        endAt: new Date(Date.UTC(2026, 8, 14, 10, 0, 0)),
        status: 'CONFIRMED',
      },
    ],
  };

  beforeEach(async () => {
    prisma = {
      business: { findUnique: jest.fn() },
      service: { findFirst: jest.fn() },
      staff: { findFirst: jest.fn(), findMany: jest.fn() },
      businessHours: { findMany: jest.fn() },
      availabilityException: { findFirst: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AvailabilityService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AvailabilityService>(AvailabilityService);
  });

  it('should calculate available slots excluding already booked appointments', async () => {
    prisma.business.findUnique.mockResolvedValue(mockBusiness);
    prisma.service.findFirst.mockResolvedValue(mockService);
    prisma.staff.findFirst.mockResolvedValue(mockStaff);
    prisma.staff.findMany.mockResolvedValue([mockStaff]);
    prisma.availabilityException.findFirst.mockResolvedValue(null);
    prisma.businessHours.findMany.mockResolvedValue([
      { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
    ]);

    // Monday 2026-09-14
    const result = await service.getPublicAvailability('luxe-salon', {
      date: '2026-09-14',
      serviceId: 'srv-1',
      staffId: 'staff-1',
    });

    expect(result.slots.length).toBeGreaterThan(0);

    // 09:30 slot should be excluded because an appointment exists from 09:30 to 10:00
    const slot0930 = result.slots.find((s) => s.startTimeFormatted === '09:30');
    expect(slot0930).toBeUndefined();

    // 09:00 slot should be available
    const slot0900 = result.slots.find((s) => s.startTimeFormatted === '09:00');
    expect(slot0900).toBeDefined();

    // 10:00 slot should be available
    const slot1000 = result.slots.find((s) => s.startTimeFormatted === '10:00');
    expect(slot1000).toBeDefined();
  });

  it('should return empty slots if business is closed', async () => {
    prisma.business.findUnique.mockResolvedValue(mockBusiness);
    prisma.service.findFirst.mockResolvedValue(mockService);
    prisma.staff.findFirst.mockResolvedValue(mockStaff);
    prisma.staff.findMany.mockResolvedValue([mockStaff]);
    prisma.availabilityException.findFirst.mockResolvedValue({
      type: 'BUSINESS_CLOSURE',
      startTime: null,
    });

    const result = await service.getPublicAvailability('luxe-salon', {
      date: '2026-09-14',
      serviceId: 'srv-1',
    });

    expect(result.slots).toHaveLength(0);
  });

  it('should throw NotFoundException if business slug is invalid', async () => {
    prisma.business.findUnique.mockResolvedValue(null);

    await expect(
      service.getPublicAvailability('unknown-slug', {
        date: '2026-09-14',
        serviceId: 'srv-1',
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
