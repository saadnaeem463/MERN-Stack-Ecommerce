import Product from "./home/Product"

const CategoryGrid = ({ products, onCartUpdated }) => {
    console.log(products)
  return (
    <div className="mt-20 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-6">
        {products.map((product) => (
          <Product key={product.id} product={product} onCartUpdated={onCartUpdated} />
        ))}
      </div>
    </div>
  )
}

export default CategoryGrid