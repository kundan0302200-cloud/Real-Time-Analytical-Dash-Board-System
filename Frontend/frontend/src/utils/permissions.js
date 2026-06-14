export const ROLES = {
    USER: 1,
    MANAGER: 2,
    ADMIN: 3,
};

export const FEATURES = {
    DASHBOARD: "dashboard",
    ANALYTICS: "analytics",
    USERS: "users",
    TASKS: "tasks",
    LOGS: "logs",
    CONFIG: "config",
    ALERTS: "alerts",
};

export const FEATURE_ACCESS = {
    [FEATURES.DASHBOARD]: [ROLES.USER, ROLES.MANAGER, ROLES.ADMIN],
    [FEATURES.ANALYTICS]: [ROLES.MANAGER, ROLES.ADMIN],
    [FEATURES.USERS]: [ROLES.ADMIN],
    [FEATURES.TASKS]: [ROLES.USER, ROLES.MANAGER, ROLES.ADMIN],
    [FEATURES.LOGS]: [ROLES.MANAGER, ROLES.ADMIN],
    [FEATURES.CONFIG]: [ROLES.ADMIN],
    [FEATURES.ALERTS]: [ROLES.MANAGER, ROLES.ADMIN],
};

export function canAccessFeature(role, feature) {
    return FEATURE_ACCESS[feature]?.includes(Number(role)) || false;
}
