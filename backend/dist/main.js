"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const all_exceptions_filter_1 = require("./common/filters/all-exceptions.filter");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        rawBody: true,
    });
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('port', 3000);
    const apiPrefix = configService.get('apiPrefix', 'api/v1');
    const corsOrigins = configService.get('corsOrigins', ['*']);
    app.setGlobalPrefix(apiPrefix);
    app.enableCors({
        origin: corsOrigins.length === 1 && corsOrigins[0] === '*' ? true : corsOrigins,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.useGlobalFilters(new all_exceptions_filter_1.AllExceptionsFilter());
    app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor());
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Appointment Booking Platform API')
        .setDescription('Production-grade REST API for Multi-Tenant Appointment Booking SaaS Platform. Supports businesses (barbers, salons, clinics, consultants) with multi-tenant isolation, atomic booking engine, PostgreSQL concurrency protection, Supabase auth, and Razorpay payments.')
        .setVersion('1.0.0')
        .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter your Supabase Auth access token',
        in: 'header',
    }, 'JWT')
        .addTag('Auth', 'User profile and session identity')
        .addTag('Business', 'Business tenant profile and catalog')
        .addTag('Staff', 'Staff management and service assignment')
        .addTag('Services', 'Service catalog and pricing')
        .addTag('Availability', 'Business hours, staff schedules, exceptions, and slot calculation')
        .addTag('Appointments', 'Atomic appointment booking and management')
        .addTag('Customers', 'Customer directory')
        .addTag('Payments', 'Razorpay orders and payment verification')
        .addTag('Webhooks', 'External webhook receivers')
        .addTag('Admin', 'Platform administration')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    await app.listen(port);
    logger.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
    logger.log(`📚 Swagger API Documentation available at: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map