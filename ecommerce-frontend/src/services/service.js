import { API_URL } from '@/config/api'

function catalogQueryString(filters = {}) {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value))
        }
    })
    return params.toString()
}

export async function postRegisterUser(user) {
    try {
        const response = await fetch(`${API_URL}/api/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Send cookies so the backend can read the session
            body: JSON.stringify(user)
        })

        const data = await response.json()
        if (!response.ok) {
            throw data
        }

        return data
    } catch (error) {
        console.error('Error registering user:', error)
        throw error
    }
}

export async function postLogoutSession(){
        try {
        const response = await fetch(`${API_URL}/api/auth/logout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Send cookies so the backend can read the session
            
        })

        const data = await response.json()
        if (!response.ok) {
            throw data
        }

        return data
    } catch (error) {
        console.error('Error registering user:', error)
        throw error
    }
}

export async function fetchCurrentUser() {
    try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Send cookies so the backend can read the session
        })

        if (response.status === 401) {
            return { user: null }
        }

        const data = await response.json()
        if (!response.ok) {
            return { user: null }
        }

        return data
    } catch (error) {
        console.error('Error fetching current session user:', error)
        return { user: null }
    }
}

export async function postLoginUser(user) {
    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Send cookies so the backend can read the session
            body: JSON.stringify(user)
        })

        const data = await response.json()
        if (!response.ok) {
            throw data
        }
        return data

    } catch (error) {
        console.error('Error logging in user:', error)
        throw error
    }
}

export async function fetchProducts(retries = 2, filters = {}){
    try {
        const query = catalogQueryString(filters)
        const response = await fetch(`${API_URL}/api/products${query ? `?${query}` : ''}`,{
            method : 'GET',
            headers : {
                "Content-Type"  : "application/json"
            },
            credentials: 'include' // Include browser cookies for session-based requests
        })

        const data = await response.json()
        if(!response.ok){
            throw new Error(data.errors?.[0]?.msg || 'Failed to Fetch Products')
        }

        return data
    } catch (err) {
        // The backend host can briefly return errors right after waking
        // from idle (e.g. Mongoose still reconnecting). Retry a couple
        // times with a short delay before actually failing, instead of
        // showing an error to the user on the very first blip.
        if (retries > 0) {
            await new Promise((resolve) => setTimeout(resolve, 1200))
            return fetchProducts(retries - 1, filters)
        }
        throw err
    }
}
export async function fetchCart(){
    const response=await fetch(`${API_URL}/api/cart`,{
        method : 'GET',
        headers : {
            "Content-Type" : 'application/json'
        },
        credentials: 'include' // Include the session cookie when fetching the user's cart
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : {}

    if(response.status === 401){
        return { data: null }
    }

    if(!response.ok){
        throw new Error(data.message || data.errors?.[0]?.msg || data.errors?.msg || 'Failed to fetch cart')
    }

    return data
}


export async function postProduct(product, photos){

    try{
        const formData = new FormData()
        formData.append('name', product.name)
        formData.append('price', product.price)
        formData.append('category', product.category)
        formData.append('description', product.description)
        formData.append('stock', product.stock)
        
        // Add files
        if (photos) {
            for (let i = 0; i < photos.length; i++) {
                formData.append('photos', photos[i])
            }
        }

        const response=await fetch(`${API_URL}/api/products`,{
            method : "POST",
            credentials: 'include', // Include the session cookie for protected requests
            body : formData
        })

        const data=await response.json()
        if(!response.ok){
            throw data
        }
        return data
    }catch(error){
        console.error('Error posting product:', error)
        throw error
    }
}

export async function addItemToCart(productId,quantity){
    try{
        const response = await fetch(`${API_URL}/api/cart`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ productId,quantity })
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to add item to cart')
        }

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Authentication required')
            }
            throw new Error(data.message || data.errors?.msg || 'Failed to add item to cart')
        }

        return data
    } catch (error) {
        console.error('Error adding item to cart:', error)
        throw error
    }
}

export async function getDeliveryOptions(productId){
    
    const response=await fetch(`${API_URL}/api/delivery-options/${productId}`,{
        method : 'GET',
        headers : {
            "Content-Type" : 'application/json'
        },
        credentials: 'include' // Include the session cookie when fetching the user's cart
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : {}

    if(!response.ok){
        throw new Error(data.message || data.errors?.[0]?.msg || data.errors?.msg || 'Failed to fetch cart')
    }

    return data
}

export async function updateDeliveryOptionForProduct(productId,selectedOption){
        const response=await fetch(`${API_URL}/api/delivery-options/${productId}`,{
        method : 'POST',
        headers : {
            "Content-Type" : 'application/json'
        },
        body: JSON.stringify({selectedOption}),
        credentials: 'include' // Include the session cookie when fetching the user's cart
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : {}

    if(!response.ok){
        throw new Error(data.message || data.errors?.[0]?.msg || data.errors?.msg || 'Failed to fetch cart')
    }

    return data
}

export async function updateProductQuantity(productId,quantity){
        const response=await fetch(`${API_URL}/api/cart/update`,{
        method : 'PUT',
        headers : {
            "Content-Type" : 'application/json'
        },
        body: JSON.stringify({productId,quantity}),
        credentials: 'include' // Include the session cookie when fetching the user's cart
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : {}

    if(!response.ok){
        throw new Error(data.message || data.errors?.[0]?.msg || data.errors?.msg || 'Failed to fetch cart')
    }

    return data
}

const mapServerItemsToLocalItems=(user)=>{
    return{
        id : user._id,
        firstName : user.firstName,
        lastName : user.lastName,
        email:user.email,
        password : user.password,
        houseNo : user.houseNo,
        streetNo : user.streetNo,
        city : user.city
    }
}

export async function fetchPaymentSummary(){
    const response=await fetch(`${API_URL}/api/payment-summary`,{
        method : 'GET',
        headers : {
            "Content-Type" : 'application/json'
        },
        credentials: 'include' // Include the session cookie when fetching the user's cart
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : {}

    if(!response.ok){
        throw new Error(data.message || data.errors?.[0]?.msg || data.errors?.msg || 'Failed to fetch cart')
    }

    return data
}

export async function removeItemFromCart(productId){
    try{
        const response = await fetch(`${API_URL}/api/cart/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to add item to cart')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to add item to cart')
        }
        
    } catch (error) {
        console.error('Error adding item to cart:', error)
        throw error
    }
}


export async function fetchOrder(role){
    try{
        const response = await fetch(`${API_URL}/api/order/${role}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to fetch orders')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to fetch orders')
        }

        return data
    } catch (error) {
        console.error('Error fetching orders:', error)
        throw error
    }
}

export async function placeOrder(){
    try {
        const response = await fetch(`${API_URL}/api/order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to place order')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to place order')
        }

        return data
    } catch (error) {
        console.error('Error placing order:', error)
        throw error
    }
}

export async function postReview(review,productId){
    try {
        const response = await fetch(`${API_URL}/api/review/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body : JSON.stringify(review)
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to place order')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to place order')
        }

        return data
    } catch (error) {
        console.error('Error placing order:', error)
        throw error
    }
}

export async function getReview(productId){
    try {
        const response = await fetch(`${API_URL}/api/review/${productId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to place order')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to place order')
        }

        return data
    } catch (error) {
        console.error('Error placing order:', error)
        throw error
    }
}

export async function addToWishList(productId){
    try{

    
    const response=await fetch(`${API_URL}/api/wishlist/${productId}`,{
        method : 'PUT',
        headers : {
            'Content-Type'  : 'application/json'
        },

        credentials : 'include'
    })

    
    if (!response.ok) {
        throw new Error(data.message || data.errors?.msg || 'Failed to place order')
    }

    let data ={}
    const text=await response.text()

    try {
        data = text ? JSON.parse(text)  : {}

    } catch{
        throw new Error(text || 'Failed to place order')
    }
    
        return data

    }catch(error){
        console.log('Error while adding product to wishList : ',error)
    }
}

    // Start a conversation about a product. Calls backend POST `/api/chat/start`
    // with `{ productId }`. Expects JSON `{ conversation }` on success.
    export async function startConversation(productId){
        try{
            const response = await fetch(`${API_URL}/api/chat/start`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ productId })
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to start conversation')
            }

            return data
        }catch(error){
            console.error('Failed to start conversation:', error)
            throw error
        }
    }

    export async function fetchWishList(){
        try{
            const response = await fetch(`${API_URL}/api/wishlist`,{
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to start conversation')
            }

            return data
        }catch(error){
            console.error('Failed to start conversation:', error)
            throw error
        }
    }

    export async function removeFromWishList(productId){
        try{
            const response = await fetch(`${API_URL}/api/wishlist/${productId}`,{
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to start conversation')
            }

            return data
        }catch(error){
            console.error('Failed to start conversation:', error)
            throw error
        }
    }

export async function getMyNotifications(){
        try{
            const response = await fetch(`${API_URL}/api/notifications`,{
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to start conversation')
            }

            return data
        }catch(error){
            console.error('Failed to start conversation:', error)
            throw error
        }
}

  export async function markNotificationRead(notificationId){
        try{
            const response = await fetch(`${API_URL}/api/notifications/${notificationId}/read`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to mark notification read')
            }

            return data
        }catch(error){
            console.error('Failed to mark notification read:', error)
            throw error
        }
    }

    // Marks everything as read in one go — used by the "Mark all as read" button.
    export async function markAllNotificationsRead(){
        try{
            const response = await fetch(`${API_URL}/api/notifications/read-all`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
            })

            const text = await response.text()
            const data = text ? JSON.parse(text) : {}

            if(!response.ok){
                throw new Error(data.message || 'Failed to mark all notifications read')
            }

            return data
        }catch(error){
            console.error('Failed to mark all notifications read:', error)
            throw error
        }
    }

export async function getProductsByCategory(category, filters = {}){
    try{
        const query = catalogQueryString(filters)
        const response = await fetch(`${API_URL}/api/products/category/${encodeURIComponent(category)}${query ? `?${query}` : ''}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        const data = text ? JSON.parse(text) : {}

        if(!response.ok){
            throw new Error(data.message || 'Failed to load products by category')
        }

        return data
    }catch(error){
        console.error('Failed to load products by category:', error)
        throw error
    }
}

export async function getUsers(){
    try{
        const response = await fetch(`${API_URL}/api/admin/users`, {   // ← updated path
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        const data = text ? JSON.parse(text) : {}

        if(!response.ok){
            throw new Error(data.message || 'Failed to load products by category')
        }

        return data
    }catch(error){
        console.error('Failed to load products by category:', error)
        throw error
    }
}

export async function deleteUser(userId){
    try{
        const response = await fetch(`${API_URL}/api/admin/delete`, {   // ← updated path
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body :JSON.stringify({userId})
        })

        const text = await response.text()
        const data = text ? JSON.parse(text) : {}

        if(!response.ok){
            throw new Error(data.message || 'Failed to load products by category')
        }

        return data
    }catch(error){
        console.error('Failed to load products by category:', error)
        throw error
    }
}

export async function deleteProduct(productId){
        try{
        const response = await fetch(`${API_URL}/api/admin/delete/product/${productId}`, {   // ← updated path
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body :JSON.stringify({productId})
        })

        const text = await response.text()
        const data = text ? JSON.parse(text) : {}

        if(!response.ok){
            throw new Error(data.message || 'Failed to load products by category')
        }

        return data
    }catch(error){
        console.error('Failed to load products by category:', error)
        throw error
    }
}

export async function fetchProfile() {
    const response = await fetch(`${API_URL}/api/profile`, {
        credentials: 'include',
    })
    const text = await response.text()
    const data = text ? JSON.parse(text) : {}
    if (!response.ok) throw new Error(data.message || 'Failed to load profile')
    return data
}

export async function updateProfile(formData) {
    const response = await fetch(`${API_URL}/api/profile`, {
        method: 'PUT',
        credentials: 'include',
        body: formData, // FormData — don't set Content-Type, the browser sets the multipart boundary
    })
    const text = await response.text()
    const data = text ? JSON.parse(text) : {}
    if (!response.ok) throw new Error(data.message || 'Failed to update profile')
    return data
}

export async function fetchSoldProducts() {
    const response = await fetch(`${API_URL}/api/order/sold/products`, {
        credentials: 'include',
    })
    const text = await response.text()
    const data = text ? JSON.parse(text) : {}
    if (!response.ok) throw new Error(data.message || 'Failed to fetch sold products')
    return data
}

export async function updateProduct(id, product, photos, existingImages) {
    const formData = new FormData()
    Object.entries(product).forEach(([key, value]) => formData.append(key, value))

    // paths of existing images the user chose to KEEP
    existingImages.forEach((imagePath) => formData.append('existingImages', imagePath))

    if (photos) {
        Array.from(photos).forEach((file) => formData.append('images', file))
    }

    const response = await fetch(`${API_URL}/api/products/edit/${id}`, {
        method: 'PUT',
        credentials: 'include',
        body: formData,
    })
    const text = await response.text()
    const data = text ? JSON.parse(text) : {}
    if (!response.ok) throw new Error(data.message || 'Failed to update product')
    return data
}

export async function postReport(productId,userId, report){
    try {
        const response = await fetch(`${API_URL}/api/products/report/${productId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({productId,userId,report})
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to submit report')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to submit report')
        }

        return data
    } catch (error) {
        console.error('Error submitting report:', error)
        throw error
    }
}

export async function getReports(){
    try {
        const response = await fetch(`${API_URL}/api/admin/reports`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to load reports')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to load reports')
        }

        return data
    } catch (error) {
        console.error('Error loading reports:', error)
        throw error
    }
}

export async function resolveReport(reportId){
    try {
        const response = await fetch(`${API_URL}/api/admin/reports/${reportId}/resolve`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
        })

        const text = await response.text()
        let data = {}

        try {
            data = text ? JSON.parse(text) : {}
        } catch {
            throw new Error(text || 'Failed to resolve report')
        }

        if (!response.ok) {
            throw new Error(data.message || data.errors?.msg || 'Failed to resolve report')
        }

        return data
    } catch (error) {
        console.error('Error resolving report:', error)
        throw error
    }
}

// Live search-as-you-type. `limit` controls how many results come back —
// pass a small number (~6) for a header autocomplete dropdown, or a
// larger one for a full results grid.
export async function searchProducts(query, limit = 20, filters = {}){
    const params = new URLSearchParams(catalogQueryString({ ...filters, q: query, limit }))
    const response = await fetch(`${API_URL}/api/products/search?${params.toString()}`, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json"
        },
        credentials: 'include'
    })

    const data = await response.json()
    if (!response.ok) {
        throw new Error(data.errors?.[0]?.msg || 'Failed to search products')
    }

    return data
}