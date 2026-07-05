import { useEffect,useState } from "react"
import HomePage from "./pages/home/HomePage.jsx"
import ProductPage from "./pages/home/ProductPage.jsx"
import axios from "axios"
import { Route,Routes } from "react-router"
import CheckoutPage from './pages/checkout/CheckoutPage.jsx'
import OrderPage from './pages/OrderPage.jsx'
import TrackingPage from './pages/TrackingPage.jsx'
import Signup from './pages/Signup.jsx'
import Login from "./pages/Login.jsx"
import ProductForm from "./pages/ProductForm.jsx"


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
        {/* <Route path='/checkout' element={<CheckoutPage cart={cart} fetchCart={fetchCart}/>} />
        <Route path='/orders' element={<OrderPage cart={cart} />} />
        <Route path='/tracking' element={<TrackingPage />} /> * */}
        <Route path='/signup' element={<Signup />} />
        <Route path='/login' element={<Login />} />
        <Route path='/add-product' element={<ProductForm />} />
    </Routes>
    </>
  )
}

export default App
