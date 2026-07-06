'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector, useDispatch } from 'react-redux'
import { motion } from 'framer-motion'
import { CreditCard, Truck, MapPin, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RootState } from '@/store'
import { clearCart } from '@/store/slices/cartSlice'
import { formatPrice } from '@/lib/utils'
import { mainApi } from '@/services/mainApi'

const CheckoutPage = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const cart = useSelector((state: RootState) => state.cart)

  const [step, setStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)

  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  })

  const [paymentMethod, setPaymentMethod] = useState('cod')

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingAddress(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handlePlaceOrder = async () => {
    setIsProcessing(true)

    try {
      const orderData = {
        items: cart.items.map(item => ({
          product_id: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        shipping_address: {
          ...shippingAddress,
          zip_code: shippingAddress.zipCode
        },
        payment_method: paymentMethod,
        subtotal: cart.subtotal,
        tax: cart.tax,
        shipping: cart.shipping,
        discount: cart.discount,
        total: cart.total,
      }

      const response = await mainApi.createOrder(orderData)
      
      dispatch(clearCart())
      toast.success('Order placed successfully!')
      
      router.push(`/order-success?orderId=${response.id}`)
    } catch (error: any) {
      console.error('Order error:', error)
      toast.error(error.message || 'Failed to place order')
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (cart.items.length === 0) {
      router.push('/cart')
    }
  }, [cart.items.length, router])

  if (cart.items.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            {[
              { num: 1, label: 'Shipping' },
              { num: 2, label: 'Payment' },
              { num: 3, label: 'Review' },
            ].map((s, index) => (
              <React.Fragment key={s.num}>
                <div className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      step >= s.num
                        ? 'bg-primary text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {s.num}
                  </div>
                  <span className="ml-2 hidden sm:block">{s.label}</span>
                </div>
                {index < 2 && (
                  <div
                    className={`w-16 h-1 mx-4 ${
                      step > s.num ? 'bg-primary' : 'bg-gray-300'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Shipping Address */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        name="name"
                        placeholder="Full Name"
                        value={shippingAddress.name}
                        onChange={handleAddressChange}
                        required
                      />
                      <Input
                        name="phone"
                        placeholder="Phone Number"
                        value={shippingAddress.phone}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>
                    <Input
                      name="email"
                      type="email"
                      placeholder="Email Address"
                      value={shippingAddress.email}
                      onChange={handleAddressChange}
                      required
                    />
                    <Input
                      name="address"
                      placeholder="Street Address"
                      value={shippingAddress.address}
                      onChange={handleAddressChange}
                      required
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        name="city"
                        placeholder="City"
                        value={shippingAddress.city}
                        onChange={handleAddressChange}
                        required
                      />
                      <Input
                        name="state"
                        placeholder="State"
                        value={shippingAddress.state}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        name="zipCode"
                        placeholder="ZIP Code"
                        value={shippingAddress.zipCode}
                        onChange={handleAddressChange}
                        required
                      />
                      <Input
                        name="country"
                        placeholder="Country"
                        value={shippingAddress.country}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>
                    <Button
                      onClick={() => setStep(2)}
                      className="w-full"
                      disabled={!shippingAddress.name || !shippingAddress.phone || !shippingAddress.address}
                    >
                      Continue to Payment
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Step 2: Payment Method */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cash on Delivery */}
                    <div
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'border-primary bg-primary/5 dark:bg-primary/20'
                          : 'border-gray-300 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">💵</div>
                          <div>
                            <h4 className="font-semibold">Cash on Delivery</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Pay when you receive the product
                            </p>
                          </div>
                        </div>
                        {paymentMethod === 'cod' && (
                          <CheckCircle className="h-6 w-6 text-primary" />
                        )}
                      </div>
                    </div>

                    {/* UPI Payment */}
                    <div
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'upi'
                          ? 'border-primary bg-primary/5 dark:bg-primary/20'
                          : 'border-gray-300 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">📱</div>
                          <div>
                            <h4 className="font-semibold">UPI Payment</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Pay instantly using UPI
                            </p>
                          </div>
                        </div>
                        {paymentMethod === 'upi' && (
                          <CheckCircle className="h-6 w-6 text-primary" />
                        )}
                      </div>
                    </div>

                    {/* Card Payment */}
                    <div
                      onClick={() => setPaymentMethod('card')}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'card'
                          ? 'border-primary bg-primary/5 dark:bg-primary/20'
                          : 'border-gray-300 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">💳</div>
                          <div>
                            <h4 className="font-semibold">Credit/Debit Card</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Pay securely with your card
                            </p>
                          </div>
                        </div>
                        {paymentMethod === 'card' && (
                          <CheckCircle className="h-6 w-6 text-primary" />
                        )}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button onClick={() => setStep(1)} variant="outline" className="flex-1">
                        Back
                      </Button>
                      <Button onClick={() => setStep(3)} className="flex-1">
                        Review Order
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Step 3: Review Order */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Shipping Address Review */}
                <Card>
                  <CardHeader>
                    <CardTitle>Shipping Address</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold">{shippingAddress.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {shippingAddress.address}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {shippingAddress.phone}
                    </p>
                    <Button onClick={() => setStep(1)} variant="outline" size="sm" className="mt-4">
                      Edit Address
                    </Button>
                  </CardContent>
                </Card>

                {/* Payment Method Review */}
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {paymentMethod === 'cod' ? '💵' : paymentMethod === 'upi' ? '📱' : '💳'}
                      </span>
                      <span className="font-semibold">
                        {paymentMethod === 'cod'
                          ? 'Cash on Delivery'
                          : paymentMethod === 'upi'
                          ? 'UPI Payment'
                          : 'Credit/Debit Card'}
                      </span>
                    </div>
                    <Button onClick={() => setStep(2)} variant="outline" size="sm" className="mt-4">
                      Change Payment
                    </Button>
                  </CardContent>
                </Card>

                {/* Order Items */}
                <Card>
                  <CardHeader>
                    <CardTitle>Order Items</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Qty: {item.quantity} × {formatPrice(item.price)}
                          </p>
                        </div>
                        <div className="font-bold">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button onClick={() => setStep(2)} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                    className="flex-1 bg-gradient-to-r from-primary to-accent"
                  >
                    {isProcessing ? 'Processing...' : 'Place Order'}
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Subtotal ({cart.totalItems} items)</span>
                      <span>{formatPrice(cart.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Tax</span>
                      <span>{formatPrice(cart.tax)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Shipping</span>
                      <span>
                        {cart.shipping === 0 ? (
                          <Badge className="bg-green-100 text-green-800">FREE</Badge>
                        ) : (
                          formatPrice(cart.shipping)
                        )}
                      </span>
                    </div>
                    {cart.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span>-{formatPrice(cart.discount)}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4 flex justify-between text-xl font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(cart.total)}</span>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Truck className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800 dark:text-blue-300">
                        <p className="font-semibold mb-1">Estimated Delivery</p>
                        <p>3-5 business days</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
