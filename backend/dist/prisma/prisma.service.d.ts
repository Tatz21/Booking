import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
export declare class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger;
    isDbConnected: boolean;
    private readonly memoryDb;
    constructor();
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    private setupMemoryFallback;
    $transaction(arg: any, options?: any): Promise<any>;
    private matchWhere;
    private attachIncludes;
    private getRelations;
    private memoryFindUnique;
    private memoryFindFirst;
    private memoryFindMany;
    private memoryCreate;
    private memoryCreateMany;
    private memoryUpdate;
    private memoryUpdateMany;
    private memoryDelete;
    private memoryDeleteMany;
    private memoryCount;
}
