import { useState, useRef, useEffect, useCallback } from 'react'
import { router } from '@inertiajs/react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, EyeOff, RotateCcw, Trash2, X } from 'lucide-react'
import AppLayout from '../../shared/layouts/AppLayout'
import { SearchInput } from '../../shared/components'
import CategoryFilter from './components/CategoryFilter'
import api, { getLogoUrl } from '../../shared/services/api'

export default function HiddenProducts() {
    const queryClient = useQueryClient()
    const [alert, setAlert] = useState(null)
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [page, setPage] = useState(1)
    const [loadedProducts, setLoadedProducts] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const loadMoreRef = useRef(null)

    useEffect(() => {
        setLoadedProducts([])
        setHasMore(true)
        setPage(1)
    }, [search, selectedCategory])

    const fetchHiddenProducts = useCallback(async (pageNum) => {
        const res = await api.get('/products/hidden', {
            params: {
                search: search || undefined,
                category_id: selectedCategory !== 'all' ? selectedCategory : undefined,
                page: pageNum,
            },
        })
        return res.data
    }, [search, selectedCategory])

    const { data, isLoading } = useQuery({
        queryKey: ['hidden-products', search, selectedCategory],
        queryFn: () => fetchHiddenProducts(1),
        staleTime: 0,
    })

    useEffect(() => {
        if (!data) return
        const rows = data.products?.data || []
        setLoadedProducts(rows)
        setHasMore(!!data.products?.next_page)
        setPage(1)
    }, [data])

    useEffect(() => {
        if (!loadMoreRef.current) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
                    const nextPage = page + 1
                    setIsLoadingMore(true)
                    fetchHiddenProducts(nextPage)
                        .then((res) => {
                            const more = res.products?.data || []
                            setLoadedProducts((prev) => [...prev, ...more])
                            setHasMore(!!res.products?.next_page)
                            setPage(nextPage)
                        })
                        .finally(() => setIsLoadingMore(false))
                }
            },
            { threshold: 0.1 }
        )
        observer.observe(loadMoreRef.current)
        return () => observer.disconnect()
    }, [hasMore, isLoadingMore, isLoading, page, fetchHiddenProducts])

    const categories = data?.categories || []
    const totalCount = data?.total_count ?? loadedProducts.length

    const restoreMutation = useMutation({
        mutationFn: async (id) => {
            const res = await api.post(`/products/${id}/restore`)
            return res.data
        },
        onSuccess: (resData, id) => {
            setLoadedProducts((prev) => prev.filter((p) => p.id !== id))
            setAlert({ type: 'success', message: resData.message || 'تم استعادة المنتج بنجاح!' })
            queryClient.invalidateQueries({ queryKey: ['hidden-products'] })
            queryClient.invalidateQueries({ queryKey: ['products'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
        onError: (err) => {
            setAlert({ type: 'error', message: err.response?.data?.message || 'حدث خطأ أثناء استعادة المنتج' })
        },
    })

    const deleteMutation = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/products/${id}`)
            return res.data
        },
        onSuccess: (resData, id) => {
            setLoadedProducts((prev) => prev.filter((p) => p.id !== id))
            setAlert({ type: 'success', message: resData.message || 'تم حذف المنتج نهائياً!' })
            queryClient.invalidateQueries({ queryKey: ['hidden-products'] })
            queryClient.invalidateQueries({ queryKey: ['products'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
        onError: (err) => {
            setAlert({ type: 'error', message: err.response?.data?.message || 'لا يمكن حذف هذا المنتج لارتباطه بسجلات سابقة' })
        },
    })

    const handleRestore = (product) => {
        if (window.confirm(`هل تريد استعادة "${product.name}" إلى قائمة المنتجات المتاحة؟`)) {
            restoreMutation.mutate(product.id)
        }
    }

    const handleDelete = (product) => {
        if (window.confirm(`هل أنت متأكد من الحذف النهائي للمنتج "${product.name}"؟`)) {
            deleteMutation.mutate(product.id)
        }
    }

    return (
        <AppLayout title="المنتجات المخفية" subtitle={`إجمالي ${totalCount} منتج مخفي`}>
            {alert && (
                <div
                    className="p-4 rounded-xl text-sm font-semibold text-center mb-6 border transition-all flex items-center justify-between gap-4"
                    style={{
                        backgroundColor: alert.type === 'success' ? '#EBF5EF' : '#FDEEEC',
                        borderColor: alert.type === 'success' ? '#ADCBBB' : '#E8A09A',
                        color: alert.type === 'success' ? '#2E5A44' : '#922B21',
                    }}
                    dir="rtl"
                >
                    <span className="flex-1 text-right">{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="opacity-70 hover:opacity-100 transition-opacity">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="flex flex-col gap-4 mb-6" dir="rtl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 flex overflow-x-auto pb-1 -mb-1">
                        <CategoryFilter
                            categories={categories}
                            selected={selectedCategory}
                            onChange={setSelectedCategory}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => router.visit('/products')}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border border-[#D6D4CE] bg-white text-[#2E5A44] hover:bg-[#EEF4F1] transition-colors flex-shrink-0"
                    >
                        <ArrowRight className="w-4 h-4" />
                        <span>العودة إلى المنتجات</span>
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <SearchInput
                        placeholder="ابحث في المنتجات المخفية..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full sm:w-80"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAE8E2] overflow-hidden shadow-sm" dir="rtl">
                <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                        <thead>
                            <tr className="bg-[#FAF9F6] border-b border-[#EAE8E2]">
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F]">المنتج</th>
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F] hidden sm:table-cell">التصنيف</th>
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F]">سعر البيع</th>
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F] hidden lg:table-cell">التكلفة</th>
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F] hidden md:table-cell">المخزون</th>
                                <th className="px-5 py-3 text-xs font-bold text-[#9A978F] text-left">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F0EEE8]">
                            {isLoading && loadedProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-sm font-semibold text-[#9A978F]">
                                        جاري تحميل المنتجات المخفية...
                                    </td>
                                </tr>
                            ) : loadedProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-2 text-[#9A978F]">
                                            <EyeOff className="w-8 h-8 opacity-40" />
                                            <span className="text-sm font-semibold">لا توجد منتجات مخفية حالياً</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                loadedProducts.map((product) => (
                                    <tr key={product.id} className="hover:bg-[#FAF9F6] transition-colors">
                                        <td className="px-5 py-2.5">
                                            <div className="flex items-center gap-3">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="w-9 h-9 rounded-lg object-cover border border-[#EAE8E2]"
                                                    />
                                                ) : (
                                                    <img
                                                        src={getLogoUrl()}
                                                        alt="logo"
                                                        className="w-9 h-9 rounded-lg object-contain p-0.5 border border-[#EAE8E2] opacity-40 bg-[#EEF4F1]"
                                                    />
                                                )}
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-semibold text-[#1A2D23]">{product.name}</span>
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                                        مخفي
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-2.5 text-sm text-[#7C7870] hidden sm:table-cell">{product.category_name}</td>
                                        <td className="px-5 py-2.5 text-sm font-bold text-[#1A2D23]">{Number(product.price).toFixed(2)} ج.م</td>
                                        <td className="px-5 py-2.5 hidden lg:table-cell">
                                            {product.cost_price > 0 ? (
                                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                                                    {Number(product.cost_price).toFixed(2)} ج.م
                                                </span>
                                            ) : (
                                                <span className="text-xs text-[#B8B5AE]">—</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-2.5 text-sm text-[#7C7870] hidden md:table-cell">
                                            {Number(product.stock).toLocaleString('en-US')} {product.unit}
                                        </td>
                                        <td className="px-5 py-2.5 text-left">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRestore(product)}
                                                    disabled={restoreMutation.isPending}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EEF4F1] text-[#2E5A44] hover:bg-[#D5E6DC] transition-colors"
                                                    title="استعادة المنتج"
                                                >
                                                    <RotateCcw className="w-3.5 h-3.5" />
                                                    <span>استعادة</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product)}
                                                    disabled={deleteMutation.isPending}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#FDEEEC] text-[#C0392B] hover:bg-[#FADBD8] transition-colors"
                                                    title="حذف نهائي"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    <span>حذف نهائي</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {hasMore && (
                <div ref={loadMoreRef} className="h-20 w-full flex items-center justify-center">
                    {isLoadingMore && (
                        <div className="flex items-center gap-2">
                            <div className="animate-spin w-5 h-5 border-2 border-[#2E5A44] border-t-transparent rounded-full" />
                            <span className="text-xs font-semibold text-[#7C7870]">جاري تحميل المزيد...</span>
                        </div>
                    )}
                </div>
            )}
        </AppLayout>
    )
}
