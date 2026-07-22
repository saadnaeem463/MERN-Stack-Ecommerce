import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '@/components/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { User, Package, Heart, LogOut, Camera } from 'lucide-react'
import { fetchProfile, updateProfile } from '@/services/service'

const ProfilePage = () => {
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: {
            houseNo: '',
            street: '',
            city: '',
        },
    })
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState(null)
    const [successMessage, setSuccessMessage] = useState(null)

    const fileInputRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const response = await fetchProfile()
                const data = response?.data || {}

                setForm({
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    email: data.email || '',
                    address: {
                        houseNo: data.address?.houseNo || '',
                        street: data.address?.street || '',
                        city: data.address?.city || '',
                    },
                })
                setImagePreview(data.image || 'images/profile/placeholder.png')
            } catch (err) {
                console.error('Failed to load profile:', err)
                setError('Unable to load profile. Please try again.')
            } finally {
                setIsLoading(false)
            }
        }

        loadProfile()
    }, [])

    const handleFieldChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    const handleAddressChange = (field, value) => {
        setForm((prev) => ({
            ...prev,
            address: { ...prev.address, [field]: value },
        }))
    }

    const handleImageClick = () => {
        fileInputRef.current?.click()
    }

    const handleImageChange = (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
    }

    const handleSave = async () => {
        setIsSaving(true)
        setError(null)
        setSuccessMessage(null)

        try {
            const formData = new FormData()
            formData.append('firstName', form.firstName)
            formData.append('lastName', form.lastName)
            formData.append('houseNo', form.address.houseNo)
            formData.append('street', form.address.street)
            formData.append('city', form.address.city)
            if (imageFile) {
                formData.append('image', imageFile)
            }

            const response = await updateProfile(formData)
            setSuccessMessage(response?.message || 'Profile updated successfully.')
        } catch (err) {
            console.error('Failed to update profile:', err)
            setError('Unable to save changes. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('ecommerceUser')
        navigate('/login')
    }

    const navItems = [
        { label: 'Profile', icon: User, active: true, onClick: () => {} },
        { label: 'Orders', icon: Package, active: false, onClick: () => navigate('/orders') },
        { label: 'Wishlist', icon: Heart, active: false, onClick: () => navigate('/wishlist') },
    ]

    return (
        <>
            <Header />

            <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row">
                    {/* Sidebar */}
                    <aside className="w-full shrink-0 lg:w-64">
                        <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
                            <nav className="space-y-1">
                                {navItems.map(({ label, icon: Icon, active, onClick }) => (
                                    <button
                                        key={label}
                                        onClick={onClick}
                                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                                            active
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </button>
                                ))}

                                <div className="my-2 border-t border-gray-100" />

                                <button
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Log out
                                </button>
                            </nav>
                        </div>
                    </aside>

                    {/* Main content */}
                    <main className="flex-1">
                        <div className="mb-6">
                            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                            <p className="mt-1 text-sm text-gray-600">
                                Manage your personal details and shipping address.
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                                {error}
                            </div>
                        )}
                        {successMessage && (
                            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                                {successMessage}
                            </div>
                        )}

                        {isLoading ? (
                            <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-600 shadow-sm">
                                Loading profile...
                            </div>
                        ) : (
                            <Card className="overflow-hidden rounded-3xl border border-gray-200 shadow-sm">
                                <CardContent className="space-y-8 p-6 sm:p-8">
                                    {/* Avatar */}
                                    <div className="flex items-center gap-6">
                                        <div className="group relative h-24 w-24 shrink-0">
                                            <img
                                                src={imagePreview}
                                                alt="Profile"
                                                className="h-24 w-24 rounded-full border border-gray-200 object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleImageClick}
                                                className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100"
                                                aria-label="Change profile photo"
                                            >
                                                <Camera className="h-6 w-6" />
                                            </button>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </div>
                                        <div>
                                            <div className="text-lg font-semibold text-gray-900">
                                                {form.firstName} {form.lastName}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleImageClick}
                                                className="mt-1 text-sm font-medium text-emerald-600 hover:opacity-80"
                                            >
                                                Change photo
                                            </button>
                                        </div>
                                    </div>

                                    {/* Personal details */}
                                    <section>
                                        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
                                            Personal details
                                        </h2>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    First name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.firstName}
                                                    onChange={(e) => handleFieldChange('firstName', e.target.value)}
                                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    Last name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.lastName}
                                                    onChange={(e) => handleFieldChange('lastName', e.target.value)}
                                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    Email address
                                                </label>
                                                <input
                                                    type="email"
                                                    value={form.email}
                                                    disabled
                                                    readOnly
                                                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500"
                                                />
                                                <p className="mt-1 text-xs text-gray-400">Your email can't be changed.</p>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Address */}
                                    <section>
                                        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
                                            Shipping address
                                        </h2>
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    House / flat no.
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.address.houseNo}
                                                    onChange={(e) => handleAddressChange('houseNo', e.target.value)}
                                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    Street
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.address.street}
                                                    onChange={(e) => handleAddressChange('street', e.target.value)}
                                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                                    City
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.address.city}
                                                    onChange={(e) => handleAddressChange('city', e.target.value)}
                                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* Save button */}
                                    <div className="flex justify-end border-t border-gray-100 pt-6">
                                        <Button onClick={handleSave} disabled={isSaving}>
                                            {isSaving ? 'Saving...' : 'Save changes'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </main>
                </div>
            </div>
        </>
    )
}

export default ProfilePage