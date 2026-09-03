"use client";

import { Package, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { orderProducts, type OrderProduct } from "@/lib/vendor-order-mock";

export function ProductPicker({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (open: boolean) => void; onAdd: (product: OrderProduct) => void }) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const products = useMemo(() => orderProducts.filter((product) => (category === "All" || product.category === category) && `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
    return <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl p-6">
            <DialogHeader><DialogTitle>Add Products</DialogTitle><DialogDescription>Choose products to add to this order.</DialogDescription></DialogHeader>
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-2 size-4 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products by name, SKU or category..." className="pl-9" /></div>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-8 rounded-lg border bg-background px-3 text-sm dark:bg-input/30"><option>All</option><option>Electronics</option><option>Accessories</option></select>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {products.map((product) => <div key={product.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Package className="size-5" /></div>
                    <div className="min-w-0 flex-1"><p className="font-medium">{product.name}</p><p className="text-xs text-muted-foreground">{product.sku} · {product.category} · {product.stock} available</p></div>
                    <div className="text-right"><p className="font-medium">Rs. {product.price.toLocaleString()}</p><Button size="sm" type="button" onClick={() => onAdd(product)}><Plus /> Add</Button></div>
                </div>)}
            </div>
        </DialogContent>
    </Dialog>;
}
