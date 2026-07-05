export const deliveryOptions = [
  {
    _id: "1",
    deliveryDays: 7,
    price: 0,
    createdAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "2",
    deliveryDays: 3,
    price: 9.99,
    createdAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "3",
    deliveryDays: 1,
    price: 35,
    createdAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
  }
]
