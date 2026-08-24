import { CustomersService } from './customers.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    findAll(businessId: string, query: PaginationDto): Promise<{
        items: ({
            _count: {
                appointments: number;
            };
        } & {
            id: string;
            email: string | null;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            businessId: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(businessId: string, id: string): Promise<{
        appointments: ({
            staff: {
                id: string;
                name: string;
            };
            service: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            businessId: string;
            currency: string;
            priceMinor: bigint;
            staffId: string;
            serviceId: string;
            customerId: string;
            startAt: Date;
            endAt: Date;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            customerNotes: string | null;
        })[];
    } & {
        id: string;
        email: string | null;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        businessId: string;
    }>;
}
