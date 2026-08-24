"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryDB = exports.uuidv4 = void 0;
const crypto = __importStar(require("crypto"));
const uuidv4 = () => crypto.randomUUID();
exports.uuidv4 = uuidv4;
class InMemoryDB {
    isConnected = false;
    users = [];
    businesses = [];
    businessMemberships = [];
    staff = [];
    services = [];
    staffServices = [];
    businessHours = [];
    availabilityRules = [];
    availabilityExceptions = [];
    customers = [];
    appointments = [];
    payments = [];
    notifications = [];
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
        this.users.push({
            id: demoUserId,
            authUserId: 'demo-user-1',
            email: 'owner@luminalounge.com',
            phone: '+919876543210',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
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
        this.businessMemberships.push({
            id: (0, exports.uuidv4)(),
            businessId: demoBizId,
            userId: demoUserId,
            role: 'BUSINESS_OWNER',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        this.staff.push({
            id: staff1Id,
            businessId: demoBizId,
            name: 'Alexander Wright',
            email: 'alexander@lumina.com',
            phone: '+919876543211',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        }, {
            id: staff2Id,
            businessId: demoBizId,
            name: 'Elena Rostova',
            email: 'elena@lumina.com',
            phone: '+919876543212',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        this.services.push({
            id: srv1Id,
            businessId: demoBizId,
            name: 'Executive Haircut & Styling',
            description: 'Precision haircut with organic wash, scalp massage, and bespoke styling.',
            durationMinutes: 30,
            priceMinor: BigInt(50000),
            currency: 'INR',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        }, {
            id: srv2Id,
            businessId: demoBizId,
            name: 'Beard Sculpting & Hot Towel',
            description: 'Traditional straight-razor shave, hot towel treatment, and botanical beard oils.',
            durationMinutes: 25,
            priceMinor: BigInt(35000),
            currency: 'INR',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        }, {
            id: srv3Id,
            businessId: demoBizId,
            name: 'Complete Luxury Grooming Package',
            description: 'Full signature haircut, beard grooming, facial massage, and styling.',
            durationMinutes: 60,
            priceMinor: BigInt(100000),
            currency: 'INR',
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        this.staffServices.push({ staffId: staff1Id, serviceId: srv1Id, createdAt: new Date() }, { staffId: staff1Id, serviceId: srv2Id, createdAt: new Date() }, { staffId: staff1Id, serviceId: srv3Id, createdAt: new Date() }, { staffId: staff2Id, serviceId: srv1Id, createdAt: new Date() }, { staffId: staff2Id, serviceId: srv2Id, createdAt: new Date() }, { staffId: staff2Id, serviceId: srv3Id, createdAt: new Date() });
        for (let day = 1; day <= 6; day++) {
            this.businessHours.push({
                id: (0, exports.uuidv4)(),
                businessId: demoBizId,
                dayOfWeek: day,
                startTime: '09:00',
                endTime: '18:00',
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            this.availabilityRules.push({
                id: (0, exports.uuidv4)(),
                staffId: staff1Id,
                dayOfWeek: day,
                startTime: '09:00',
                endTime: '18:00',
                createdAt: new Date(),
                updatedAt: new Date(),
            }, {
                id: (0, exports.uuidv4)(),
                staffId: staff2Id,
                dayOfWeek: day,
                startTime: '09:00',
                endTime: '18:00',
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }
        const cust1Id = (0, exports.uuidv4)();
        const cust2Id = (0, exports.uuidv4)();
        this.customers.push({
            id: cust1Id,
            businessId: demoBizId,
            name: 'Julian Hayes',
            email: 'julian@example.com',
            phone: '+919812345678',
            createdAt: new Date(),
            updatedAt: new Date(),
        }, {
            id: cust2Id,
            businessId: demoBizId,
            name: 'Sophia Sterling',
            email: 'sophia@example.com',
            phone: '+919823456789',
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        const now = new Date();
        const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 10, 0, 0));
        const todayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 10, 30, 0));
        this.appointments.push({
            id: (0, exports.uuidv4)(),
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
        }, {
            id: (0, exports.uuidv4)(),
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
        });
    }
}
exports.InMemoryDB = InMemoryDB;
//# sourceMappingURL=in-memory-db.js.map