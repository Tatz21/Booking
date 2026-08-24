declare const _default: () => {
    port: number;
    nodeEnv: string;
    apiPrefix: string;
    corsOrigins: string[];
    database: {
        url: string | undefined;
    };
    supabase: {
        url: string | undefined;
        anonKey: string | undefined;
        serviceRoleKey: string | undefined;
        jwtSecret: string | undefined;
    };
    razorpay: {
        keyId: string | undefined;
        keySecret: string | undefined;
        webhookSecret: string | undefined;
    };
    resend: {
        apiKey: string | undefined;
        emailFrom: string;
    };
    r2: {
        accountId: string | undefined;
        accessKey: string | undefined;
        secretKey: string | undefined;
        bucket: string | undefined;
        publicUrl: string | undefined;
    };
    sentry: {
        dsn: string | undefined;
    };
};
export default _default;
