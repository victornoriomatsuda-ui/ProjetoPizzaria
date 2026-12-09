export interface User{
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STAFF";
    CreatedAt: string;
}
export interface AuthResponse{
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STAFF";
    token: string;
}

export interface Category{
    id: string;
    name: string;
    createdAt: string;
}

export interface Product{
    id: string;
    name: string;
    price: number;
    description: string;
    banner: string;
    disabled: boolean;
    category_id: string;
    createdAt: string;
}

export interface Items{
    id:string;
    amount: number;
    product:{
    id: string;
    name: string;
    price: number;
    description: string;
    banner: string;
    }
}

export interface Order{
    id: string;
    table: number;
    status: boolean;
    draft:boolean;
    createdAt: string;
    paymentStatus?: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
    paymentMethod?: "PIX" | "CARD" | "CASH" | "CHECKOUT" | null;
    items?: Items[];
}