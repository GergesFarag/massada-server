import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Lang } from '../common/lang';
import { Order } from './models/order.model';
import { OrderStatus } from '../generated/prisma/enums';


@Injectable()
export class OrderService {

    private readonly allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
        PENDING: ['CONFIRMED', 'CANCELLED'],
        CONFIRMED: ['PREPARING', 'CANCELLED'],
        PREPARING: ['READY', 'CANCELLED'],
        READY: ['COMPLETED'],
        COMPLETED: [],
        CANCELLED: []
    };

    constructor(private readonly prisma: PrismaService) { }

    async create(userId: string, dto: CreateOrderDto) {
        const menuItemIds = dto.items.map((item) => item.menuItemId);
        const menuItems = await this.getMenuItems(menuItemIds);
        const menuById = new Map(menuItems.map((item) => [item.id, item]));

        const lines = dto.items.map((line) => {
            const menuItem = menuById.get(line.menuItemId)
            if (!menuItem) {
                throw new NotFoundException(`Menu Item ${line.menuItemId} not found`);
            }
            if (!menuItem.isAvailable) {
                throw new BadRequestException(
                    `Menu item ${line.menuItemId} is not available`,
                );
            }
            //Snapshot of the menuItem
            return {
                menuItemId: menuItem.id,
                quantity: line.quantity,
                unitPrice: menuItem.price,
                nameNl: menuItem.nameNl,
                nameEn: menuItem.nameEn,
            };
        });

        const totalPrice = lines.reduce((sum, line) => sum + (line.unitPrice * line.quantity), 0)

        return this.prisma.order.create({
            data: {
                userId,
                fulfillment: dto.fulfillment,
                address: dto.address,
                notes: dto.notes,
                total: totalPrice,
                items: { create: lines },
            },
            include: { items: true }
        })
    }

    async findOne(userId: string, orderId: string, lang: Lang) {
        const order = await this.prisma.order.findUnique({
            where: { userId, id: orderId },
            include: { items: true },
        })
        if (!order) {
            throw new NotFoundException("Order not found")
        }
        return this.mapOrder(order, lang);
    }

    async find(userId: string, lang: Lang, status?: OrderStatus) {
        const orders = await this.prisma.order.findMany({
            where: { userId, status: status ? status : undefined },
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });
        return orders.map((order) => this.mapOrder(order, lang));
    }

    //Admin Methods

    async findAllAdmin(lang: Lang, status?: OrderStatus) {
        const orders = await this.prisma.order.findMany({
            where: status ? { status } : undefined,
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });
        return orders.map((order) => this.mapOrder(order, lang));
    }

    async updateStatus(orderId: string, nextStatus: OrderStatus) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
        });
        if (!order) {
            throw new NotFoundException('Order not found');
        }
        if (!this.allowedTransitions[order.status].includes(nextStatus)) {
            throw new BadRequestException(
                `Cannot change status from ${order.status} to ${nextStatus}`,
            );
        }
        return this.prisma.order.update({
            where: { id: orderId },
            data: { status: nextStatus },
            include: { items: true }
        })
    }

    private async getMenuItems(menuItemsIds: string[]) {
        const menuItems = await this.prisma.menuItem.findMany({
            where: {
                id: {
                    in: menuItemsIds
                }
            }
        })
        return menuItems;
    }

    private mapOrder(order: Order, lang: Lang) {
        return {
            ...order,
            items: order.items.map((item) => ({
                id: item.id,
                menuItemId: item.menuItemId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                name: lang === 'en' ? item.nameEn : item.nameNl,
            }))
        }
    }
}
