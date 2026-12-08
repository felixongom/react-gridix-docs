export declare const departments: readonly ["Engineering", "Design", "Sales", "Support"];
export declare const statuses: readonly ["active", "pending", "inactive"];
export type Department = (typeof departments)[number];
export type Status = (typeof statuses)[number];
export interface Employee {
    id: number;
    name: string;
    email: string;
    department: Department;
    salary: number;
    rating: number;
    progress: number;
    status: Status;
    joined: string;
}
export declare const money: Intl.NumberFormat;
/** Deterministic sample data, so the demos look the same on every load. */
export declare function makeEmployees(count: number): Employee[];
