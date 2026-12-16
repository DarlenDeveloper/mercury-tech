"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { ArrowDown, ArrowUp, Package, Plus, Save, Search, X } from "@/components/admin/WorkspaceIcons";
import AdminHeader from "@/components/admin/AdminHeader";
import { firebaseApp } from "@/lib/firebase";
import { db } from "@/lib/firestore";

type Product = {
  id: string;
  name: string;
  category?: string;
  image?: string;
  images?: string[];
  status?: string;
};

const MAX_PRODUCTS = 12;

function productImage(product?: Product) {
  return product?.image || product?.images?.[0] || "/placeholder-product.svg";
}

export default function AdminLeasingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      getDocs(collection(db, "products")),
      getDoc(doc(db, "config", "leasing")),
    ]).then(([productSnap, configSnap]) => {
      if (!active) return;
      const catalog = productSnap.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() } as Product));
      const ids = Array.isArray(configSnap.data()?.productIds)
        ? configSnap.data()!.productIds.filter((id: unknown): id is string => typeof id === "string")
        : [];
      setProducts(catalog);
      setSelectedIds(ids);
      setSavedIds(ids);
    }).catch(() => {
      if (active) setError("Could not load the leasing selection. Please refresh the page.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const byId = useMemo(() => new Map(products.map(product => [product.id, product])), [products]);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return products
      .filter(product => product.status !== "draft")
      .filter(product => !selected.has(product.id))
      .filter(product => `${product.name} ${product.category || ""}`.toLowerCase().includes(query))
      .slice(0, 12);
  }, [products, search, selected]);
  const changed = JSON.stringify(selectedIds) !== JSON.stringify(savedIds);

  function add(id: string) {
    if (selectedIds.length >= MAX_PRODUCTS) return;
    setSelectedIds(previous => [...previous, id]);
    setSearch("");
    setMessage("");
  }

  function remove(id: string) {
    setSelectedIds(previous => previous.filter(value => value !== id));
    setMessage("");
  }

  function move(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selectedIds.length) return;
    setSelectedIds(previous => {
      const next = [...previous];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
    setMessage("");
  }

  async function save() {
    if (!changed || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const callable = httpsCallable<{ productIds: string[] }, { saved: boolean }>(getFunctions(firebaseApp), "saveLeasingProducts");
      await callable({ productIds: selectedIds });
      setSavedIds([...selectedIds]);
      setMessage("Saved. The public leasing page will update within a few minutes.");
    } catch (cause) {
      const detail = (cause as { message?: string })?.message;
      setError(detail && !detail.includes("internal") ? detail : "Could not save the leasing products. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-w-0 px-4 py-5 sm:px-5 lg:px-8 lg:py-7">
      <AdminHeader
        title="Leasing"
        subtitle="Choose the products featured on the public leasing page"
        action={
          <button type="button" onClick={save} disabled={loading || saving || !changed} className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-45">
            <Save size={16} /> {saving ? "Saving…" : "Save changes"}
          </button>
        }
      />

      {message && <p role="status" className="mt-4 rounded-xl bg-[#eef7ee] px-4 py-3 text-sm font-medium text-[#28744e]">{message}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}

      <div className="mt-5 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-start xl:gap-6">
        <section className="admin-card order-2 min-w-0 p-4 sm:p-6 xl:order-1">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-ink">Featured products</h2>
              <p className="mt-1 text-xs leading-5 text-muted">These products appear in this order. Shoppers can request a lease from each card.</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#eaf1fc] px-3 py-1.5 text-xs font-semibold text-mercury">{selectedIds.length} / {MAX_PRODUCTS}</span>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted">Loading products…</p>
          ) : selectedIds.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line px-6 py-12 text-center">
              <Package size={28} className="mx-auto text-mercury" />
              <p className="mt-3 text-sm font-semibold text-ink">No products selected yet</p>
              <p className="mt-1 text-xs text-muted">Search the catalogue to add your first leasable product.</p>
            </div>
          ) : (
            <div className="admin-scrollbar mt-5 max-h-[48dvh] space-y-2 overflow-y-auto overscroll-contain pr-1">
              {selectedIds.map((id, index) => {
                const product = byId.get(id);
                return (
                  <div key={id} className="grid min-w-0 grid-cols-[1.25rem_2.75rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 rounded-2xl border border-line bg-white p-2.5 sm:flex sm:gap-3 sm:p-3">
                    <span className="w-5 shrink-0 text-center text-xs font-bold text-muted">{index + 1}</span>
                    <Image src={productImage(product)} alt="" width={52} height={52} className="h-11 w-11 shrink-0 rounded-xl border border-line bg-surface-soft object-contain sm:h-13 sm:w-13" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{product?.name || "Product no longer in catalogue"}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">{product?.category || id}</p>
                    </div>
                    <div className="col-start-3 flex shrink-0 items-center justify-end gap-1 sm:ml-auto">
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${product?.name || id} up`} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-soft hover:text-ink disabled:opacity-30"><ArrowUp size={16} /></button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === selectedIds.length - 1} aria-label={`Move ${product?.name || id} down`} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-soft hover:text-ink disabled:opacity-30"><ArrowDown size={16} /></button>
                      <button type="button" onClick={() => remove(id)} aria-label={`Remove ${product?.name || id}`} className="flex h-8 w-8 items-center justify-center rounded-full text-red-500 hover:bg-red-50"><X size={17} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="admin-card order-1 min-w-0 p-4 sm:p-6 xl:order-2">
          <h2 className="text-base font-bold text-ink">Add from catalogue</h2>
          <p className="mt-1 text-xs leading-5 text-muted">Search by product name or category. Purchase prices stay in the shop; leasing is quoted separately.</p>
          <label className="mt-5 flex h-11 min-w-0 items-center gap-2 rounded-full border border-line bg-white px-4 focus-within:border-mercury">
            <Search size={17} className="shrink-0 text-muted" />
            <span className="sr-only">Search catalogue</span>
            <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products…" className="w-0 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
          </label>
          {search.trim() && (
            <div className="admin-scrollbar mt-3 max-h-[48dvh] min-w-0 space-y-1 overflow-y-auto overscroll-contain pr-1">
              {results.length === 0 && <p className="py-6 text-center text-xs text-muted">No matching products found.</p>}
              {results.map(product => (
                <button key={product.id} type="button" onClick={() => add(product.id)} disabled={selectedIds.length >= MAX_PRODUCTS} title={product.name} className="flex w-full min-w-0 items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-50">
                  <Image src={productImage(product)} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-lg border border-line bg-white object-contain" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{product.name}</span><span className="block truncate text-xs text-muted">{product.category || "Product"}</span></span>
                  <Plus size={18} className="shrink-0 text-mercury" />
                </button>
              ))}
            </div>
          )}
          {selectedIds.length >= MAX_PRODUCTS && <p className="mt-3 text-xs font-medium text-mercury-accent">Remove a product before adding another.</p>}
        </section>
      </div>
    </div>
  );
}
