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
            businessId: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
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
            businessId: string;
            currency: string;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            createdAt: Date;
            updatedAt: Date;
            priceMinor: bigint;
            customerId: string;
            staffId: string;
            serviceId: string;
            startAt: Date;
            endAt: Date;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            customerNotes: string | null;
        })[];
    } & {
        id: string;
        email: string | null;
        phone: string | null;
        businessId: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
