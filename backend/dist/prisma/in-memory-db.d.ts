export declare const uuidv4: () => `${string}-${string}-${string}-${string}-${string}`;
export declare class InMemoryDB {
    isConnected: boolean;
    users: any[];
    businesses: any[];
    businessMemberships: any[];
    staff: any[];
    services: any[];
    staffServices: any[];
    businessHours: any[];
    availabilityRules: any[];
    availabilityExceptions: any[];
    customers: any[];
    appointments: any[];
    payments: any[];
    notifications: any[];
    constructor();
    seedDemoData(): void;
}
