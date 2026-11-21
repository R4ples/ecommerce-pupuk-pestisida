import React, { useState } from 'react';
import { 
  Search, 
  ShieldCheck, 
  ShoppingCart, 
  Info, 
  Award, 
  FlaskConical, 
  Check, 
  ChevronRight,
  Sprout,
  ShieldAlert,
  SlidersHorizontal,
  Package
} from 'lucide-react';
import ModalTechnicalInfo from '../components/ModalTechnicalInfo';

export default function CustomerProductCatalog({ 
  currentUser, 
  products = [], 
  categories = [], 
  onAddToCart, 
  onRequireLogin, 
  onOpenCart 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);
  const [addedAnimationId, setAddedAnimationId] = useState(null);

  // Menggunakan data produk dari database (Single Source of Truth)
  const activeProducts = Array.isArray(products) ? products : [];

  // Filtering Produk
  const filteredProducts = activeProducts.filter((product) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (product.name || '').toLowerCase().includes(term) ||
      (product.activeIngredient || '').toLowerCase().includes(term) ||
      (product.targetPestsOrCrops || '').toLowerCase().includes(term) ||
      (product.category || '').toLowerCase().includes(term) ||
      (product.brand || '').toLowerCase().includes(term);

    if (selectedCategory === 'ALL') return matchesSearch;
    if (selectedCategory === 'PUPUK' || selectedCategory === 'PESTISIDA') {
      return matchesSearch && product.type === selectedCategory;
    }
    return matchesSearch && (product.category === selectedCategory || product.type === selectedCategory);
  });

  const handleAddToCartClick = (product) => {
    if (!currentUser) {
      onRequireLogin('Untuk menambahkan produk ke keranjang belanja dan melakukan pemesanan, silakan masuk ke akun Anda.');
      return;
    }

    onAddToCart(product);
    setAddedAnimationId(product.id);
    setTimeout(() => setAddedAnimationId(null), 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      
      {/* Editorial Header Banner (Agricultural Theme) */}
      <div className="bg-white rounded-xl border border-[#ded7c8] p-6 sm:p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-agro-50 border border-agro-200 text-agro-900 text-xs font-mono font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-agro-700 shrink-0" />
            <span>KATALOG RESMI PRODUK PUPUK & PESTISIDA</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-agro-950 tracking-tight">
            Katalog Pupuk Presisi & Pestisida Legal
          </h1>
          <p className="text-xs sm:text-sm text-earth-700 leading-relaxed">
            Seluruh produk di bawah naungan PT Cahya Agro Niaga Tumbuh Indah Kurnia terdaftar resmi di Kementerian Pertanian RI, dikelola dengan sistem pergudangan FEFO, dan diantar menggunakan armada kantor cabang.
          </p>
        </div>

        {/* Quick Summary Pill */}
        <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2 shrink-0 md:min-w-[240px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-earth-600">Total Komoditas:</span>
            <span className="font-mono font-bold text-agro-950">{activeProducts.length} Produk</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-earth-600">Standar Pasokan:</span>
            <span className="font-bold text-agro-800">SNI & Kementan</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-earth-600">Pengiriman:</span>
            <span className="font-bold text-harvest-800">Armada Cabang</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar (Earthy, tactile, responsive) */}
      <div className="bg-white p-4 rounded-xl border border-[#ded7c8] shadow-card space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama produk, formulasi aktif, hama sasaran..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs sm:text-sm bg-[#faf8f5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-agro-600 focus:border-transparent transition-all placeholder:text-earth-500 text-agro-950"
            />
          </div>

          {/* Quick Filter Info */}
          <div className="flex items-center justify-between md:justify-end gap-2 text-xs text-earth-600">
            <span>Menampilkan <strong>{filteredProducts.length}</strong> produk</span>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1 scrollbar-thin border-t border-[#f0ede6]">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 touch-press ${
              selectedCategory === 'ALL'
                ? 'bg-agro-900 text-white shadow-xs'
                : 'bg-earth-100 text-earth-800 hover:bg-earth-200/80 border border-[#e7e2d7]'
            }`}
          >
            Semua Produk ({activeProducts.length})
          </button>

          <button
            onClick={() => setSelectedCategory('PUPUK')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 touch-press flex items-center gap-1.5 ${
              selectedCategory === 'PUPUK'
                ? 'bg-agro-700 text-white shadow-xs'
                : 'bg-agro-50 text-agro-800 hover:bg-agro-100 border border-agro-200'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>Pupuk Tanaman</span>
          </button>

          <button
            onClick={() => setSelectedCategory('PESTISIDA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 touch-press flex items-center gap-1.5 ${
              selectedCategory === 'PESTISIDA'
                ? 'bg-pesticide-700 text-white shadow-xs'
                : 'bg-pesticide-50 text-pesticide-800 hover:bg-pesticide-100 border border-pesticide-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Pestisida & Proteksi</span>
          </button>

          {/* Dinamis Kategori Tambahan dari Admin */}
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 touch-press ${
                selectedCategory === cat.name
                  ? 'bg-harvest-700 text-white shadow-xs'
                  : 'bg-harvest-50 text-harvest-900 hover:bg-harvest-100 border border-harvest-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* PRODUCT GRID: RESPONSIVE 1-COL (XS) -> 2 (SM) -> 3 (MD/LG) -> 4 (XL) */}
      {/* ============================================================== */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#ded7c8] p-12 text-center space-y-3">
          <Package className="w-12 h-12 text-earth-400 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-agro-950">Produk Tidak Ditemukan</h3>
          <p className="text-xs text-earth-600 max-w-sm mx-auto">
            Tidak ada produk yang cocok dengan kata kunci "{searchTerm}". Silakan periksa ejaan atau reset filter kategori.
          </p>
          <button
            type="button"
            onClick={() => { setSearchTerm(''); setSelectedCategory('ALL'); }}
            className="px-4 py-2 rounded-lg bg-agro-700 text-white text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) => {
            const isPesticide = product.type === 'PESTISIDA';

            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-[#ded7c8] shadow-card hover:border-agro-400 hover:shadow-elevated transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  
                  {/* Image Frame: Photo utuh tidak terpotong, background warm paper */}
                  <div className="relative aspect-[4/3] bg-[#faf8f5] p-3 flex items-center justify-center overflow-hidden border-b border-[#e7e2d7]">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-xs"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = isPesticide
                          ? 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80'
                          : 'https://images.unsplash.com/photo-1585314062604-1a357de8b000?auto=format&fit=crop&w=600&q=80';
                      }}
                    />

                    {/* Top Left Badges: Type & Packaging Size */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
                      <span
                        className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs ${
                          isPesticide
                            ? 'bg-pesticide-700 text-white'
                            : 'bg-agro-800 text-white'
                        }`}
                      >
                        {product.type}
                      </span>
                      {product.packagingSize && (
                        <span className="text-[9px] font-mono font-bold bg-white/95 text-earth-800 px-1.5 py-0.5 rounded border border-[#ded7c8]">
                          {product.packagingSize}
                        </span>
                      )}
                    </div>

                    {/* Top Right: Stock Status */}
                    <div className="absolute top-2.5 right-2.5 bg-white/95 px-2 py-0.5 rounded text-[10px] font-mono font-semibold text-earth-700 border border-[#ded7c8] shadow-xs">
                      Stok: <span className="font-bold text-agro-800">{product.stock}</span> {product.unit || 'Unit'}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2.5">
                    
                    {/* Brand / Category */}
                    <div>
                      <span className="text-[10px] font-mono font-bold text-harvest-800 uppercase tracking-wider block">
                        {product.brand || product.category || 'Standar Pertanian Bersertifikat'}
                      </span>
                      
                      {/* Product Name */}
                      <h3 className="font-serif text-sm font-bold text-agro-950 mt-1 leading-snug line-clamp-2 min-h-[2.5rem] break-words">
                        {product.name}
                      </h3>
                    </div>

                    {/* Kementan Legal Registration Number */}
                    <div className="flex items-center gap-1.5 text-[10px] bg-agro-50 px-2 py-1 rounded border border-agro-200 text-agro-900">
                      <Award className="w-3.5 h-3.5 text-agro-700 shrink-0" />
                      <span className="font-mono font-semibold truncate">
                        {product.registrationNumber || 'Legal Kementan RI'}
                      </span>
                    </div>

                    {/* Active Ingredients Formulation */}
                    {product.activeIngredient && (
                      <div className="text-[11px] text-earth-700 bg-[#faf8f5] p-2 rounded border border-[#e7e2d7] leading-relaxed">
                        <span className="font-bold text-agro-900 block text-[10px] uppercase font-mono mb-0.5">
                          Formulasi Bahan Aktif:
                        </span>
                        <p className="line-clamp-2 italic">
                          {product.activeIngredient}
                        </p>
                      </div>
                    )}

                  </div>

                </div>

                {/* Footer: Price & Actions */}
                <div className="p-4 pt-0 space-y-3">
                  <div className="pt-3 border-t border-[#f0ede6] flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-earth-500 uppercase font-mono block">Harga Resmi Cabang:</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono text-base sm:text-lg font-bold text-agro-950">
                          Rp {Number(product.price || 0).toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] text-earth-500 font-medium">/{product.unit || 'Unit'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Info Teknis */}
                    <button
                      type="button"
                      onClick={() => setSelectedProductForModal(product)}
                      className="py-2 px-2.5 rounded-lg border border-[#ded7c8] hover:border-agro-400 hover:bg-earth-100/60 text-earth-800 text-xs font-semibold flex items-center justify-center gap-1 transition-all touch-press"
                      title="Lihat petunjuk teknis dosis & K3"
                    >
                      <Info className="w-3.5 h-3.5 text-earth-600" />
                      <span>Dosis & Info</span>
                    </button>

                    {/* Tambah ke Keranjang */}
                    <button
                      type="button"
                      onClick={() => handleAddToCartClick(product)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all touch-press shadow-xs ${
                        addedAnimationId === product.id
                          ? 'bg-harvest-600'
                          : 'bg-agro-700 hover:bg-agro-800'
                      }`}
                    >
                      {addedAnimationId === product.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Masuk!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Pesan</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Technical Detail Modal */}
      <ModalTechnicalInfo
        product={selectedProductForModal}
        isOpen={!!selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
      />

    </div>
  );
}
