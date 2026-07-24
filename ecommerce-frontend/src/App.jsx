import HomePage from "./pages/home/HomePage.jsx"
import ProductPage from "./pages/home/ProductPage.jsx"
import { Route,Routes } from "react-router"
import CheckoutPage from './pages/checkout/CheckoutPage.jsx'
import OrderPage from './pages/OrderPage.jsx'
import TrackingPage from './pages/TrackingPage.jsx'
import Signup from './pages/Signup.jsx'
import Login from "./pages/Login.jsx"
import ProductForm from "./pages/ProductForm.jsx"
import Conversations from './pages/Chat/Conversations.jsx'
import ConversationPage from './pages/Chat/ConversationPage.jsx'
import WishList from "./pages/WishList.jsx"
import ProductsSold from "./pages/ProductsSold.jsx"
import CategoryPage from "./pages/CategoryPage.jsx"
import Users from "./pages/Users.jsx"
import ProfilePage from "./pages/ProfilePage.jsx"
import ReportsPage from "./pages/ReportPage.jsx"



function App() {

    // const [cart,setCart]=useState([])

    //     // const fetchCart=async function(){
    //     // const response=await axios.get('/api/cart-items?expand=product')
    //     //   setCart(response.data)
    //     // }

    // // useEffect(()=>{
    // //     fetchCart()
    // // },[])
  return (
    <>
      <Routes>
         <Route path='/' element={<HomePage />} />
         <Route path='/product/:id' element={<ProductPage />} />
         <Route path='/conversations' element={<Conversations />} />
         <Route path='/conversations/:id' element={<ConversationPage />} />
         <Route path='/checkout' element={<CheckoutPage /> } />
        <Route path='/orders' element={<OrderPage/>} />
        <Route path='/order' element={<OrderPage/>} />
        <Route path='/tracking/:id' element={<TrackingPage />} />
        <Route path='/signup' element={<Signup />} />
        <Route path='/login' element={<Login />} />
        <Route path='/add-product' element={<ProductForm />} />
        <Route path='/edit/:id' element={<ProductForm />} />
        <Route path='/wishlist' element={<WishList />} />
        <Route path='/selling-products' element={<ProductsSold />} />
        <Route path='/category/:cat' element={<CategoryPage />} />
        <Route path='/users-admin' element={<Users />} />
        <Route path='/profile' element={<ProfilePage />} />
        <Route path='/admin/reports' element={<ReportsPage />} />
    </Routes>
    </>
  )
}

export default App
