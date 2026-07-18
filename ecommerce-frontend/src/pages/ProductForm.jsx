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
import { postProduct } from '@/services/service'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'

const ProductForm = () => {

  const[name,setName]=useState('')
  const[price,setPrice]=useState(0)
  const[category,setCategory]=useState('')
  const[quantity,setQuantity]=useState(0)
  const[description,setDescription]=useState('')
  const[stock,setStock]=useState(0)
  const[photos,setPhotos]=useState(null)
  const[error,setError]=useState([])
  const fileInputRef = useRef(null)
  const navigate=useNavigate()

  const handleSubmit= async(e)=>{
      e.preventDefault()

      const product= {
        name,
        price,
        category,
        quantity,
        description,
        stock
      }
      try{
        const response=await postProduct(product, photos)
        setCategory('')
        setDescription('')
        setName('')
        setPrice(0)
        setQuantity(0)
        setStock(0)
        setPhotos(null)
        setError([])
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        // navigate('/')
      }catch(error){
        if(Array.isArray(error.errors)){
          setError(error.errors)
        } else if (error.message) {
          setError([{ msg: error.message }])
        } else {
          setError([{ msg: 'Signup failed. Please try again.' }])
        }
      }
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
            <h1 className="text-3xl font-semibold text-slate-900">Add a New Product</h1>
            <p className="mt-2 text-sm text-slate-600">
              Create a product entry with all the details needed for your storefront.
            </p>
          </div>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-6 py-5">
              <CardTitle className="text-xl">Product Details</CardTitle>
              <CardDescription>
                Fill out the required information below to publish a new item.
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
                    <label className="text-sm font-medium text-slate-700">Photos</label>
                    <Input ref={fileInputRef} type='file' name='photos'
                    multiple
                    accept="image/jpeg, image/png , image/jpg"
                    onChange={(e) => setPhotos(e.target.files)}
                    required />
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

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Stock</label>
                  <Input name='quantity' type="number" placeholder="Enter stock quantity" value={stock} onChange={(e) => setStock(parseInt(e.target.value))} required />
                </div>

                <Button type="submit" className="w-full">
                  Save Product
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