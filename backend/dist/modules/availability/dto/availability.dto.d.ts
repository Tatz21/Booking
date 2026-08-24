import { ExceptionType } from '@prisma/client';
export declare class DayTimeWindowDto {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}
export declare class SetBusinessHoursDto {
    windows: DayTimeWindowDto[];
}
export declare class SetStaffAvailabilityRulesDto {
    rules: DayTimeWindowDto[];
}
export declare class CreateExceptionDto {
    staffId?: string;
    date: string;
    startTime?: string;
    endTime?: string;
    type: ExceptionType;
    reason?: string;
}
export declare class QueryPublicAvailabilityDto {
    date: string;
    serviceId: string;
    staffId?: string;
}
