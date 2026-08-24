import * as crypto from 'crypto';

export const uuidv4 = () => crypto.randomUUID();

export class InMemoryDB {
  public isConnected = false;

  public users: any[] = [];
  public businesses: any[] = [];
  public businessMemberships: any[] = [];
  public staff: any[] = [];
  public services: any[] = [];
  public staffServices: any[] = [];
  public businessHours: any[] = [];
  public availabilityRules: any[] = [];
  public availabilityExceptions: any[] = [];
  public customers: any[] = [];
  public appointments: any[] = [];
  public payments: any[] = [];
  public notifications: any[] = [];

  constructor() {
    this.seedDemoData();
  }

  seedDemoData() {
    const demoUserId = 'a1111111-1111-4111-8111-111111111111';
    const demoBizId = 'b2222222-2222-4222-8222-222222222222';
    const staff1Id = 'c3333333-3333-4333-8333-333333333333';
    const staff2Id = 'd4444444-4444-4444-8444-444444444444';
    const srv1Id = 'e5555555-5555-4555-8555-555555555555';
    const srv2Id = 'f6666666-6666-4666-8666-666666666666';
    const srv3Id = 'a7777777-7777-4777-8777-777777777777';

    // 1. User
    this.users.push({
      id: demoUserId,
      authUserId: 'demo-user-1',
      email: 'owner@luminalounge.com',
      phone: '+919876543210',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 2. Business
    this.businesses.push({
      id: demoBizId,
      name: 'Lumina Grooming Studio',
      slug: 'lumina-studio',
      businessType: 'Barber / Salon',
      description: 'Sophisticated modern hair styling, beard grooming, and wellness treatments.',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 3. Membership
    this.businessMemberships.push({
      id: uuidv4(),
      businessId: demoBizId,
      userId: demoUserId,
      role: 'BUSINESS_OWNER',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 4. Staff
    this.staff.push(
      {
        id: staff1Id,
        businessId: demoBizId,
        name: 'Alexander Wright',
        email: 'alexander@lumina.com',
        phone: '+919876543211',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: staff2Id,
        businessId: demoBizId,
        name: 'Elena Rostova',
        email: 'elena@lumina.com',
        phone: '+919876543212',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    );

    // 5. Services
    this.services.push(
      {
        id: srv1Id,
        businessId: demoBizId,
        name: 'Executive Haircut & Styling',
        description: 'Precision haircut with organic wash, scalp massage, and bespoke styling.',
        durationMinutes: 30,
        priceMinor: BigInt(50000), // ₹500
        currency: 'INR',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: srv2Id,
        businessId: demoBizId,
        name: 'Beard Sculpting & Hot Towel',
        description: 'Traditional straight-razor shave, hot towel treatment, and botanical beard oils.',
        durationMinutes: 25,
        priceMinor: BigInt(35000), // ₹350
        currency: 'INR',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: srv3Id,
        businessId: demoBizId,
        name: 'Complete Luxury Grooming Package',
        description: 'Full signature haircut, beard grooming, facial massage, and styling.',
        durationMinutes: 60,
        priceMinor: BigInt(100000), // ₹1,000
        currency: 'INR',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    );

    // 6. Staff Services
    this.staffServices.push(
      { staffId: staff1Id, serviceId: srv1Id, createdAt: new Date() },
      { staffId: staff1Id, serviceId: srv2Id, createdAt: new Date() },
      { staffId: staff1Id, serviceId: srv3Id, createdAt: new Date() },
      { staffId: staff2Id, serviceId: srv1Id, createdAt: new Date() },
      { staffId: staff2Id, serviceId: srv2Id, createdAt: new Date() },
      { staffId: staff2Id, serviceId: srv3Id, createdAt: new Date() },
    );

    // 7. Business Hours (Mon - Sat 09:00 to 18:00)
    for (let day = 1; day <= 6; day++) {
      this.businessHours.push({
        id: uuidv4(),
        businessId: demoBizId,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '18:00',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      this.availabilityRules.push(
        {
          id: uuidv4(),
          staffId: staff1Id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: uuidv4(),
          staffId: staff2Id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      );
    }

    // 8. Demo Customers & Appointments
    const cust1Id = uuidv4();
    const cust2Id = uuidv4();
    this.customers.push(
      {
        id: cust1Id,
        businessId: demoBizId,
        name: 'Julian Hayes',
        email: 'julian@example.com',
        phone: '+919812345678',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: cust2Id,
        businessId: demoBizId,
        name: 'Sophia Sterling',
        email: 'sophia@example.com',
        phone: '+919823456789',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    );

    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 10, 0, 0));
    const todayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 10, 30, 0));

    this.appointments.push(
      {
        id: uuidv4(),
        businessId: demoBizId,
        customerId: cust1Id,
        staffId: staff1Id,
        serviceId: srv1Id,
        startAt: todayStart,
        endAt: todayEnd,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        priceMinor: BigInt(50000),
        currency: 'INR',
        customerNotes: 'Prefers classic side part',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        businessId: demoBizId,
        customerId: cust2Id,
        staffId: staff2Id,
        serviceId: srv2Id,
        startAt: new Date(todayStart.getTime() + 2 * 60 * 60 * 1000),
        endAt: new Date(todayEnd.getTime() + 2 * 60 * 60 * 1000),
        status: 'CONFIRMED',
        paymentStatus: 'UNPAID',
        priceMinor: BigInt(35000),
        currency: 'INR',
        customerNotes: 'Skin sensitive',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    );
  }
}
