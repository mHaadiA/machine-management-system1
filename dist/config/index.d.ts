export declare const config: {
    port: number;
    nodeEnv: string;
    database: {
        host: string;
        port: number;
        user: string;
        password: string;
        name: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
    };
    bcrypt: {
        saltRounds: number;
    };
    cors: {
        origin: string;
        credentials: boolean;
    };
    upload: {
        maxFileSize: number;
        allowedTypes: string[];
    };
    logging: {
        level: string;
        file: string;
    };
};
//# sourceMappingURL=index.d.ts.map