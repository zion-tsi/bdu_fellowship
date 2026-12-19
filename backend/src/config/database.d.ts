import { PrismaClient } from "../../generated/prisma";
declare const prisma: PrismaClient<import("../../generated/prisma").Prisma.PrismaClientOptions, never, import("../../generated/prisma/runtime/library").DefaultArgs>;
export declare const connectDatabase: () => Promise<void>;
export declare const disconnectDatabase: () => Promise<void>;
export default prisma;
//# sourceMappingURL=database.d.ts.map