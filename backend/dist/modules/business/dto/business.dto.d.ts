export declare class CreateBusinessDto {
    name: string;
    slug: string;
    businessType: string;
    description?: string;
    timezone?: string;
    currency?: string;
}
export declare class UpdateBusinessDto {
    name?: string;
    businessType?: string;
    description?: string;
    timezone?: string;
    currency?: string;
}
