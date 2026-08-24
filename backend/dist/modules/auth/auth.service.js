"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const supabase_js_1 = require("@supabase/supabase-js");
const jwt = __importStar(require("jsonwebtoken"));
const prisma_service_1 = require("../../prisma/prisma.service");
let AuthService = AuthService_1 = class AuthService {
    configService;
    prisma;
    logger = new common_1.Logger(AuthService_1.name);
    supabase = null;
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        const supabaseUrl = this.configService.get('supabase.url');
        const supabaseKey = this.configService.get('supabase.serviceRoleKey') || this.configService.get('supabase.anonKey');
        if (supabaseUrl && supabaseKey && !supabaseUrl.includes('placeholder') && !supabaseUrl.includes('your-project')) {
            this.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
        }
    }
    async validateToken(token, requestedBusinessId) {
        let authUserId;
        let email = null;
        let phone = null;
        const jwtSecret = this.configService.get('supabase.jwtSecret');
        if (this.supabase) {
            const { data, error } = await this.supabase.auth.getUser(token);
            if (error || !data?.user) {
                throw new common_1.UnauthorizedException('Invalid or expired authentication token');
            }
            authUserId = data.user.id;
            email = data.user.email || null;
            phone = data.user.phone || null;
        }
        else if (jwtSecret && jwtSecret !== 'your-supabase-jwt-secret') {
            try {
                const decoded = jwt.verify(token, jwtSecret);
                authUserId = decoded.sub;
                email = decoded.email || null;
                phone = decoded.phone || null;
            }
            catch (err) {
                throw new common_1.UnauthorizedException('Invalid JWT signature');
            }
        }
        else {
            try {
                const decoded = jwt.decode(token);
                if (decoded && decoded.sub) {
                    authUserId = decoded.sub;
                    email = decoded.email || null;
                    phone = decoded.phone || null;
                }
                else {
                    authUserId = token;
                }
            }
            catch {
                authUserId = token;
            }
        }
        if (!authUserId) {
            throw new common_1.UnauthorizedException('Could not resolve user identity from token');
        }
        let user = await this.prisma.user.findUnique({
            where: { authUserId },
            include: {
                memberships: {
                    where: { status: 'ACTIVE' },
                    include: { business: true },
                },
            },
        });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    authUserId,
                    email,
                    phone,
                },
                include: {
                    memberships: {
                        where: { status: 'ACTIVE' },
                        include: { business: true },
                    },
                },
            });
        }
        let activeMembership = user.memberships[0];
        if (requestedBusinessId) {
            const requested = user.memberships.find((m) => m.businessId === requestedBusinessId);
            if (requested) {
                activeMembership = requested;
            }
        }
        return {
            id: user.id,
            authUserId: user.authUserId,
            email: user.email,
            phone: user.phone,
            businessId: activeMembership?.businessId,
            role: activeMembership?.role,
        };
    }
    async getMe(user) {
        const dbUser = await this.prisma.user.findUnique({
            where: { id: user.id },
            include: {
                memberships: {
                    where: { status: 'ACTIVE' },
                    include: {
                        business: true,
                    },
                },
            },
        });
        if (!dbUser) {
            throw new common_1.UnauthorizedException('User record not found');
        }
        return {
            id: dbUser.id,
            authUserId: dbUser.authUserId,
            email: dbUser.email,
            phone: dbUser.phone,
            memberships: dbUser.memberships.map((m) => ({
                id: m.id,
                businessId: m.businessId,
                businessName: m.business.name,
                businessSlug: m.business.slug,
                role: m.role,
                status: m.status,
            })),
            activeBusinessId: user.businessId,
            activeRole: user.role,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map