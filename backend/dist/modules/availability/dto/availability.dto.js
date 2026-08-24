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
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryPublicAvailabilityDto = exports.CreateExceptionDto = exports.SetStaffAvailabilityRulesDto = exports.SetBusinessHoursDto = exports.DayTimeWindowDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class DayTimeWindowDto {
    dayOfWeek;
    startTime;
    endTime;
}
exports.DayTimeWindowDto = DayTimeWindowDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: '0 = Sunday, 1 = Monday, ... 6 = Saturday' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(6),
    __metadata("design:type", Number)
], DayTimeWindowDto.prototype, "dayOfWeek", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '09:00', description: 'HH:mm format' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'startTime must be in HH:mm format' }),
    __metadata("design:type", String)
], DayTimeWindowDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '18:00', description: 'HH:mm format' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'endTime must be in HH:mm format' }),
    __metadata("design:type", String)
], DayTimeWindowDto.prototype, "endTime", void 0);
class SetBusinessHoursDto {
    windows;
}
exports.SetBusinessHoursDto = SetBusinessHoursDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [DayTimeWindowDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => DayTimeWindowDto),
    __metadata("design:type", Array)
], SetBusinessHoursDto.prototype, "windows", void 0);
class SetStaffAvailabilityRulesDto {
    rules;
}
exports.SetStaffAvailabilityRulesDto = SetStaffAvailabilityRulesDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [DayTimeWindowDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => DayTimeWindowDto),
    __metadata("design:type", Array)
], SetStaffAvailabilityRulesDto.prototype, "rules", void 0);
class CreateExceptionDto {
    staffId;
    date;
    startTime;
    endTime;
    type;
    reason;
}
exports.CreateExceptionDto = CreateExceptionDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'staff-uuid-optional', description: 'Null for entire business closure' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('all'),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "staffId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-09-15', description: 'YYYY-MM-DD' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '12:00' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '16:00' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ExceptionType, default: client_1.ExceptionType.BUSINESS_CLOSURE }),
    (0, class_validator_1.IsEnum)(client_1.ExceptionType),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'National Holiday' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExceptionDto.prototype, "reason", void 0);
class QueryPublicAvailabilityDto {
    date;
    serviceId;
    staffId;
}
exports.QueryPublicAvailabilityDto = QueryPublicAvailabilityDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-09-15', description: 'Date in YYYY-MM-DD' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryPublicAvailabilityDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'service-uuid' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)('all'),
    __metadata("design:type", String)
], QueryPublicAvailabilityDto.prototype, "serviceId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'staff-uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('all'),
    __metadata("design:type", String)
], QueryPublicAvailabilityDto.prototype, "staffId", void 0);
//# sourceMappingURL=availability.dto.js.map