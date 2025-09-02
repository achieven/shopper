export declare const COUCHBASE_CONFIG: {
    connectionString: string;
    username: string;
    password: string;
    bucketName: string;
    scopeName: string;
};
export declare const DATABASE_CONFIG: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
};
export declare const REDIS_CONFIG: {
    host: string;
    port: number;
};
export declare const AWS_CONFIG: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint: string;
};
export declare const SQS_CONFIG: {
    queueUrl: string;
    region: string;
};
export declare const KAFKA_CONFIG: {
    host: string;
    port: number;
    topics: {
        requestReceived: string;
        invoiceGenerated: string;
        paymentProcessed: string;
        shippingCreated: string;
        orderCompleted: string;
        deadLetter: string;
    };
};
export declare const STRIPE_CONFIG: {
    secretKey: string;
    publishableKey: string;
};
export declare const EMAIL_CONFIG: {
    from: string;
    smtp: {
        host: string;
        port: number;
        secure: boolean;
        auth: {
            user: string;
            pass: string;
        };
    };
};
export declare const SHIPPING_CONFIG: {
    apiKey: string;
    baseUrl: string;
};
