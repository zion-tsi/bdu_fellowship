export declare const loginUser: (identifier: string, password: string, deviceId?: string) => Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string | null;
        phone: string | null;
        accountStatus: "ACTIVE";
        student: {
            id: string;
            userId: string;
            studentNumber: string;
            firstName: string;
            middleName: string | null;
            lastName: string;
            gender: import("../../../generated/prisma").$Enums.Gender | null;
            dateOfBirth: Date | null;
            status: import("../../../generated/prisma").$Enums.StudentStatus;
            createdAt: Date;
            updatedAt: Date;
        } | null;
    };
} | null>;
export declare const refreshUserToken: (oldToken: string) => Promise<{
    accessToken: string;
    refreshToken: string;
} | null>;
export declare const logoutUser: (refreshToken: string) => Promise<void>;
export declare const getAuthenticatedUser: (userId: string) => Promise<{
    accountStatus: import("../../../generated/prisma").$Enums.UserAccountStatus;
    email: string | null;
    id: string;
    phone: string | null;
    roleAssignments: ({
        batch: {
            id: string;
            campusId: string;
            name: string;
            sortOrder: number;
            isActive: boolean;
        } | null;
        campus: {
            id: string;
            universityId: string;
            name: string;
            code: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        role: {
            id: string;
            name: string;
            description: string | null;
            isSystem: boolean;
        };
        team: {
            id: string;
            campusId: string;
            name: string;
            description: string | null;
            status: import("../../../generated/prisma").$Enums.TeamStatus;
            createdAt: Date;
            dissolvedAt: Date | null;
        } | null;
    } & {
        id: string;
        userId: string;
        roleId: string;
        scopeType: import("../../../generated/prisma").$Enums.RoleScopeType;
        campusId: string | null;
        batchId: string | null;
        teamId: string | null;
        grantedById: string | null;
        grantedAt: Date;
        revokedAt: Date | null;
    })[];
    student: {
        id: string;
        userId: string;
        studentNumber: string;
        firstName: string;
        middleName: string | null;
        lastName: string;
        gender: import("../../../generated/prisma").$Enums.Gender | null;
        dateOfBirth: Date | null;
        status: import("../../../generated/prisma").$Enums.StudentStatus;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} | null>;
//# sourceMappingURL=auth.service.d.ts.map