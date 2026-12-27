import { Fulfillment } from "../../generated/prisma/enums";
import { OrderItem } from "../../order-item/models/order-item.model";
export interface Order {
    id: string;
    status: string;
    fulfillment: string;
    address: string | null;
    notes: string | null;
    paymentMethod: string;
    total: number;
    createdAt: Date;
    items: OrderItem[]
}