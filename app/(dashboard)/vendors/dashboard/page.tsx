"use client";

import {
    ArrowRight,
    ArrowUpRight,
    Bike,
    CheckCircle2,
    Clock3,
    DollarSign,
    MapPin,
    MoreHorizontal,
    Package,
    Plus,
    ShoppingBag,
    ShoppingCart,
    Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const stats = [
    {
        title: "Today's Orders",
        value: "48",
        change: "+12.5%",
        description: "from yesterday",
        icon: ShoppingCart,
        iconBg: "bg-blue-50 dark:bg-blue-500/10",
        iconColor: "text-[#2A6CE7]",
    },
    {
        title: "Pending Orders",
        value: "12",
        change: "4 urgent",
        description: "need attention",
        icon: Clock3,
        iconBg: "bg-amber-50 dark:bg-amber-500/10",
        iconColor: "text-amber-600 dark:text-amber-400",
    },
    {
        title: "Active Deliveries",
        value: "8",
        change: "+2",
        description: "currently running",
        icon: Truck,
        iconBg: "bg-cyan-50 dark:bg-cyan-500/10",
        iconColor: "text-cyan-600 dark:text-cyan-400",
    },
    {
        title: "Today's Sales",
        value: "Rs. 42,850",
        change: "+18.4%",
        description: "from yesterday",
        icon: DollarSign,
        iconBg: "bg-green-50 dark:bg-green-500/10",
        iconColor: "text-green-600 dark:text-green-400",
    },
];

const deliveryStats = [
    {
        title: "Pending",
        value: "12",
        icon: Clock3,
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-50 dark:bg-amber-500/10",
    },
    {
        title: "Assigned",
        value: "5",
        icon: Bike,
        color: "text-indigo-600 dark:text-indigo-400",
        bg: "bg-indigo-50 dark:bg-indigo-500/10",
    },
    {
        title: "On the Way",
        value: "8",
        icon: MapPin,
        color: "text-[#2A6CE7]",
        bg: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
        title: "Delivered",
        value: "23",
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bg: "bg-green-50 dark:bg-green-500/10",
    },
];

const recentOrders = [
    {
        id: "ORD-2048",
        customer: "Rahul Sharma",
        items: "3 items",
        amount: "Rs. 2,450",
        status: "Pending",
    },
    {
        id: "ORD-2047",
        customer: "Sita Thapa",
        items: "2 items",
        amount: "Rs. 1,850",
        status: "Processing",
    },
    {
        id: "ORD-2046",
        customer: "Amit KC",
        items: "5 items",
        amount: "Rs. 4,200",
        status: "Ready",
    },
    {
        id: "ORD-2045",
        customer: "Prakash Rai",
        items: "1 item",
        amount: "Rs. 950",
        status: "Delivered",
    },
    {
        id: "ORD-2044",
        customer: "Anita Shrestha",
        items: "4 items",
        amount: "Rs. 3,650",
        status: "Delivered",
    },
];

const activeDeliveries = [
    {
        id: "DEL-10284",
        customer: "Rahul Sharma",
        location: "Baneshwor → Thamel",
        rider: "Amit Sharma",
        vehicle: "Bike",
        status: "On the Way",
    },
    {
        id: "DEL-10280",
        customer: "Sita Thapa",
        location: "New Road → Patan",
        rider: "Ramesh KC",
        vehicle: "Bike",
        status: "Assigned",
    },
    {
        id: "DEL-10276",
        customer: "Amit KC",
        location: "Koteshwor → Maharajgunj",
        rider: "Suman Thapa",
        vehicle: "Van",
        status: "On the Way",
    },
];

function OrderStatus({ status }: { status: string }) {
    const styles: Record<string, string> = {
        Pending:
            "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
        Processing:
            "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
        Ready:
            "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
        Delivered:
            "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    };

    return (
        <Badge
            variant="secondary"
            className={`border-0 font-medium ${styles[status] ?? ""}`}
        >
            {status}
        </Badge>
    );
}

function DeliveryStatus({ status }: { status: string }) {
    return (
        <Badge
            variant="secondary"
            className={
                status === "On the Way"
                    ? "border-0 bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                    : "border-0 bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400"
            }
        >
            {status}
        </Badge>
    );
}

export default function VendorDashboardPage() {
    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-[#2A6CE7] dark:text-[#26D9F0]">
                        Vendor Dashboard
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        Good morning, Kathmandu Mart 👋
                    </h1>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Manage your orders, products and deliveries from here.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="outline"
                        className="border-slate-200 dark:border-slate-700"
                    >
                        <Package className="mr-2 h-4 w-4" />
                        Manage Products
                    </Button>

                    <Button className="bg-[#2A6CE7] hover:bg-[#1F5AC9]">
                        <Plus className="mr-2 h-4 w-4" />
                        New Delivery
                    </Button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Card
                            key={stat.title}
                            className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                            {stat.title}
                                        </p>

                                        <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                            {stat.value}
                                        </h3>
                                    </div>

                                    <div
                                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconBg}`}
                                    >
                                        <Icon
                                            className={`h-5 w-5 ${stat.iconColor}`}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-1 text-xs">
                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                        {stat.change}
                                    </span>

                                    <span className="text-slate-400">
                                        {stat.description}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Delivery Overview */}
            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-base">
                                Delivery Overview
                            </CardTitle>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Track your current delivery requests
                            </p>
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-[#2A6CE7]"
                        >
                            View deliveries
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>
                </CardHeader>

                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {deliveryStats.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                                >
                                    <div
                                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.bg}`}
                                    >
                                        <Icon
                                            className={`h-5 w-5 ${item.color}`}
                                        />
                                    </div>

                                    <div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                                            {item.value}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Main Content */}
            <div className="grid gap-6 xl:grid-cols-3">

                {/* Recent Orders */}
                <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E] xl:col-span-2">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Recent Orders
                                </CardTitle>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Latest customer orders
                                </p>
                            </div>

                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-[#2A6CE7]"
                            >
                                View all
                                <ArrowRight className="ml-1 h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-y border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                        <th className="px-6 py-3 text-left font-medium text-slate-500">
                                            Order
                                        </th>

                                        <th className="px-6 py-3 text-left font-medium text-slate-500">
                                            Customer
                                        </th>

                                        <th className="hidden px-6 py-3 text-left font-medium text-slate-500 sm:table-cell">
                                            Items
                                        </th>

                                        <th className="px-6 py-3 text-left font-medium text-slate-500">
                                            Amount
                                        </th>

                                        <th className="px-6 py-3 text-left font-medium text-slate-500">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentOrders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                                        <ShoppingBag className="h-4 w-4 text-[#2A6CE7]" />
                                                    </div>

                                                    <span className="font-semibold text-slate-900 dark:text-white">
                                                        {order.id}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                {order.customer}
                                            </td>

                                            <td className="hidden px-6 py-4 text-slate-500 sm:table-cell">
                                                {order.items}
                                            </td>

                                            <td className="px-6 py-4 font-medium">
                                                {order.amount}
                                            </td>

                                            <td className="px-6 py-4">
                                                <OrderStatus
                                                    status={order.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Active Deliveries */}
                <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Active Deliveries
                                </CardTitle>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Currently in progress
                                </p>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                            >
                                <MoreHorizontal className="h-5 w-5" />
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <div className="space-y-4">
                            {activeDeliveries.map((delivery) => (
                                <div
                                    key={delivery.id}
                                    className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                                {delivery.id}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {delivery.customer}
                                            </p>
                                        </div>

                                        <DeliveryStatus
                                            status={delivery.status}
                                        />
                                    </div>

                                    <div className="mt-3 flex items-start gap-2">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6CE7]" />

                                        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                            {delivery.location}
                                        </p>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#123A9C] to-[#26D9F0] text-[9px] font-bold text-white">
                                                {delivery.rider
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")}
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium">
                                                    {delivery.rider}
                                                </p>

                                                <p className="text-[10px] text-slate-400">
                                                    {delivery.vehicle}
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-xs text-[#2A6CE7]"
                                        >
                                            Track
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions + Summary */}
            <div className="grid gap-6 md:grid-cols-2">

                {/* Quick Actions */}
                <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                    <CardHeader>
                        <CardTitle className="text-base">
                            Quick Actions
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                className="h-auto justify-start p-4"
                            >
                                <Package className="mr-3 h-5 w-5 text-[#2A6CE7]" />

                                <div className="text-left">
                                    <p className="text-sm font-semibold">
                                        Add Product
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        Add new inventory
                                    </p>
                                </div>
                            </Button>

                            <Button
                                variant="outline"
                                className="h-auto justify-start p-4"
                            >
                                <Truck className="mr-3 h-5 w-5 text-cyan-600" />

                                <div className="text-left">
                                    <p className="text-sm font-semibold">
                                        Request Delivery
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        Create delivery
                                    </p>
                                </div>
                            </Button>

                            <Button
                                variant="outline"
                                className="h-auto justify-start p-4"
                            >
                                <ShoppingCart className="mr-3 h-5 w-5 text-indigo-600" />

                                <div className="text-left">
                                    <p className="text-sm font-semibold">
                                        View Orders
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        Manage orders
                                    </p>
                                </div>
                            </Button>

                            <Button
                                variant="outline"
                                className="h-auto justify-start p-4"
                            >
                                <MapPin className="mr-3 h-5 w-5 text-green-600" />

                                <div className="text-left">
                                    <p className="text-sm font-semibold">
                                        Track Delivery
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        Track packages
                                    </p>
                                </div>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Sales Summary */}
                <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                    <CardHeader>
                        <CardTitle className="text-base">
                            Sales Summary
                        </CardTitle>

                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Your performance this month
                        </p>
                    </CardHeader>

                    <CardContent>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Total Sales
                                </p>

                                <p className="mt-1 text-3xl font-bold">
                                    Rs. 8,42,500
                                </p>
                            </div>

                            <div className="flex items-center gap-1 text-sm font-semibold text-green-600 dark:text-green-400">
                                <ArrowUpRight className="h-4 w-4" />
                                18.4%
                            </div>
                        </div>

                        <Separator className="my-5" />

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <p className="text-xs text-slate-500">
                                    Orders
                                </p>

                                <p className="mt-1 text-lg font-bold">
                                    1,248
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Delivered
                                </p>

                                <p className="mt-1 text-lg font-bold">
                                    1,156
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Products
                                </p>

                                <p className="mt-1 text-lg font-bold">
                                    86
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}