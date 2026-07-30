import Product from "./home/Product"

const CategoryGrid = ({ products, onDeleted }) => {
  return (
    <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <Product key={product._id || product.id} product={product} onDeleted={onDeleted} />
      ))}
    </div>
  )
}

export default CategoryGrid
