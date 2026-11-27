"use client";

import { Package, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { matchesQuery, statusOptions } from "@/lib/vendor-filters";
import type { OrderProduct } from "@/lib/vendor-order-options";

export function ProductPicker({ open, onOpenChange, onAdd, products }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAdd: (product: OrderProduct) => void;
    products: OrderProduct[];
}) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");
    const categories = statusOptions(products, (product) => product.category).filter(Boolean);
    const matches = products.filter((product) =>
        (!category || product.category === category) && matchesQuery(query, product.name, product.sku, product.category)
    );
    return <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl p-6">
            <DialogHeader><DialogTitle>Add Products</DialogTitle><DialogDescription>Choose products to add to this order.</DialogDescription></DialogHeader>
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-2 size-4 text-muted-foreground" /><Input aria-label="Search products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products by name, SKU or category..." className="pl-9" /></div>
                <select aria-label="Filter products by category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-8 rounded-lg border bg-background px-3 text-sm dark:bg-input/30">
                    <option value="">All categories</option>
                    {categories.map((option) => <option value={option} key={option}>{option}</option>)}
                </select>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {!matches.length && <p className="p-3 text-sm text-muted-foreground">{products.length ? "No products match your search." : "Your catalog has no shop products yet."}</p>}
                {matches.map((product) => <div key={product.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Package className="size-5" /></div>
                    <div className="min-w-0 flex-1"><p className="font-medium">{product.name}</p><p className="text-xs text-muted-foreground">{[product.sku, product.category, product.stock > 0 ? `${product.stock} available` : "Out of stock"].filter(Boolean).join(" · ")}</p></div>
                    <div className="text-right"><p className="font-medium">Rs. {product.price.toLocaleString("en-IN")}</p><Button size="sm" type="button" disabled={product.stock <= 0} onClick={() => onAdd(product)}><Plus /> Add</Button></div>
                </div>)}
            </div>
        </DialogContent>
    </Dialog>;
}
