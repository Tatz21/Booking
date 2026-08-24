import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ExceptionType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class DayTimeWindowDto {
  @ApiProperty({ example: 1, description: '0 = Sunday, 1 = Monday, ... 6 = Saturday' })
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ example: '09:00', description: 'HH:mm format' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'startTime must be in HH:mm format' })
  startTime: string;

  @ApiProperty({ example: '18:00', description: 'HH:mm format' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'endTime must be in HH:mm format' })
  endTime: string;
}

export class SetBusinessHoursDto {
  @ApiProperty({ type: [DayTimeWindowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DayTimeWindowDto)
  windows: DayTimeWindowDto[];
}

export class SetStaffAvailabilityRulesDto {
  @ApiProperty({ type: [DayTimeWindowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DayTimeWindowDto)
  rules: DayTimeWindowDto[];
}

export class CreateExceptionDto {
  @ApiPropertyOptional({ example: 'staff-uuid-optional', description: 'Null for entire business closure' })
  @IsOptional()
  @IsUUID('all')
  staffId?: string;

  @ApiProperty({ example: '2026-09-15', description: 'YYYY-MM-DD' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ example: '12:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  startTime?: string;

  @ApiPropertyOptional({ example: '16:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  endTime?: string;

  @ApiProperty({ enum: ExceptionType, default: ExceptionType.BUSINESS_CLOSURE })
  @IsEnum(ExceptionType)
  type: ExceptionType;

  @ApiPropertyOptional({ example: 'National Holiday' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class QueryPublicAvailabilityDto {
  @ApiProperty({ example: '2026-09-15', description: 'Date in YYYY-MM-DD' })
  @IsNotEmpty()
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'service-uuid' })
  @IsNotEmpty()
  @IsUUID('all')
  serviceId: string;

  @ApiPropertyOptional({ example: 'staff-uuid' })
  @IsOptional()
  @IsUUID('all')
  staffId?: string;
}
