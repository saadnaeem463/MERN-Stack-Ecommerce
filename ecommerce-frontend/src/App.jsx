import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router"
import { MotionConfig } from "framer-motion"
import { ShopProvider } from "./context/ShopContext.jsx"
import { CartDrawer } from "./components/CartDrawer.jsx"

const HomePage = lazy(() => import("./pages/home/HomePage.jsx"))
const ProductPage = lazy(() => import("./pages/home/ProductPage.jsx"))
const CheckoutPage = lazy(() => import("./pages/checkout/CheckoutPage.jsx"))
const OrderPage = lazy(() => import("./pages/OrderPage.jsx"))
const TrackingPage = lazy(() => import("./pages/TrackingPage.jsx"))
const Signup = lazy(() => import("./pages/Signup.jsx"))
const Login = lazy(() => import("./pages/Login.jsx"))
const ProductForm = lazy(() => import("./pages/ProductForm.jsx"))
const Conversations = lazy(() => import("./pages/Chat/Conversations.jsx"))
const WishList = lazy(() => import("./pages/WishList.jsx"))
const ProductsSold = lazy(() => import("./pages/ProductsSold.jsx"))
const CategoryPage = lazy(() => import("./pages/CategoryPage.jsx"))
const Users = lazy(() => import("./pages/Users.jsx"))
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"))
const ReportsPage = lazy(() => import("./pages/ReportPage.jsx"))
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"))

function App() {
  return (
    <ShopProvider>
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="p-8 text-center text-stone-600" role="status">Loading page...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/conversations" element={<Conversations />} />
            <Route path="/conversations/:id" element={<Conversations />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrderPage />} />
            <Route path="/order" element={<OrderPage />} />
            <Route path="/tracking/:id" element={<TrackingPage />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/add-product" element={<ProductForm />} />
            <Route path="/edit/:id" element={<ProductForm />} />
            <Route path="/wishlist" element={<WishList />} />
            <Route path="/selling-products" element={<ProductsSold />} />
            <Route path="/category/:cat" element={<CategoryPage />} />
            <Route path="/users-admin" element={<Users />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <CartDrawer />
      </MotionConfig>
    </ShopProvider>
  )
}

export default App
