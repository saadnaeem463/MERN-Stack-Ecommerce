import { Header } from '@/components/Header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { postProduct, updateProduct } from '@/services/service'
import { X } from 'lucide-react'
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
        const res = await fetch(`/api/products/${id}`)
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
      <>
        <Header cart={[]} />
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-24">
          <p className="text-sm text-slate-600">Loading product...</p>
        </main>
      </>
    )
  }

  return (
    <>
      <Header cart={[]} />

      <main className="min-h-screen bg-slate-50 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {error.length > 0 && (
            <div className="mb-4 rounded-md bg-red-50 p-4 text-red-700 text-center">
              {error.map((error, index) => (
                <p key={index} className="text-sm">
                  {error.msg}
                </p>
              ))}
            </div>
          )}
        </div>
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-semibold text-slate-900">
              {isEditing ? 'Edit Product' : 'Add a New Product'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {isEditing
                ? 'Update the details below and save your changes.'
                : 'Create a product entry with all the details needed for your storefront.'}
            </p>
          </div>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-6 py-5">
              <CardTitle className="text-xl">Product Details</CardTitle>
              <CardDescription>
                {isEditing
                  ? 'Update any fields you want to change, then save.'
                  : 'Fill out the required information below to publish a new item.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 py-6">
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Product Name</label>
                    <Input name='name' placeholder="Enter product name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Price</label>
                    <Input name='price' type="number" placeholder="Enter price" value={price} onChange={(e) => setPrice(parseFloat(e.target.value))} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <textarea
                    className="min-h-28 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none"
                    placeholder="Enter product description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      {isEditing ? 'Add More Photos' : 'Photos'}
                      {isEditing && <span className="ml-1 font-normal text-slate-400">(optional)</span>}
                    </label>
                    <Input
                      ref={fileInputRef}
                      type='file'
                      name='photos'
                      multiple
                      accept="image/jpeg, image/png, image/jpg"
                      onChange={(e) => setPhotos(e.target.files)}
                      required={!isEditing && existingImages.length === 0}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Category</label>
                    <select
                      name="category"
                      className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none"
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
                  </div>
                </div>

                {isEditing && existingImages.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Current Photos</label>
                    <p className="text-xs text-slate-500">Click the X to remove a photo. Removed photos are deleted when you save.</p>
                    <div className="flex flex-wrap gap-3">
                      {existingImages.map((imagePath) => (
                        <div key={imagePath} className="group relative h-24 w-24 shrink-0">
                          <img
                            src={imagePath}
                            alt="Product"
                            className="h-24 w-24 rounded-lg border border-slate-200 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(imagePath)}
                            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                            aria-label="Remove photo"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    {existingImages.length === 0 && (
                      <p className="text-xs font-medium text-amber-600">
                        All existing photos removed — add at least one new photo above.
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Stock</label>
                  <Input name='quantity' type="number" placeholder="Enter stock quantity" value={stock} onChange={(e) => setStock(parseInt(e.target.value))} required />
                </div>

                <Button type="submit" className="w-full">
                  {isEditing ? 'Save Changes' : 'Save Product'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  )
}

export default ProductForm