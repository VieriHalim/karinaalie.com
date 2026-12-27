"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ChefHat, Edit3, ImagePlus, LogOut, Moon, PackagePlus, Plus, Sun, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HomeLink, useRestaurant } from "@/components/restaurant";
import { categoryPhoto } from "@/lib/food-photos";
import type { MenuCategory, MenuGroup, MenuProduct } from "@/lib/menu-data";

type AuthStatus = "loading" | "signedOut" | "signedIn";
type CategoryDraft = { id?: string; idName: string; enName: string; group: MenuGroup; image: string; pos: string };
type ProductDraft = { id?: string; categoryId: string; nameId: string; nameEn: string; descriptionId: string; descriptionEn: string; price: string; image: string };
type DeleteTarget = { type: "category" | "product"; id: string; name: string } | null;

const blankCategory = (): CategoryDraft => ({ idName: "", enName: "", group: "meat", image: "", pos: "50%" });
const blankProduct = (categoryId = ""): ProductDraft => ({ categoryId, nameId: "", nameEn: "", descriptionId: "", descriptionEn: "", price: "", image: "" });
const rupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

function Logo() {
  return <span className="emblem" aria-hidden="true" />;
}

export default function AdminPage() {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const { theme, toggleTheme } = useRestaurant();
  const dark = theme === "dark";
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [chosenCategory, setProductCategoryFilter] = useState("");
  const productCategoryFilter = categories.some(c => c.id === chosenCategory) ? chosenCategory : "";
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);
  const [productDraft, setProductDraft] = useState<ProductDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const products = useMemo(() => categories.flatMap((category) => category.products.map((item) => ({ ...item, categoryId: category.id, categoryName: category.idName, fallbackImage: categoryPhoto(category) }))), [categories]);
  const filteredProducts = useMemo(() => productCategoryFilter ? products.filter((item) => item.categoryId === productCategoryFilter) : [], [productCategoryFilter, products]);

  const loadMenu = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/admin/menu", { cache: "no-store", signal });
    if (signal?.aborted) return;
    if (response.status === 401) {
      setStatus("signedOut");
      return;
    }
    const data = await response.json() as { categories?: MenuCategory[]; error?: string };
    if (!response.ok) throw new Error(data.error || "Menu tidak dapat dimuat.");
    if (!signal?.aborted) setCategories(data.categories ?? []);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function restoreSession() {
      try {
        const response = await fetch("/api/admin/session", { cache: "no-store", signal });
        const data = await response.json() as { authenticated?: boolean };
        if (signal.aborted) return;
        setStatus(data.authenticated ? "signedIn" : "signedOut");
        if (data.authenticated) await loadMenu(signal);
      } catch {
        if (signal.aborted) return;
        setStatus("signedOut");
        setError("Koneksi terputus. Silakan masuk kembali.");
      }
    }
    void restoreSession();
    return () => controller.abort();
  }, [loadMenu]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) {
        setError(data.error || "Tidak dapat masuk.");
        return;
      }
      setStatus("signedIn");
      await loadMenu();
    } catch {
      setError("Tidak dapat terhubung. Periksa koneksi dan coba lagi.");
    } finally { setSaving(false); }
  }

  async function logout() {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      setCategories([]);
      setProductCategoryFilter("");
      setError("");
      setMessage("");
      setStatus("signedOut");
    } catch {
      setError("Belum berhasil keluar. Periksa koneksi dan coba lagi.");
    }
  }

  async function action(payload: object) {
    setSaving(true); setError(""); setMessage("");
    const response = await fetch("/api/admin/menu", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json() as { categories?: MenuCategory[]; error?: string };
    if (response.status === 401) {
      setStatus("signedOut");
      throw new Error(data.error || "Sesi admin berakhir.");
    }
    if (!response.ok) throw new Error(data.error || "Perubahan tidak dapat disimpan.");
    setCategories(data.categories ?? []);
    setMessage("Perubahan berhasil disimpan dan langsung tampil di katalog.");
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryDraft) return;
    try {
      await action({ action: "saveCategory", category: categoryDraft });
      setCategoryDraft(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kategori tidak dapat disimpan.");
    } finally { setSaving(false); }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productDraft) return;
    try {
      await action({ action: "saveProduct", product: { ...productDraft, price: Number(productDraft.price) } });
      setProductDraft(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Produk tidak dapat disimpan.");
    } finally { setSaving(false); }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await action({ action: deleteTarget.type === "category" ? "deleteCategory" : "deleteProduct", id: deleteTarget.id });
      setDeleteTarget(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Data tidak dapat dihapus.");
    } finally { setSaving(false); }
  }

  async function uploadImage(file: File, apply: (url: string) => void) {
    setUploading(true); setError("");
    const body = new FormData(); body.append("file", file);
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await response.json() as { url?: string; error?: string };
      if (!response.ok || !data.url) setError(data.error || "Gambar tidak dapat diunggah.");
      else apply(data.url);
    } catch {
      setError("Unggahan gagal. Periksa koneksi dan coba lagi.");
    } finally { setUploading(false); }
  }

  function editCategory(category: MenuCategory) {
    setCategoryDraft({ id: category.id, idName: category.idName, enName: category.enName, group: category.group, image: category.image, pos: category.pos });
  }

  function editProduct(item: MenuProduct, categoryId: string) {
    setProductDraft({ id: item.id, categoryId, nameId: item.name.id, nameEn: item.name.en, descriptionId: item.description.id, descriptionEn: item.description.en, price: String(item.price), image: item.image ?? "" });
  }

  if (status === "loading") {
    return <main className="admin-auth"><div className="admin-auth__card admin-auth__card--loading"><Logo /><p>Menyiapkan ruang admin…</p></div></main>;
  }

  if (status === "signedOut") {
    return (
      <main className="admin-auth">
        <div className="admin-auth__aside"><Logo /><span>KARINA ALIE · EST. 1992</span><blockquote>Kelola warisan rasa dengan ketelitian yang sama seperti di dapur.</blockquote></div>
        <section className="admin-auth__panel">
          <div className="admin-auth__top"><HomeLink>Kembali ke situs</HomeLink><button onClick={toggleTheme} aria-label="Ganti tema">{dark ? <Sun size={18} /> : <Moon size={18} />}</button></div>
          <form className="admin-login" onSubmit={login}>
            <p className="section-kicker">Ruang pengelola</p><h1>Masuk ke dashboard.</h1><p>Gunakan akun admin Karina Alie untuk mengelola katalog secara mandiri.</p>
            <div className="admin-field"><Label htmlFor="username">Username</Label><Input id="username" name="username" autoComplete="username" required /></div>
            <div className="admin-field"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="current-password" required /></div>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <Button type="submit" className="admin-primary" disabled={saving}>{saving ? "Memeriksa…" : "Masuk dashboard"}</Button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <HomeLink className="brand"><Logo /><span className="brand__name">Karina Alie</span></HomeLink>
        <div className="admin-topbar__actions"><a className="admin-view-site" href="/menu">Lihat katalog</a><button className="control control--icon" onClick={toggleTheme} aria-label="Ganti tema">{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="control" onClick={logout}><LogOut size={17} /> Keluar</button></div>
      </header>

      <section className="admin-main">
        <div className="admin-heading"><div><p className="section-kicker">Karina Alie · Admin</p><h1>Kelola katalog.</h1><p>Tambah kategori, unggah thumbnail, dan atur setiap sajian tanpa mengubah website secara manual.</p></div><ChefHat size={64} /></div>
        <div className="admin-stats"><article><span>Kategori</span><strong>{categories.length}</strong></article><article><span>Produk</span><strong>{products.length}</strong></article><article><span>Foto produk khusus</span><strong>{products.filter((item) => item.image).length}</strong></article></div>
        {message && <p className="admin-notice" role="status">{message}</p>}
        {error && <p className="admin-form-error admin-form-error--banner" role="alert">{error}</p>}

        <Tabs defaultValue="categories" className="admin-tabs">
          <div className="admin-toolbar"><TabsList className="admin-tabs__list"><TabsTrigger value="categories">Kategori</TabsTrigger><TabsTrigger value="products">Produk</TabsTrigger></TabsList></div>
          <TabsContent value="categories">
            <div className="admin-section-title"><div><h2>Kategori menu</h2><p>Thumbnail kategori juga menjadi gambar bawaan produk.</p></div><Button className="admin-primary" onClick={() => setCategoryDraft(blankCategory())}><Plus size={17} /> Tambah kategori</Button></div>
            <div className="admin-category-grid">
              {categories.map((category) => <article className="admin-category-card" key={category.id}><img src={categoryPhoto(category)} alt={category.idName} style={{ objectPosition: `${category.pos} center` }} /><div><span>{category.group}</span><h3>{category.idName}</h3><p>{category.enName} · {category.products.length} produk</p><div className="admin-card-actions"><Button variant="outline" onClick={() => editCategory(category)}><Edit3 size={15} /> Edit</Button><Button variant="outline" onClick={() => setDeleteTarget({ type: "category", id: category.id, name: category.idName })}><Trash2 size={15} /> Hapus</Button></div></div></article>)}
            </div>
          </TabsContent>
          <TabsContent value="products">
            <div className="admin-section-title"><div><h2>Daftar produk</h2><p>Pilih satu kategori agar daftar lebih ringkas dan mudah dikelola.</p></div><Button className="admin-primary" onClick={() => setProductDraft(blankProduct(productCategoryFilter || categories[0]?.id))} disabled={!categories.length}><PackagePlus size={17} /> Tambah produk</Button></div>
            <div className="admin-product-filter"><div><Label htmlFor="product-category-filter">Kategori makanan</Label><Select value={productCategoryFilter} onValueChange={setProductCategoryFilter}><SelectTrigger id="product-category-filter" className="admin-select admin-product-filter__select"><SelectValue placeholder="Pilih kategori untuk melihat produk" /></SelectTrigger><SelectContent className="admin-select-content">{categories.map((category) => <SelectItem value={category.id} key={category.id}>{category.idName} · {category.products.length} produk</SelectItem>)}</SelectContent></Select></div>{productCategoryFilter && <p><strong>{filteredProducts.length}</strong> produk dalam kategori ini</p>}</div>
            <div className="admin-product-list">
              {!productCategoryFilter && <div className="admin-product-empty"><PackagePlus size={32} /><h3>Pilih kategori makanan</h3><p>Produk akan ditampilkan setelah Anda memilih kategori di atas.</p></div>}
              {productCategoryFilter && !filteredProducts.length && <div className="admin-product-empty"><PackagePlus size={32} /><h3>Belum ada produk</h3><p>Tambahkan produk pertama untuk kategori ini.</p></div>}
              {filteredProducts.map((item) => <article className="admin-product-row" key={item.id}><img src={item.image || item.fallbackImage} alt={item.name.id} /><div className="admin-product-row__name"><strong>{item.name.id}</strong><span>{item.name.en}</span></div><div><span className="admin-product-row__label">Kategori</span><strong>{item.categoryName}</strong></div><div><span className="admin-product-row__label">Harga</span><strong className="admin-price">{rupiah(item.price)}</strong></div><div className="admin-card-actions"><Button variant="outline" onClick={() => editProduct(item, item.categoryId)}><Edit3 size={15} /> Edit</Button><Button variant="outline" onClick={() => setDeleteTarget({ type: "product", id: item.id, name: item.name.id })}><Trash2 size={15} /></Button></div></article>)}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <Dialog open={Boolean(categoryDraft)} onOpenChange={(open) => !open && setCategoryDraft(null)}>
        <DialogContent className="admin-dialog">
          <DialogHeader><DialogTitle>{categoryDraft?.id ? "Edit kategori" : "Tambah kategori"}</DialogTitle><DialogDescription>Isi nama kategori dalam dua bahasa dan tentukan thumbnail katalog.</DialogDescription></DialogHeader>
          {categoryDraft && <form className="admin-form" onSubmit={saveCategory}><div className="admin-form-grid"><div className="admin-field"><Label>Nama Indonesia</Label><Input value={categoryDraft.idName} onChange={(event) => setCategoryDraft({ ...categoryDraft, idName: event.target.value })} required /></div><div className="admin-field"><Label>Nama English</Label><Input value={categoryDraft.enName} onChange={(event) => setCategoryDraft({ ...categoryDraft, enName: event.target.value })} required /></div></div><div className="admin-form-grid"><div className="admin-field"><Label>Kelompok</Label><Select value={categoryDraft.group} onValueChange={(value: MenuGroup) => setCategoryDraft({ ...categoryDraft, group: value })}><SelectTrigger className="admin-select"><SelectValue /></SelectTrigger><SelectContent className="admin-select-content"><SelectItem value="meat">Daging & Bistik</SelectItem><SelectItem value="seafood">Seafood & Mi</SelectItem><SelectItem value="comfort">Nasi & Lainnya</SelectItem></SelectContent></Select></div><div className="admin-field"><Label>Posisi gambar</Label><Select value={categoryDraft.pos} onValueChange={(value) => setCategoryDraft({ ...categoryDraft, pos: value })}><SelectTrigger className="admin-select"><SelectValue /></SelectTrigger><SelectContent className="admin-select-content">{["15%", "35%", "50%", "65%", "85%"].map((value) => <SelectItem value={value} key={value}>{value}</SelectItem>)}</SelectContent></Select></div></div><ImageField image={categoryDraft.id ? categoryPhoto({id: categoryDraft.id, image: categoryDraft.image}) : categoryDraft.image} uploading={uploading} onUpload={(file) => uploadImage(file, (url) => setCategoryDraft({ ...categoryDraft, image: url }))} /><div className="admin-form-actions"><Button type="button" variant="outline" onClick={() => setCategoryDraft(null)}>Batal</Button><Button type="submit" className="admin-primary" disabled={saving || uploading}>{saving ? "Menyimpan…" : "Simpan kategori"}</Button></div></form>}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(productDraft)} onOpenChange={(open) => !open && setProductDraft(null)}>
        <DialogContent className="admin-dialog admin-dialog--wide">
          <DialogHeader><DialogTitle>{productDraft?.id ? "Edit produk" : "Tambah produk"}</DialogTitle><DialogDescription>Produk akan langsung tersedia di kategori yang dipilih.</DialogDescription></DialogHeader>
          {productDraft && <form className="admin-form" onSubmit={saveProduct}><div className="admin-form-grid"><div className="admin-field"><Label>Nama Indonesia</Label><Input value={productDraft.nameId} onChange={(event) => setProductDraft({ ...productDraft, nameId: event.target.value })} required /></div><div className="admin-field"><Label>Nama English</Label><Input value={productDraft.nameEn} onChange={(event) => setProductDraft({ ...productDraft, nameEn: event.target.value })} required /></div></div><div className="admin-form-grid"><div className="admin-field"><Label>Kategori</Label><Select value={productDraft.categoryId} onValueChange={(value) => setProductDraft({ ...productDraft, categoryId: value })}><SelectTrigger className="admin-select"><SelectValue placeholder="Pilih kategori" /></SelectTrigger><SelectContent className="admin-select-content">{categories.map((category) => <SelectItem value={category.id} key={category.id}>{category.idName}</SelectItem>)}</SelectContent></Select></div><div className="admin-field"><Label>Harga (Rupiah)</Label><Input type="number" min="0" step="1000" value={productDraft.price} onChange={(event) => setProductDraft({ ...productDraft, price: event.target.value })} required /></div></div><div className="admin-form-grid"><div className="admin-field"><Label>Deskripsi Indonesia (opsional)</Label><Textarea value={productDraft.descriptionId} onChange={(event) => setProductDraft({ ...productDraft, descriptionId: event.target.value })} /></div><div className="admin-field"><Label>Deskripsi English (opsional)</Label><Textarea value={productDraft.descriptionEn} onChange={(event) => setProductDraft({ ...productDraft, descriptionEn: event.target.value })} /></div></div><ImageField image={productDraft.image} optional uploading={uploading} onUpload={(file) => uploadImage(file, (url) => setProductDraft({ ...productDraft, image: url }))} /><div className="admin-form-actions"><Button type="button" variant="outline" onClick={() => setProductDraft(null)}>Batal</Button><Button type="submit" className="admin-primary" disabled={saving || uploading}>{saving ? "Menyimpan…" : "Simpan produk"}</Button></div></form>}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}><AlertDialogContent className="admin-alert"><AlertDialogHeader><AlertDialogTitle>Hapus {deleteTarget?.name}?</AlertDialogTitle><AlertDialogDescription>{deleteTarget?.type === "category" ? "Semua produk di dalam kategori ini juga akan dihapus." : "Produk akan langsung hilang dari katalog pelanggan."}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={confirmDelete} disabled={saving}>Hapus</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </main>
  );
}

function ImageField({ image, uploading, optional = false, onUpload }: { image: string; uploading: boolean; optional?: boolean; onUpload: (file: File) => void }) {
  return <div className="admin-image-field"><div className="admin-image-preview">{image ? <img src={image} alt="Pratinjau gambar" /> : <ImagePlus size={34} />}</div><div><Label>{optional ? "Foto produk (opsional)" : "Thumbnail kategori"}</Label><p>{optional ? "Jika kosong, produk memakai thumbnail kategori." : "JPG, PNG, WebP, atau AVIF · maksimal 10 MB."}</p><label className="admin-upload"><Upload size={16} />{uploading ? "Mengunggah…" : image ? "Ganti gambar" : "Pilih gambar"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(event) => event.target.files?.[0] && onUpload(event.target.files[0])} /></label></div></div>;
}
