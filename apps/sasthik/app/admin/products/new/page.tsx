'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-hot-toast';
import { Camera, Image as ImageIcon, Plus, ArrowLeft, CheckCircle2, X, Star, Check } from 'lucide-react';
import AdminWrapper from '../../AdminWrapper';

const CATEGORIES = [
  'Earrings',
  'Necklaces',
  'Bangles',
  'Rings',
  'Bridal Sets',
  'Maang Tikka',
  'Bracelets',
  'Anklets',
  'Hair Accessories',
];

const MATERIALS = [
  'Brass (Micro-Gold Plated)',
  'Kundan',
  'Pearl',
  'CZ / American Diamond',
  'Oxidised Silver',
  'Temple Kemp',
];

interface SelectedPhoto {
  id: string;
  file: File;
  preview: string;
}

export default function AddProductPage() {
  const router = useRouter();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<'form' | 'review' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    originalPrice: '',
    stock: '10',
    category: 'Earrings',
    material: 'Brass (Micro-Gold Plated)',
    sku: '',
    size: '',
    weight: '',
    description: '',
  });

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    const remainingSlots = Math.max(0, 10 - photos.length);
    const filesToAdd = fileList.slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      toast.error('Maximum 10 photos per product');
    }

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = event.target?.result as string;
        setPhotos((prev) => [
          ...prev,
          { id: `${Date.now()}-${Math.random()}`, file, preview },
        ]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const setAsPrimary = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((p) => p.id !== id)];
    });
    toast.success('Main cover photo updated');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      originalPrice: '',
      stock: '10',
      category: 'Earrings',
      material: 'Brass (Micro-Gold Plated)',
      sku: '',
      size: '',
      weight: '',
      description: '',
    });
    setPhotos([]);
    setStep('form');
  };

  const handleSubmit = async () => {
    if (photos.length === 0) {
      toast.error('Please add at least 1 product photo');
      return;
    }

    setLoading(true);
    try {
      const productPayload = {
        name: formData.name.trim(),
        category: formData.category,
        price: Number(formData.price),
        ...(formData.originalPrice ? { originalPrice: Number(formData.originalPrice) } : {}),
        description: formData.description.trim(),
        brand: 'sashti',
        storeType: 'sashti',
        status: Number(formData.stock) > 0 ? 'Active' : 'Out of Stock',
        stock: Number(formData.stock) || 0,
        material: formData.material,
        attributes: {
          metalType: formData.material,
          ...(formData.sku ? { sku: formData.sku.trim() } : {}),
          ...(formData.size ? { size: formData.size.trim() } : {}),
          ...(formData.weight ? { weight: Number(formData.weight) } : {}),
        },
      };

      const finalFormData = new FormData();
      finalFormData.append('product', JSON.stringify(productPayload));
      photos.forEach((p, idx) => {
        finalFormData.append('images', p.file, p.file.name || `product-${idx + 1}.jpg`);
      });

      const response = await fetch(`${baseUrl}/products`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: finalFormData,
      });

      const result = await response.json();
      if (response.ok && result.success) {
        toast.success(`Product published with ${photos.length} photo(s)!`);
        setStep('success');
      } else {
        toast.error(result.message || 'Failed to add product');
      }
    } catch {
      toast.error('Connection error with backend');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <AdminWrapper>
        <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 size={42} className="text-brand-emerald" />
          </div>
          <h2 className="font-heading text-4xl font-semibold text-brand-dark mb-3">Published!</h2>
          <p className="text-gray-600 mb-8 max-w-xs mx-auto text-sm leading-relaxed">
            The new piece is now live in the Niralisai catalogue.
          </p>
          <div className="space-y-3 w-full max-w-sm">
            <Button
              onClick={resetForm}
              className="w-full bg-brand-emerald text-white h-14 rounded-full flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.08em] text-xs"
            >
              <Plus size={16} /> Add Next Product
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/admin/products')}
              className="w-full h-14 rounded-full font-semibold uppercase tracking-[0.08em] text-xs border-brand-dark text-brand-dark"
            >
              View Catalogue
            </Button>
          </div>
        </div>
      </AdminWrapper>
    );
  }

  if (step === 'review') {
    return (
      <AdminWrapper>
        <div className="max-w-xl mx-auto py-8 px-5">
          <div className="mb-6">
            <h1 className="font-heading text-3xl font-semibold text-brand-dark">Final Confirmation</h1>
            <p className="text-xs text-brand-silver-deep font-semibold tracking-[0.08em] uppercase">
              Verify {photos.length} photo(s) &amp; details before publishing
            </p>
          </div>

          <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden mb-8">
            <img src={photos[0]?.preview} alt="Main Preview" className="w-full aspect-square object-cover" />
            {photos.length > 1 && (
              <div className="p-3 bg-brand-cream border-t border-silver-border flex gap-2 overflow-x-auto">
                {photos.map((p, idx) => (
                  <img
                    key={p.id}
                    src={p.preview}
                    alt={`Angle ${idx + 1}`}
                    className="w-16 h-16 rounded-lg object-cover border border-silver-border shrink-0"
                  />
                ))}
              </div>
            )}
            <div className="p-6 space-y-3">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-heading text-2xl font-semibold text-brand-dark leading-tight">
                    {formData.name}
                  </h3>
                  <p className="text-xs text-brand-emerald font-semibold uppercase tracking-[0.08em] mt-1">
                    {formData.category} · {formData.material}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-xl font-semibold text-brand-dark">₹{formData.price}</div>
                  {formData.originalPrice && (
                    <div className="text-xs text-gray-500 line-through">₹{formData.originalPrice}</div>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-600 tabular-nums">
                Stock: <strong>{formData.stock}</strong>
                {formData.sku ? ` · SKU: ${formData.sku}` : ''}
                {formData.size ? ` · Size: ${formData.size}` : ''}
                {formData.weight ? ` · Weight: ${formData.weight}g` : ''}
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">{formData.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              onClick={() => setStep('form')}
              className="h-14 rounded-full border-brand-dark text-brand-dark font-semibold uppercase tracking-[0.08em] text-xs"
            >
              <X size={15} className="mr-2" /> Edit
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="h-14 rounded-full bg-brand-emerald text-white font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark"
            >
              {loading ? (
                'Publishing...'
              ) : (
                <>
                  <Check size={15} className="mr-2" /> Publish Piece
                </>
              )}
            </Button>
          </div>
        </div>
      </AdminWrapper>
    );
  }

  return (
    <AdminWrapper>
      <div className="max-w-2xl mx-auto py-8 px-5">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.push('/admin/products')}
            aria-label="Back to products"
            className="p-3 bg-warm-alabaster border border-silver-border rounded-xl text-brand-emerald"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-heading text-3xl font-semibold text-brand-dark">Add New Product</h1>
            <p className="text-xs text-brand-silver-deep font-semibold tracking-[0.08em] uppercase">
              Niralisai Catalogue · Up to 10 Photos
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (photos.length === 0) {
              toast.error('Please upload at least 1 product photo');
              return;
            }
            if (!formData.description.trim()) {
              toast.error('Please enter a product description');
              return;
            }
            setStep('review');
          }}
          className="space-y-6"
        >
          {/* Multi-Image Capture Container */}
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden p-4 space-y-4">
            {photos.length === 0 ? (
              <div className="py-10 rounded-xl bg-brand-cream border border-dashed border-silver-border text-center px-6">
                <div className="w-14 h-14 bg-emerald-light rounded-full flex items-center justify-center mx-auto mb-3">
                  <Camera className="text-brand-emerald" size={26} />
                </div>
                <h3 className="text-sm font-semibold text-brand-dark mb-1">
                  Upload Product Photos (Multiple Angles)
                </h3>
                <p className="text-xs text-gray-500">
                  Select 1 or more photos — Photo 1 is used as the main card cover, Photo 2 enables hover crossfade.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`relative aspect-square rounded-xl overflow-hidden border ${
                      idx === 0 ? 'border-brand-emerald ring-2 ring-brand-emerald/25' : 'border-silver-border'
                    }`}
                  >
                    <img src={p.preview} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(p.id)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-2 right-2 p-1.5 bg-black/65 rounded-full text-white hover:bg-red-600"
                    >
                      <X size={13} />
                    </button>
                    {idx === 0 ? (
                      <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-brand-emerald text-white text-[10px] font-semibold uppercase tracking-wider">
                        Main Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAsPrimary(p.id)}
                        className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-warm-alabaster/95 text-brand-dark text-[10px] font-semibold flex items-center gap-1 hover:bg-brand-emerald hover:text-white"
                      >
                        <Star size={10} /> Set Main
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFilesSelect}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFilesSelect}
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-2 py-3 bg-brand-cream border border-silver-border text-brand-dark rounded-xl text-xs font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald"
              >
                <Camera size={15} /> Add via Camera
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex items-center justify-center gap-2 py-3 bg-brand-cream border border-silver-border text-brand-dark rounded-xl text-xs font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald"
              >
                <ImageIcon size={15} /> Add from Gallery
              </button>
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                Product Name *
              </label>
              <input
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                placeholder="e.g. Royal Kundan Temple Choker"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Selling Price (₹) *
                </label>
                <input
                  name="price"
                  type="number"
                  min={0}
                  required
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark tabular-nums outline-none focus:border-brand-emerald"
                  placeholder="895"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Original MRP (₹)
                </label>
                <input
                  name="originalPrice"
                  type="number"
                  min={0}
                  value={formData.originalPrice}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark tabular-nums outline-none focus:border-brand-emerald"
                  placeholder="1499"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Stock Qty *
                </label>
                <input
                  name="stock"
                  type="number"
                  min={0}
                  required
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark tabular-nums outline-none focus:border-brand-emerald"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Category *
                </label>
                <select
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Material / Plating
                </label>
                <select
                  name="material"
                  value={formData.material}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                >
                  {MATERIALS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  SKU (Optional)
                </label>
                <input
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                  placeholder="NR-CHK-01"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Drop / Size
                </label>
                <input
                  name="size"
                  value={formData.size}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                  placeholder="e.g. 5.5 cm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                  Weight (grams)
                </label>
                <input
                  name="weight"
                  type="number"
                  min={0}
                  value={formData.weight}
                  onChange={handleInputChange}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark tabular-nums outline-none focus:border-brand-emerald"
                  placeholder="12"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                Description *
              </label>
              <textarea
                name="description"
                rows={3}
                required
                value={formData.description}
                onChange={handleInputChange}
                className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark outline-none focus:border-brand-emerald"
                placeholder="Describe craftsmanship, stone setting, and styling..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-emerald text-white py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2"
          >
            Continue to Review <ArrowLeft className="rotate-180" size={16} />
          </button>
        </form>
      </div>
    </AdminWrapper>
  );
}
