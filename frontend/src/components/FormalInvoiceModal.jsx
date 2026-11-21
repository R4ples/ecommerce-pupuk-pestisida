import React, { useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import { getStoredCompanySettings } from '../utils/storage';

export default function FormalInvoiceModal({ order, isOpen, onClose }) {
  if (!isOpen || !order) return null;

  const companySettings = getStoredCompanySettings();
  
  // 1. Nomor Invoice generate sesuai sistem (INV-...)
  const invoiceNumber = order.invoice?.number || 
    (order.orderNumber ? order.orderNumber.replace(/^ORD-/, 'INV-') : 'INV-20261103-01356');
  
  // Perhitungan Subtotal, Ongkir, dan Grand Total
  const shippingCost = Number(
    order.shippingCost !== undefined 
      ? order.shippingCost 
      : (order.grandTotal && order.totalAmount && order.grandTotal > order.totalAmount 
          ? order.grandTotal - order.totalAmount 
          : 25000)
  );
  
  const items = order.items && order.items.length > 0 ? order.items : [
    {
      name: 'Pupuk NPK Phonska Plus 15-15-15',
      packagingSize: '50 Kg',
      unit: 'Sak',
      qty: 1,
      price: order.totalAmount || 360000,
    }
  ];

  const subtotalItems = Number(
    order.totalAmount || 
    items.reduce((sum, it) => sum + (Number(it.qty || it.quantity || 1) * Number(it.price || 0)), 0)
  );

  const grandTotal = Number(order.grandTotal || (subtotalItems + shippingCost));

  // 2. Keterangan diisi sesuai catatan/keterangan yang diisi user pelanggan
  const customerNotes = order.keterangan || order.shippingNotes || order.notes || order.customerNotes || '-';

  // Helper format tanggal bahasa Indonesia: 21 Oktober 2026
  const formatIndonesianDate = (dateStr) => {
    if (!dateStr) return '21 Oktober 2026';
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    try {
      if (typeof dateStr === 'string' && dateStr.includes('/')) {
        const parts = dateStr.split(',')[0].trim().split('/');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          if (!isNaN(day) && !isNaN(month) && month >= 0 && month < 12) {
            return `${day} ${months[month]} ${year}`;
          }
        }
      }
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      }
    } catch (e) {}
    return dateStr;
  };

  const invoiceDate = formatIndonesianDate(order.orderDate);

  // Helper terbilang rupiah (Sentence case)
  const terbilangRupiah = (nominal) => {
    const bilangan = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    const konversi = (n) => {
      if (n < 12) return bilangan[n];
      if (n < 20) return konversi(n - 10) + ' belas';
      if (n < 100) return konversi(Math.floor(n / 10)) + ' puluh' + (n % 10 !== 0 ? ' ' + konversi(n % 10) : '');
      if (n < 200) return 'seratus' + (n - 100 !== 0 ? ' ' + konversi(n - 100) : '');
      if (n < 1000) return konversi(Math.floor(n / 100)) + ' ratus' + (n % 100 !== 0 ? ' ' + konversi(n % 100) : '');
      if (n < 2000) return 'seribu' + (n - 1000 !== 0 ? ' ' + konversi(n - 1000) : '');
      if (n < 1000000) return konversi(Math.floor(n / 1000)) + ' ribu' + (n % 1000 !== 0 ? ' ' + konversi(n % 1000) : '');
      if (n < 1000000000) return konversi(Math.floor(n / 1000000)) + ' juta' + (n % 1000000 !== 0 ? ' ' + konversi(n % 1000000) : '');
      if (n < 1000000000000) return konversi(Math.floor(n / 1000000000)) + ' milyar' + (n % 1000000000 !== 0 ? ' ' + konversi(n % 1000000000) : '');
      return '';
    };
    if (nominal <= 0) return 'Nol rupiah';
    const str = `${konversi(nominal).replace(/\s+/g, ' ').trim()} rupiah`;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Cetak Terisolasi Faktur (Print / PDF) - Format Pas 1 Halaman A4
  const handlePrint = () => {
    const invoiceEl = document.getElementById('printable-invoice');
    if (!invoiceEl) {
      window.print();
      return;
    }

    try {
      let printIframe = document.getElementById('print-invoice-iframe');
      if (printIframe) {
        printIframe.remove();
      }

      printIframe = document.createElement('iframe');
      printIframe.id = 'print-invoice-iframe';
      printIframe.style.position = 'fixed';
      printIframe.style.top = '-9999px';
      printIframe.style.left = '-9999px';
      printIframe.style.width = '850px';
      printIframe.style.height = '1100px';
      printIframe.style.border = '0';
      printIframe.style.opacity = '0';
      printIframe.style.pointerEvents = 'none';
      printIframe.style.zIndex = '-9999';
      document.body.appendChild(printIframe);

      const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map((s) => s.outerHTML)
        .join('\n');

      const iframeDoc = printIframe.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(`
        <!DOCTYPE html>
        <html lang="id">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <base href="${window.location.origin}" />
            <title>Faktur Penjualan - ${invoiceNumber}</title>
            ${styles}
            <style>
              @page {
                size: A4 portrait;
                margin: 8mm 12mm;
              }
              *, *::before, *::after {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              html, body {
                background: #ffffff !important;
                background-color: #ffffff !important;
                color: #000000 !important;
                font-family: Arial, Helvetica, sans-serif !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
              }
              #printable-invoice-root {
                width: 100% !important;
                max-width: 800px !important;
                margin: 0 auto !important;
                padding: 4px 8px !important;
                display: block !important;
                background: #ffffff !important;
                page-break-inside: avoid !important;
                page-break-after: avoid !important;
              }
              table {
                border-collapse: collapse !important;
                width: 100% !important;
              }
              th, td {
                border: 1px solid #000000 !important;
              }
              .grid-cols-2 {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
              }
            </style>
          </head>
          <body class="bg-white">
            <div id="printable-invoice-root">
              ${invoiceEl.innerHTML}
            </div>
          </body>
        </html>
      `);
      iframeDoc.close();

      setTimeout(() => {
        try {
          printIframe.contentWindow.focus();
          printIframe.contentWindow.print();
        } catch (err) {
          console.warn('Iframe print error, fallback to window.print():', err);
          window.print();
        }
      }, 350);
    } catch (err) {
      console.warn('Print error, fallback to window.print():', err);
      window.print();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handlePrint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      const printIframe = document.getElementById('print-invoice-iframe');
      if (printIframe) {
        printIframe.remove();
      }
    };
  }, [order]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 print:fixed print:inset-0 print:z-[999999] print:bg-white print:p-0 print:overflow-visible print:block print:backdrop-blur-none">
      
      {/* Outer Dialog Box - Responsif */}
      <div className="bg-white rounded-2xl max-w-[96vw] sm:max-w-4xl w-full shadow-2xl border border-slate-300 overflow-hidden flex flex-col my-2 sm:my-4 max-h-[95vh] print:max-h-none print:h-auto print:shadow-none print:border-none print:rounded-none print:my-0 print:max-w-full print:w-full print:overflow-visible print:static print:block">
        
        {/* Top Control Bar (Hidden when printing) */}
        <div className="p-3 sm:p-3.5 bg-slate-900 text-white flex justify-between items-center shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-600 text-white uppercase tracking-wider">
              Pratinjau Faktur Penjualan
            </span>
            <span className="text-[11px] sm:text-xs text-slate-300 font-mono hidden sm:inline">
              {invoiceNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Tutup dialog faktur"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* AREA DOKUMEN FAKTUR: PERSIS FORMAT GAMBAR & RAPIH TIDAK MEMANJANG */}
        {/* ============================================================== */}
        <div 
          id="printable-invoice" 
          className="p-4 sm:p-6 md:p-8 text-black space-y-1.5 overflow-y-auto flex-1 print:max-h-none print:overflow-visible print:p-0 bg-white font-sans print:block"
        >
          {/* Garis batas atas */}
          <div className="border-t border-black w-full mb-1"></div>

          {/* 1. HEADER KOP: LOGO RESMI + FAKTUR (Kiri) | NAMA PERUSAHAAN + TERINPUT (Kanan) */}
          <div className="flex justify-between items-center py-0.5">
            {/* Kiri: Logo Perusahaan & Tulisan FAKTUR */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 border border-black rounded-lg p-1 flex items-center justify-center shrink-0 bg-white">
                <img 
                  src="/logo-farm.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain" 
                />
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-black tracking-wider uppercase font-sans">
                FAKTUR
              </h1>
            </div>

            {/* Kanan: Nama Perusahaan & Waktu Terinput */}
            <div className="text-right">
              <h2 className="text-sm sm:text-base md:text-lg font-black italic text-black uppercase tracking-wide font-sans">
                {companySettings?.name || 'PT CAHYA AGRO NIAGA TUMBUH INDAH KURNIA'}
              </h2>
              <p className="text-[10px] sm:text-xs text-black font-sans mt-0.5">
                Terinput : {order.orderDate || '21/10/2026, 15:16'}
              </p>
            </div>
          </div>

          {/* Garis batas bawah header */}
          <div className="border-b border-black w-full mt-0.5 mb-2"></div>

          {/* 2. INFORMASI METADATA FAKTUR (DUA KOLOM SEJAJAR - TIDAK MELIPAT KE BAWAH) */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs font-sans text-black leading-tight">
            {/* Kolom Kiri: Nomor, Kepada, Alamat */}
            <div className="space-y-1">
              <div className="flex">
                <span className="w-16 shrink-0 font-normal">Nomor</span>
                <span className="w-2.5 shrink-0">:</span>
                <span className="font-bold font-mono">{invoiceNumber}</span>
              </div>
              <div className="flex">
                <span className="w-16 shrink-0 font-normal">Kepada</span>
                <span className="w-2.5 shrink-0">:</span>
                <span className="font-black text-black">
                  {order.recipientName || order.customerName || 'Penerima'}
                </span>
              </div>
              <div className="flex items-start">
                <span className="w-16 shrink-0 font-normal">Alamat</span>
                <span className="w-2.5 shrink-0">:</span>
                <span className="font-normal text-black break-words leading-tight">
                  {order.shippingAddress || 'Jl. Lingkar Timur No. 73 RT. 31 Kel. Talang Bakung Kec Palmerah Jambi'}
                </span>
              </div>
            </div>

            {/* Kolom Kanan: Tgl Faktur, Keterangan (Term & Salesman Dihapus) */}
            <div className="space-y-1">
              <div className="flex">
                <span className="w-20 shrink-0 font-normal">Tgl Faktur</span>
                <span className="w-2.5 shrink-0">:</span>
                <span className="font-bold text-black">{invoiceDate}</span>
              </div>
              <div className="flex items-start">
                <span className="w-20 shrink-0 font-normal">Keterangan</span>
                <span className="w-2.5 shrink-0">:</span>
                <span className="font-bold uppercase text-black break-words leading-tight">
                  {customerNotes}
                </span>
              </div>
            </div>
          </div>

          {/* 3. TABEL BARANG / PESANAN (KOTAK BERGARIS HITAM TEGAS SESUAI CONTOH) */}
          <div className="overflow-x-auto pt-1.5">
            <table className="w-full border-collapse border border-black text-xs font-sans">
              <thead>
                <tr className="border-b border-black text-black bg-white">
                  <th className="border border-black py-1 px-2.5 text-left font-bold">
                    Nama Barang/Pesanan
                  </th>
                  <th className="border border-black py-1 px-2 text-center font-bold w-14">
                    Jumlah
                  </th>
                  <th className="border border-black py-1 px-2 text-center font-bold w-14">
                    Satuan
                  </th>
                  <th className="border border-black py-1 px-2.5 text-right font-bold w-24 sm:w-28">
                    Harga Satuan
                  </th>
                  <th className="border border-black py-1 px-2 text-center font-bold w-12">
                    Disc.
                  </th>
                  <th className="border border-black py-1 px-2.5 text-right font-bold w-24 sm:w-28">
                    Sub Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => {
                  const qty = Number(it.qty || it.quantity || 1);
                  const price = Number(it.price || 0);
                  const subtotal = qty * price;
                  return (
                    <tr key={idx} className="border-b border-black text-black">
                      <td className="border border-black py-1 px-2.5">
                        <div className="flex items-start gap-2">
                          <span className="w-3.5 shrink-0 font-normal">{idx + 1}</span>
                          <span className="font-normal break-words">
                            {it.name} {it.packagingSize ? `(${it.packagingSize})` : ''}
                          </span>
                        </div>
                      </td>
                      <td className="border border-black py-1 px-2 text-center font-normal">
                        {qty}
                      </td>
                      <td className="border border-black py-1 px-2 text-center font-normal">
                        {it.unit || (it.packagingSize?.includes('Kg') ? 'Dus' : it.packagingSize?.includes('ml') || it.packagingSize?.includes('L') ? 'Botol' : 'Dus')}
                      </td>
                      <td className="border border-black py-1 px-2.5 text-right font-normal font-mono">
                        {price.toLocaleString('id-ID')}
                      </td>
                      <td className="border border-black py-1 px-2 text-center font-normal">
                        {/* Kolom Disc. kosong sesuai contoh gambar */}
                      </td>
                      <td className="border border-black py-1 px-2.5 text-right font-normal font-mono">
                        {subtotal.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4. BAGIAN BAWAH: TERBILANG & KOTAK REKENING (Kiri) | DISCOUNT, PAJAK & TOTAL (Kanan) */}
          <div className="grid grid-cols-2 gap-6 pt-1 font-sans text-xs text-black">
            {/* Kiri: Terbilang Huruf & Kotak Rekening Bank Pembayaran */}
            <div className="space-y-1">
              <p className="text-black font-normal text-xs sm:text-[13px] leading-snug">
                {terbilangRupiah(grandTotal)}
              </p>

              {/* Kotak Rekening Bergaris Hitam Tegas (Hanya BCA: 8575468043) */}
              <div className="border border-black p-2 text-xs text-black space-y-0.5 leading-tight w-full max-w-sm mt-0.5">
                <p className="font-bold">
                  Rek An. {companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}
                </p>
                <p className="font-bold font-mono text-xs sm:text-sm">BCA : 8575468043</p>
                
                <p className="font-bold italic pt-1 text-[10px] sm:text-[11px]">
                  Barang yang sudah dibeli tidak bisa dikembalikan/retur
                </p>
              </div>
            </div>

            {/* Kanan: Subtotal Barang, Ongkos Kirim, Discount Final, Pajak, Total */}
            <div className="space-y-0.5 text-xs pt-0.5">
              <div className="flex justify-between py-0.5">
                <span className="font-normal text-black">Subtotal Barang</span>
                <span className="font-normal font-mono text-black">
                  {subtotalItems.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="font-normal text-black">
                  Ongkos Kirim ({order.shippingCourier?.includes('Mobil') ? 'Mobil Kantor' : order.shippingCourier || 'Mobil Kantor'})
                </span>
                <span className="font-normal font-mono text-black">
                  {shippingCost.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="font-normal text-black">Discount Final</span>
                <span className="font-normal font-mono text-black">0</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="font-normal text-black">Pajak</span>
                <span className="font-normal font-mono text-black">0</span>
              </div>
              <div className="flex justify-between items-baseline pt-1 border-t border-black/30">
                <span className="font-bold text-sm sm:text-base text-black">Total</span>
                <span className="font-bold text-sm sm:text-lg font-mono text-black">
                  {grandTotal.toLocaleString('id-ID')}
                </span>
              </div>
              
              {/* Garis tebal di bawah Total */}
              <div className="border-b-2 border-black w-full pt-0.5"></div>
            </div>
          </div>

          {/* 5. TANDA TANGAN (Kiri: Penerima | Kanan: PT CAHYA AGRO NIAGA TUMBUH INDAH KURNIA) */}
          <div className="grid grid-cols-2 gap-6 pt-5 pb-2 text-center font-sans text-xs text-black">
            {/* Tanda tangan Kiri: Penerima */}
            <div className="flex flex-col items-center justify-between">
              <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">
                Penerima
              </span>
              <div className="h-11 sm:h-12"></div>
              <div className="w-40 sm:w-56 border-b border-black"></div>
              <span className="text-[10px] sm:text-xs font-semibold text-black mt-1">
                ( {order.recipientName || order.customerName || 'Penerima'} )
              </span>
            </div>

            {/* Tanda tangan Kanan: Perusahaan */}
            <div className="flex flex-col items-center justify-between">
              <span className="font-bold text-[11px] sm:text-xs uppercase tracking-tight">
                {companySettings?.name || 'PT CAHYA AGRO NIAGA TUMBUH INDAH KURNIA'}
              </span>
              <div className="h-11 sm:h-12"></div>
              <div className="w-40 sm:w-56 border-b border-black"></div>
              <span className="text-[10px] sm:text-xs text-slate-500 mt-1">
                ( Bagian Administrasi / Keuangan )
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Action Footer (Hidden when printing) */}
        <div className="p-3 sm:p-3.5 bg-slate-100 border-t border-slate-200 flex justify-end gap-2.5 shrink-0 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 py-2 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-5 sm:px-6 py-2 text-xs font-black rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 transition-all active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Faktur (Print / PDF)</span>
          </button>
        </div>

      </div>

    </div>
  );
}
