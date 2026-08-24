"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PrismaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const in_memory_db_1 = require("./in-memory-db");
let PrismaService = PrismaService_1 = class PrismaService extends client_1.PrismaClient {
    logger = new common_1.Logger(PrismaService_1.name);
    isDbConnected = false;
    memoryDb = new in_memory_db_1.InMemoryDB();
    constructor() {
        super({
            log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
        });
        this.setupMemoryFallback();
    }
    async onModuleInit() {
        try {
            await this.$connect();
            this.isDbConnected = true;
            this.logger.log('Prisma connected to PostgreSQL database successfully');
        }
        catch (error) {
            this.isDbConnected = false;
            this.logger.warn('⚠️ PostgreSQL is not detected on localhost:5432. Active fallback: Local In-Memory Database (Pre-seeded with Lumina Demo Workspace)');
        }
    }
    async onModuleDestroy() {
        if (this.isDbConnected) {
            await this.$disconnect();
        }
    }
    setupMemoryFallback() {
        const createModelProxy = (collectionName) => ({
            findUnique: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].findUnique(args);
                return this.memoryFindUnique(collectionName, args);
            },
            findFirst: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].findFirst(args);
                return this.memoryFindFirst(collectionName, args);
            },
            findMany: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].findMany(args);
                return this.memoryFindMany(collectionName, args);
            },
            create: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].create(args);
                return this.memoryCreate(collectionName, args);
            },
            createMany: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].createMany(args);
                return this.memoryCreateMany(collectionName, args);
            },
            update: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].update(args);
                return this.memoryUpdate(collectionName, args);
            },
            updateMany: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].updateMany(args);
                return this.memoryUpdateMany(collectionName, args);
            },
            delete: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].delete(args);
                return this.memoryDelete(collectionName, args);
            },
            deleteMany: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].deleteMany(args);
                return this.memoryDeleteMany(collectionName, args);
            },
            count: async (args) => {
                if (this.isDbConnected)
                    return super[collectionName].count(args);
                return this.memoryCount(collectionName, args);
            },
        });
        this.user = createModelProxy('users');
        this.business = createModelProxy('businesses');
        this.businessMembership = createModelProxy('businessMemberships');
        this.staff = createModelProxy('staff');
        this.service = createModelProxy('services');
        this.staffService = createModelProxy('staffServices');
        this.businessHours = createModelProxy('businessHours');
        this.availabilityRule = createModelProxy('availabilityRules');
        this.availabilityException = createModelProxy('availabilityExceptions');
        this.customer = createModelProxy('customers');
        this.appointment = createModelProxy('appointments');
        this.payment = createModelProxy('payments');
        this.notification = createModelProxy('notifications');
        this.auditLog = createModelProxy('users');
    }
    async $transaction(arg, options) {
        if (this.isDbConnected) {
            return super.$transaction(arg, options);
        }
        if (typeof arg === 'function') {
            return arg(this);
        }
        if (Array.isArray(arg)) {
            const results = [];
            for (const p of arg) {
                results.push(await p);
            }
            return results;
        }
        return arg;
    }
    matchWhere(item, where) {
        if (!where)
            return true;
        for (const key of Object.keys(where)) {
            if (key === 'OR' && Array.isArray(where.OR)) {
                const matchesOr = where.OR.some((subWhere) => this.matchWhere(item, subWhere));
                if (!matchesOr)
                    return false;
                continue;
            }
            if (key === 'NOT') {
                if (this.matchWhere(item, where.NOT))
                    return false;
                continue;
            }
            const filter = where[key];
            const val = item[key];
            if (filter && typeof filter === 'object' && !(filter instanceof Date)) {
                if (filter.in && Array.isArray(filter.in)) {
                    if (!filter.in.includes(val))
                        return false;
                }
                if (filter.not !== undefined) {
                    if (val === filter.not)
                        return false;
                }
                if (filter.lt !== undefined) {
                    if (!(new Date(val).getTime() < new Date(filter.lt).getTime()))
                        return false;
                }
                if (filter.gt !== undefined) {
                    if (!(new Date(val).getTime() > new Date(filter.gt).getTime()))
                        return false;
                }
                if (filter.gte !== undefined) {
                    if (!(new Date(val).getTime() >= new Date(filter.gte).getTime()))
                        return false;
                }
                if (filter.lte !== undefined) {
                    if (!(new Date(val).getTime() <= new Date(filter.lte).getTime()))
                        return false;
                }
                if (filter.some !== undefined) {
                    const relations = this.getRelations(item, key);
                    const matched = relations.some((r) => this.matchWhere(r, filter.some));
                    if (!matched)
                        return false;
                }
            }
            else if (filter !== undefined && val !== filter) {
                return false;
            }
        }
        return true;
    }
    attachIncludes(collectionName, item, include) {
        if (!item || !include)
            return item;
        const cloned = { ...item };
        if (include.business) {
            cloned.business = this.memoryDb.businesses.find((b) => b.id === item.businessId) || null;
        }
        if (include.customer) {
            cloned.customer = this.memoryDb.customers.find((c) => c.id === item.customerId) || null;
        }
        if (include.staff) {
            cloned.staff = this.memoryDb.staff.find((s) => s.id === item.staffId) || null;
        }
        if (include.service) {
            cloned.service = this.memoryDb.services.find((s) => s.id === item.serviceId) || null;
        }
        if (include.memberships) {
            cloned.memberships = this.memoryDb.businessMemberships
                .filter((m) => m.userId === item.id)
                .map((m) => ({
                ...m,
                business: this.memoryDb.businesses.find((b) => b.id === m.businessId),
            }));
        }
        if (include.staffServices) {
            cloned.staffServices = this.memoryDb.staffServices
                .filter((ss) => (collectionName === 'staff' ? ss.staffId === item.id : ss.serviceId === item.id))
                .map((ss) => ({
                ...ss,
                service: this.memoryDb.services.find((s) => s.id === ss.serviceId),
                staff: this.memoryDb.staff.find((st) => st.id === ss.staffId),
            }));
        }
        if (include.availabilityRules) {
            cloned.availabilityRules = this.memoryDb.availabilityRules.filter((r) => r.staffId === item.id);
        }
        if (include.availabilityExceptions) {
            cloned.availabilityExceptions = this.memoryDb.availabilityExceptions.filter((e) => e.staffId === item.id || (e.businessId === item.businessId && !e.staffId));
        }
        if (include.businessHours) {
            cloned.businessHours = this.memoryDb.businessHours.filter((bh) => bh.businessId === item.id);
        }
        if (include.payments) {
            cloned.payments = this.memoryDb.payments.filter((p) => p.appointmentId === item.id);
        }
        if (include.appointments) {
            cloned.appointments = this.memoryDb.appointments
                .filter((a) => (collectionName === 'staff' ? a.staffId === item.id : a.customerId === item.id))
                .map((a) => ({
                ...a,
                service: this.memoryDb.services.find((s) => s.id === a.serviceId),
                staff: this.memoryDb.staff.find((st) => st.id === a.staffId),
            }));
        }
        if (include._count) {
            cloned._count = {
                staff: this.memoryDb.staff.filter((s) => s.businessId === item.id && s.status === 'ACTIVE').length,
                services: this.memoryDb.services.filter((s) => s.businessId === item.id && s.status === 'ACTIVE').length,
                appointments: this.memoryDb.appointments.filter((a) => a.businessId === item.id).length,
                customers: this.memoryDb.customers.filter((c) => c.businessId === item.id).length,
            };
        }
        return cloned;
    }
    getRelations(item, key) {
        if (key === 'staffServices') {
            return this.memoryDb.staffServices.filter((ss) => ss.staffId === item.id || ss.serviceId === item.id);
        }
        return [];
    }
    memoryFindUnique(collection, args) {
        const list = this.memoryDb[collection];
        let item;
        if (args.where?.id) {
            item = list.find((i) => i.id === args.where.id);
        }
        else if (args.where?.slug) {
            item = list.find((i) => i.slug === args.where.slug);
        }
        else if (args.where?.authUserId) {
            item = list.find((i) => i.authUserId === args.where.authUserId);
        }
        else {
            item = list.find((i) => this.matchWhere(i, args.where));
        }
        return this.attachIncludes(collection, item, args.include);
    }
    memoryFindFirst(collection, args) {
        const list = this.memoryDb[collection];
        const item = list.find((i) => this.matchWhere(i, args.where));
        return this.attachIncludes(collection, item, args.include);
    }
    memoryFindMany(collection, args) {
        const list = this.memoryDb[collection];
        let filtered = list.filter((i) => this.matchWhere(i, args?.where));
        if (args?.orderBy) {
            const orderKey = Object.keys(args.orderBy)[0];
            const dir = args.orderBy[orderKey] === 'desc' ? -1 : 1;
            filtered.sort((a, b) => {
                if (a[orderKey] > b[orderKey])
                    return dir;
                if (a[orderKey] < b[orderKey])
                    return -dir;
                return 0;
            });
        }
        if (args?.skip !== undefined) {
            filtered = filtered.slice(args.skip);
        }
        if (args?.take !== undefined) {
            filtered = filtered.slice(0, args.take);
        }
        return filtered.map((i) => this.attachIncludes(collection, i, args?.include));
    }
    memoryCreate(collection, args) {
        const list = this.memoryDb[collection];
        const newItem = {
            id: (0, in_memory_db_1.uuidv4)(),
            ...args.data,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        list.push(newItem);
        return this.attachIncludes(collection, newItem, args.include);
    }
    memoryCreateMany(collection, args) {
        const list = this.memoryDb[collection];
        for (const d of args.data) {
            list.push({
                id: (0, in_memory_db_1.uuidv4)(),
                ...d,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }
        return { count: args.data.length };
    }
    memoryUpdate(collection, args) {
        const list = this.memoryDb[collection];
        const item = list.find((i) => i.id === args.where.id);
        if (item) {
            Object.assign(item, args.data, { updatedAt: new Date() });
        }
        return this.attachIncludes(collection, item, args.include);
    }
    memoryUpdateMany(collection, args) {
        const list = this.memoryDb[collection];
        let count = 0;
        for (const item of list) {
            if (this.matchWhere(item, args.where)) {
                Object.assign(item, args.data, { updatedAt: new Date() });
                count++;
            }
        }
        return { count };
    }
    memoryDelete(collection, args) {
        const list = this.memoryDb[collection];
        const idx = list.findIndex((i) => i.id === args.where.id);
        let removed = null;
        if (idx !== -1) {
            removed = list.splice(idx, 1)[0];
        }
        return removed;
    }
    memoryDeleteMany(collection, args) {
        const list = this.memoryDb[collection];
        const remaining = list.filter((i) => !this.matchWhere(i, args?.where));
        const count = list.length - remaining.length;
        this.memoryDb[collection] = remaining;
        return { count };
    }
    memoryCount(collection, args) {
        const list = this.memoryDb[collection];
        return list.filter((i) => this.matchWhere(i, args?.where)).length;
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = PrismaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map