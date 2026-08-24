"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AllExceptionsFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
let AllExceptionsFilter = AllExceptionsFilter_1 = class AllExceptionsFilter {
    logger = new common_1.Logger(AllExceptionsFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let code = 'INTERNAL_SERVER_ERROR';
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();
            if (typeof res === 'object' && res !== null) {
                message = res.message || res;
                code = res.error || exception.name;
            }
            else {
                message = res;
                code = exception.name;
            }
        }
        else if (exception && typeof exception === 'object' && 'code' in exception) {
            const prismaCode = exception.code;
            if (prismaCode === 'P2002') {
                status = common_1.HttpStatus.CONFLICT;
                message = `Unique constraint violation on ${exception.meta?.target || 'field'}`;
                code = 'CONFLICT';
            }
            else if (prismaCode === 'P2025') {
                status = common_1.HttpStatus.NOT_FOUND;
                message = 'Requested record was not found';
                code = 'NOT_FOUND';
            }
            else if (prismaCode === 'P2003') {
                status = common_1.HttpStatus.BAD_REQUEST;
                message = 'Foreign key constraint failure';
                code = 'FOREIGN_KEY_VIOLATION';
            }
            else {
                this.logger.error(`Database error: ${exception.message}`, exception.stack);
            }
        }
        else {
            this.logger.error(`Unhandled exception: ${exception}`, exception?.stack);
        }
        response.status(status).json({
            success: false,
            statusCode: status,
            code,
            message,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = AllExceptionsFilter_1 = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
//# sourceMappingURL=all-exceptions.filter.js.map