import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '@/components/Header'
import { CheckCircle2, ImagePlus, Lock, Mail, MapPin, Trash2, UserRound } from 'lucide-react'
import { fetchProfile, updateProfile } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import { useShop } from '@/context/ShopContext'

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
    const { refreshUser } = useShop()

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
                setImagePreview(getImageUrl(data.image) || '')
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
        setSuccessMessage(null)
    }

    const handleAddressChange = (field, value) => {
        setForm((prev) => ({
            ...prev,
            address: { ...prev.address, [field]: value },
        }))
        setSuccessMessage(null)
    }

    const handleImageClick = () => {
        fileInputRef.current?.click()
    }

    const handleImageChange = (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
        setSuccessMessage(null)
    }

    const handleRemovePhoto = () => {
        setImageFile(null)
        setImagePreview('')
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleSave = async (e) => {
        e.preventDefault()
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
            await refreshUser()
            setSuccessMessage(response?.message || 'Saved')
        } catch (err) {
            console.error('Failed to update profile:', err)
            setError('Unable to save changes. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.trim().toUpperCase() || 'MH'

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#fffdfa]">
                <Header />
                <div className="mx-auto max-w-6xl px-4 pt-16 text-center text-stone-500 sm:px-6 lg:px-8">Loading profile...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#fffdfa]">
            <Header />

            <section className="mx-auto max-w-6xl px-4 pb-12 pt-9 sm:px-6 lg:px-8">
                {error && (
                    <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {error}
                    </div>
                )}

                <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
                    <aside className="rounded-[2rem] bg-[#16352c] p-7 text-[#f8f4eb] sm:p-9 lg:sticky lg:top-24">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d9c29e]">Your Market Hall account</p>
                        <h1 className="mt-3 font-display text-4xl leading-[0.95] sm:text-5xl">A place that feels like yours.</h1>
                        <p className="mt-5 max-w-sm text-sm leading-6 text-[#c5d3c7]">
                            Keep your contact and delivery details current, so every market find knows where to go.
                        </p>

                        <div className="mt-9 flex items-center gap-4 border-t border-white/15 pt-6">
                            {imagePreview ? (
                                <img src={imagePreview} alt={`${form.firstName || 'Your'} profile`} className="h-16 w-16 rounded-full border-2 border-[#d9c29e] object-cover" />
                            ) : (
                                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d9c29e] font-display text-2xl text-[#16352c]">{initials}</span>
                            )}
                            <div className="min-w-0">
                                <p className="truncate text-lg font-bold">{form.firstName || 'Your'}{form.lastName ? ` ${form.lastName}` : ''}</p>
                                <p className="mt-1 truncate text-sm text-[#c5d3c7]">{form.email}</p>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4 border-t border-white/15 pt-6 text-sm text-[#dbe5da]">
                            <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d9c29e]" /> Your saved address is used for delivery updates.</p>
                            <p className="flex items-start gap-3"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#d9c29e]" /> Your email is shown here but remains protected from changes.</p>
                        </div>
                    </aside>

                    <form onSubmit={handleSave} className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-[0_14px_40px_rgba(71,57,35,0.05)] sm:p-8">
                        <div className="flex flex-col gap-4 border-b border-stone-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Profile details</p>
                                <h2 className="mt-2 font-display text-3xl text-[#16352c]">Edit your Market Hall profile</h2>
                                <p className="mt-2 text-sm leading-6 text-stone-500">The essentials for a smoother, more personal market experience.</p>
                            </div>
                            {successMessage && (
                                <p role="status" className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#e4efe0] px-3 py-2 text-xs font-bold text-[#315443]">
                                    <CheckCircle2 className="h-4 w-4" /> {successMessage}
                                </p>
                            )}
                        </div>

                        <fieldset className="mt-7">
                            <legend className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">Profile photo</legend>
                            <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-dashed border-[#cfc3b3] bg-[#f9f6f0] p-4 sm:flex-row sm:items-center">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Selected profile preview" className="h-20 w-20 rounded-full object-cover" />
                                ) : (
                                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#dde4d6] text-[#315443]"><UserRound className="h-8 w-8" /></span>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold text-[#16352c]">Put a face to your market notes</p>
                                    <p className="mt-1 text-xs leading-5 text-stone-500">Choose a square image for the clearest preview. JPG, PNG, or WebP.</p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <button
                                        type="button"
                                        onClick={handleImageClick}
                                        className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16352c] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#24483c]"
                                    >
                                        <ImagePlus className="h-4 w-4" /> {imagePreview ? 'Replace' : 'Choose photo'}
                                    </button>
                                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                                    {imagePreview && (
                                        <button
                                            type="button"
                                            onClick={handleRemovePhoto}
                                            aria-label="Remove selected profile photo"
                                            className="rounded-full border border-stone-200 bg-white p-2.5 text-stone-500 transition hover:border-[#b27035] hover:text-[#b27035]"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </fieldset>

                        <fieldset className="mt-8 border-t border-stone-100 pt-7">
                            <legend className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">Account details</legend>
                            <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">First name</span>
                                    <input required value={form.firstName} onChange={(e) => handleFieldChange('firstName', e.target.value)} autoComplete="given-name" className="market-input" />
                                </label>
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Last name</span>
                                    <input value={form.lastName} onChange={(e) => handleFieldChange('lastName', e.target.value)} autoComplete="family-name" className="market-input" />
                                </label>
                                <label className="block sm:col-span-2">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Email address</span>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input readOnly value={form.email} autoComplete="email" className="market-input cursor-not-allowed bg-stone-100 pl-11 text-stone-500" />
                                    </div>
                                    <span className="mt-2 block text-xs leading-5 text-stone-400">This email is tied to your account and can't be changed here.</span>
                                </label>
                            </div>
                        </fieldset>

                        <fieldset className="mt-8 border-t border-stone-100 pt-7">
                            <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                                <MapPin className="h-4 w-4 text-[#b27035]" /> Delivery address
                            </legend>
                            <div className="mt-4 grid gap-5 sm:grid-cols-[0.55fr_1.45fr]">
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">House no.</span>
                                    <input required value={form.address.houseNo} onChange={(e) => handleAddressChange('houseNo', e.target.value)} autoComplete="address-line1" className="market-input" />
                                </label>
                                <label className="block">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Street</span>
                                    <input required value={form.address.street} onChange={(e) => handleAddressChange('street', e.target.value)} className="market-input" />
                                </label>
                                <label className="block sm:col-span-2">
                                    <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">City</span>
                                    <input required value={form.address.city} onChange={(e) => handleAddressChange('city', e.target.value)} autoComplete="address-level2" className="market-input" />
                                </label>
                            </div>
                        </fieldset>

                        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs leading-5 text-stone-400">Your email stays locked to help keep your account secure.</p>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex items-center justify-center gap-2 rounded-full bg-[#b27035] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#925929] disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isSaving ? 'Saving...' : 'Save profile'}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    )
}

export default ProfilePage
