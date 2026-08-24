import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { InMemoryDB, uuidv4 } from './in-memory-db';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  public isDbConnected = false;
  private readonly memoryDb = new InMemoryDB();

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
    } catch (error) {
      this.isDbConnected = false;
      this.logger.warn(
        '⚠️ PostgreSQL is not detected on localhost:5432. Active fallback: Local In-Memory Database (Pre-seeded with Lumina Demo Workspace)',
      );
    }
  }

  async onModuleDestroy() {
    if (this.isDbConnected) {
      await this.$disconnect();
    }
  }

  private setupMemoryFallback() {
    const createModelProxy = (collectionName: keyof InMemoryDB) => ({
      findUnique: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).findUnique(args);
        return this.memoryFindUnique(collectionName, args);
      },
      findFirst: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).findFirst(args);
        return this.memoryFindFirst(collectionName, args);
      },
      findMany: async (args?: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).findMany(args);
        return this.memoryFindMany(collectionName, args);
      },
      create: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).create(args);
        return this.memoryCreate(collectionName, args);
      },
      createMany: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).createMany(args);
        return this.memoryCreateMany(collectionName, args);
      },
      update: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).update(args);
        return this.memoryUpdate(collectionName, args);
      },
      updateMany: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).updateMany(args);
        return this.memoryUpdateMany(collectionName, args);
      },
      delete: async (args: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).delete(args);
        return this.memoryDelete(collectionName, args);
      },
      deleteMany: async (args?: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).deleteMany(args);
        return this.memoryDeleteMany(collectionName, args);
      },
      count: async (args?: any) => {
        if (this.isDbConnected) return (super[collectionName as any] as any).count(args);
        return this.memoryCount(collectionName, args);
      },
    });

    (this as any).user = createModelProxy('users');
    (this as any).business = createModelProxy('businesses');
    (this as any).businessMembership = createModelProxy('businessMemberships');
    (this as any).staff = createModelProxy('staff');
    (this as any).service = createModelProxy('services');
    (this as any).staffService = createModelProxy('staffServices');
    (this as any).businessHours = createModelProxy('businessHours');
    (this as any).availabilityRule = createModelProxy('availabilityRules');
    (this as any).availabilityException = createModelProxy('availabilityExceptions');
    (this as any).customer = createModelProxy('customers');
    (this as any).appointment = createModelProxy('appointments');
    (this as any).payment = createModelProxy('payments');
    (this as any).notification = createModelProxy('notifications');
    (this as any).auditLog = createModelProxy('users');
  }

  // Override $transaction with proper generic signature
  // @ts-ignore
  async $transaction(arg: any, options?: any): Promise<any> {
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

  private matchWhere(item: any, where?: any): boolean {
    if (!where) return true;
    for (const key of Object.keys(where)) {
      if (key === 'OR' && Array.isArray(where.OR)) {
        const matchesOr = where.OR.some((subWhere: any) => this.matchWhere(item, subWhere));
        if (!matchesOr) return false;
        continue;
      }
      if (key === 'NOT') {
        if (this.matchWhere(item, where.NOT)) return false;
        continue;
      }
      const filter = where[key];
      const val = item[key];

      if (filter && typeof filter === 'object' && !(filter instanceof Date)) {
        if (filter.in && Array.isArray(filter.in)) {
          if (!filter.in.includes(val)) return false;
        }
        if (filter.not !== undefined) {
          if (val === filter.not) return false;
        }
        if (filter.lt !== undefined) {
          if (!(new Date(val).getTime() < new Date(filter.lt).getTime())) return false;
        }
        if (filter.gt !== undefined) {
          if (!(new Date(val).getTime() > new Date(filter.gt).getTime())) return false;
        }
        if (filter.gte !== undefined) {
          if (!(new Date(val).getTime() >= new Date(filter.gte).getTime())) return false;
        }
        if (filter.lte !== undefined) {
          if (!(new Date(val).getTime() <= new Date(filter.lte).getTime())) return false;
        }
        if (filter.some !== undefined) {
          const relations = this.getRelations(item, key);
          const matched = relations.some((r: any) => this.matchWhere(r, filter.some));
          if (!matched) return false;
        }
      } else if (filter !== undefined && val !== filter) {
        return false;
      }
    }
    return true;
  }

  private attachIncludes(collectionName: string, item: any, include?: any): any {
    if (!item || !include) return item;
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
      cloned.availabilityExceptions = this.memoryDb.availabilityExceptions.filter(
        (e) => e.staffId === item.id || (e.businessId === item.businessId && !e.staffId),
      );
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

  private getRelations(item: any, key: string): any[] {
    if (key === 'staffServices') {
      return this.memoryDb.staffServices.filter((ss) => ss.staffId === item.id || ss.serviceId === item.id);
    }
    return [];
  }

  private memoryFindUnique(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    let item: any;
    if (args.where?.id) {
      item = list.find((i) => i.id === args.where.id);
    } else if (args.where?.slug) {
      item = list.find((i) => i.slug === args.where.slug);
    } else if (args.where?.authUserId) {
      item = list.find((i) => i.authUserId === args.where.authUserId);
    } else {
      item = list.find((i) => this.matchWhere(i, args.where));
    }
    return this.attachIncludes(collection as string, item, args.include);
  }

  private memoryFindFirst(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    const item = list.find((i) => this.matchWhere(i, args.where));
    return this.attachIncludes(collection as string, item, args.include);
  }

  private memoryFindMany(collection: keyof InMemoryDB, args?: any) {
    const list = this.memoryDb[collection] as any[];
    let filtered = list.filter((i) => this.matchWhere(i, args?.where));

    if (args?.orderBy) {
      const orderKey = Object.keys(args.orderBy)[0];
      const dir = args.orderBy[orderKey] === 'desc' ? -1 : 1;
      filtered.sort((a, b) => {
        if (a[orderKey] > b[orderKey]) return dir;
        if (a[orderKey] < b[orderKey]) return -dir;
        return 0;
      });
    }

    if (args?.skip !== undefined) {
      filtered = filtered.slice(args.skip);
    }
    if (args?.take !== undefined) {
      filtered = filtered.slice(0, args.take);
    }

    return filtered.map((i) => this.attachIncludes(collection as string, i, args?.include));
  }

  private memoryCreate(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    const newItem = {
      id: uuidv4(),
      ...args.data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    list.push(newItem);
    return this.attachIncludes(collection as string, newItem, args.include);
  }

  private memoryCreateMany(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    for (const d of args.data) {
      list.push({
        id: uuidv4(),
        ...d,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    return { count: args.data.length };
  }

  private memoryUpdate(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    const item = list.find((i) => i.id === args.where.id);
    if (item) {
      Object.assign(item, args.data, { updatedAt: new Date() });
    }
    return this.attachIncludes(collection as string, item, args.include);
  }

  private memoryUpdateMany(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    let count = 0;
    for (const item of list) {
      if (this.matchWhere(item, args.where)) {
        Object.assign(item, args.data, { updatedAt: new Date() });
        count++;
      }
    }
    return { count };
  }

  private memoryDelete(collection: keyof InMemoryDB, args: any) {
    const list = this.memoryDb[collection] as any[];
    const idx = list.findIndex((i) => i.id === args.where.id);
    let removed = null;
    if (idx !== -1) {
      removed = list.splice(idx, 1)[0];
    }
    return removed;
  }

  private memoryDeleteMany(collection: keyof InMemoryDB, args?: any) {
    const list = this.memoryDb[collection] as any[];
    const remaining = list.filter((i) => !this.matchWhere(i, args?.where));
    const count = list.length - remaining.length;
    (this.memoryDb as any)[collection] = remaining;
    return { count };
  }

  private memoryCount(collection: keyof InMemoryDB, args?: any) {
    const list = this.memoryDb[collection] as any[];
    return list.filter((i) => this.matchWhere(i, args?.where)).length;
  }
}
