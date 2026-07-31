import { Header } from '@/components/Header'
import { postProduct, updateProduct } from '@/services/service'
import { API_URL } from '@/config/api'
import { X, ImagePlus } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'

const ProductForm = () => {
  const { id } = useParams()
  const isEditing = Boolean(id)

  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [stock, setStock] = useState(0)
  const [photos, setPhotos] = useState(null)
  const [existingImages, setExistingImages] = useState([]) // image paths already saved on the product
  const [error, setError] = useState([])
  const [isLoading, setIsLoading] = useState(isEditing)
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isEditing) return

    async function fetchProduct() {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`)
        const data = await res.json()
        const prod = data.data

        setName(prod.name || '')
        setPrice(prod.price ?? 0)
        setCategory(prod.category || '')
        setDescription(prod.description || '')
        setStock(prod.stock ?? 0)
        setExistingImages(prod.images || [])
      } catch (err) {
        console.error('Failed to load product', err)
        setError([{ msg: 'Failed to load product details' }])
      } finally {
        setIsLoading(false)
      }
    }

    fetchProduct()
  }, [id, isEditing])

  const handleRemoveExistingImage = (imagePath) => {
    setExistingImages((prev) => prev.filter((img) => img !== imagePath))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const product = {
      name,
      price,
      category,
      description,
      stock,
    }

    try {
      if (isEditing) {
        // remaining existing images the user didn't remove, plus any new uploads
        await updateProduct(id, product, photos, existingImages)
        navigate(`/product/${id}`)
        return
      }

      await postProduct(product, photos)
      setCategory('')
      setDescription('')
      setName('')
      setPrice(0)
      setStock(0)
      setPhotos(null)
      setError([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      if (Array.isArray(error.errors)) {
        setError(error.errors)
      } else if (error.message) {
        setError([{ msg: error.message }])
      } else {
        setError([{ msg: isEditing ? 'Failed to update product.' : 'Failed to create product.' }])
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fffdfa]">
        <Header cart={[]} />
        <main className="flex min-h-screen items-center justify-center px-4 pt-[110px]">
          <p className="text-sm text-stone-500">Loading product...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header cart={[]} />

      <main className="px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {error.length > 0 && (
            <div className="mb-4 rounded-2xl bg-rose-50 p-4 text-center text-rose-700">
              {error.map((error, index) => (
                <p key={index} className="text-sm">{error.msg}</p>
              ))}
            </div>
          )}

          <div className="mb-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">
              {isEditing ? 'Update your listing' : 'New market listing'}
            </p>
            <h1 className="mt-2 font-display text-4xl text-[#16352c]">
              {isEditing ? 'Edit Product' : 'Add a New Product'}
            </h1>
            <p className="mt-2 text-sm text-stone-500">
              {isEditing
                ? 'Update the details below and save your changes.'
                : 'Create a product entry with all the details needed for your storefront.'}
            </p>
          </div>

          <div className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Product Name</span>
                  <input name='name' placeholder="Enter product name" value={name} onChange={(e) => setName(e.target.value)} required className="market-input" />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Price</span>
                  <input name='price' type="number" placeholder="Enter price" value={price} onChange={(e) => setPrice(parseFloat(e.target.value))} required className="market-input" />
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Description</span>
                <textarea
                  className="market-input min-h-28 resize-y py-3"
                  placeholder="Enter product description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </label>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">
                    {isEditing ? 'Add More Photos' : 'Photos'}
                    {isEditing && <span className="ml-1 font-normal text-stone-400">(optional)</span>}
                  </span>
                  <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#cfc3b3] bg-[#f9f6f0] p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eee7dc] text-[#b27035]">
                      <ImagePlus className="h-4 w-4" />
                    </span>
                    <input
                      ref={fileInputRef}
                      type='file'
                      name='photos'
                      multiple
                      accept="image/jpeg, image/png, image/jpg"
                      onChange={(e) => setPhotos(e.target.files)}
                      required={!isEditing && existingImages.length === 0}
                      className="w-full text-xs text-stone-600 file:mr-3 file:rounded-full file:border-0 file:bg-[#eee7dc] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#16352c]"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Category</span>
                  <select
                    name="category"
                    className="market-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select a category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothings">Clothings</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Sports">Sports</option>
                    <option value="Kitchen">Kitchen</option>
                  </select>
                </label>
              </div>

              {isEditing && existingImages.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Current Photos</span>
                  <p className="text-xs text-stone-500">Click the X to remove a photo. Removed photos are deleted when you save.</p>
                  <div className="flex flex-wrap gap-3">
                    {existingImages.map((imagePath) => (
                      <div key={imagePath} className="group relative h-24 w-24 shrink-0">
                        <img
                          src={imagePath}
                          alt="Product"
                          className="h-24 w-24 rounded-xl border border-stone-200 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingImage(imagePath)}
                          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-700"
                          aria-label="Remove photo"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {existingImages.length === 0 && (
                    <p className="text-xs font-semibold text-amber-600">
                      All existing photos removed — add at least one new photo above.
                    </p>
                  )}
                </div>
              )}

              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Stock</span>
                <input name='quantity' type="number" placeholder="Enter stock quantity" value={stock} onChange={(e) => setStock(parseInt(e.target.value))} required className="market-input" />
              </label>

              <button type="submit" className="w-full rounded-full bg-[#b27035] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#925929]">
                {isEditing ? 'Save Changes' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ProductForm
