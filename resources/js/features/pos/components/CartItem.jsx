import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'

const CartItem = forwardRef(function CartItem(
    {
        index,
        rowIndex,
        item,
        onIncrement,
        onDecrement,
        onQuantityChange,
        onRemove,
        onPriceChange,
        onFocusSearch,
        onReturnToProducts,
        onSwitchRow,
        lastCustomerPriceInfo = null,
    },
    ref
) {
    const [isEditing, setIsEditing] = useState(false)
    const [tempPrice, setTempPrice] = useState(item.price)
    const [tempQty, setTempQty] = useState(item.quantity)

    const rowRef = useRef(null)
    const priceInputRef = useRef(null)
    const qtyInputRef = useRef(null)
    const skipPriceBlurRef = useRef(false)
    const skipQtyBlurRef = useRef(false)
    const isEditingRef = useRef(isEditing)
    const tempPriceRef = useRef(tempPrice)
    const tempQtyRef = useRef(tempQty)

    useEffect(() => {
        isEditingRef.current = isEditing
    }, [isEditing])

    useEffect(() => {
        tempPriceRef.current = tempPrice
    }, [tempPrice])

    useEffect(() => {
        tempQtyRef.current = tempQty
    }, [tempQty])

    useEffect(() => {
        if (!isEditing) {
            setTempPrice(item.price)
        }
    }, [item.price, isEditing])

    useEffect(() => {
        setTempQty(item.quantity)
    }, [item.quantity])

    const minPrice = item.min_price !== undefined && item.min_price !== null
        ? Math.max(0, parseFloat(item.min_price) || 0)
        : 0

    const normalizePrice = (raw) => {
        const parsed = parseFloat(raw)
        if (isNaN(parsed)) return Math.max(minPrice, parseFloat(item.price) || 0)
        return Math.max(minPrice, parseFloat(parsed.toFixed(2)))
    }

    const lastSalePrice = lastCustomerPriceInfo?.price !== undefined && lastCustomerPriceInfo?.price !== null
        ? Number(lastCustomerPriceInfo.price)
        : null

    const isMatchingLastSalePrice = lastSalePrice !== null && Math.abs(parseFloat(item.price) - lastSalePrice) < 0.01

    const applyLastSalePrice = (closeEditor = false) => {
        if (lastSalePrice === null) return
        const nextPrice = normalizePrice(lastSalePrice)
        setTempPrice(nextPrice)
        tempPriceRef.current = nextPrice
        onPriceChange(item.id, nextPrice)
        if (closeEditor) {
            setIsEditing(false)
        }
    }

    const commitPrice = (overrideRaw) => {
        const finalPrice = normalizePrice(overrideRaw !== undefined ? overrideRaw : tempPriceRef.current)
        setIsEditing(false)
        setTempPrice(finalPrice)
        onPriceChange(item.id, finalPrice)
        return finalPrice
    }

    const cancelPriceEdit = () => {
        skipPriceBlurRef.current = true
        setTempPrice(item.price)
        setIsEditing(false)
    }

    const handlePriceBlur = () => {
        if (skipPriceBlurRef.current) {
            skipPriceBlurRef.current = false
            return
        }
        commitPrice()
    }

    const openAndFocusPrice = () => {
        skipPriceBlurRef.current = false
        setTempPrice(item.price)
        tempPriceRef.current = item.price
        setIsEditing(true)
        isEditingRef.current = true
        requestAnimationFrame(() => {
            rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
            priceInputRef.current?.focus()
            priceInputRef.current?.select()
        })
    }

    const focusQtyInput = () => {
        if (isEditingRef.current) {
            commitPrice()
        }
        requestAnimationFrame(() => {
            rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
            qtyInputRef.current?.focus()
            qtyInputRef.current?.select()
        })
    }

    const handleQtyChange = (e) => {
        const valStr = e.target.value
        setTempQty(valStr)
        tempQtyRef.current = valStr
        const val = parseFloat(valStr)
        if (!isNaN(val) && val > 0) onQuantityChange(item.id, val)
    }

    const commitQty = () => {
        const val = parseFloat(tempQtyRef.current)
        if (isNaN(val) || val <= 0) {
            onRemove(item.id)
        } else {
            onQuantityChange(item.id, val)
        }
    }

    const handleQtyBlur = () => {
        if (skipQtyBlurRef.current) {
            skipQtyBlurRef.current = false
            return
        }
        commitQty()
    }

    useImperativeHandle(ref, () => ({
        focusPrice: openAndFocusPrice,
        focusQty: focusQtyInput,
        focusRow: () => {
            requestAnimationFrame(() => {
                rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                rowRef.current?.focus()
            })
        },
        scrollIntoView: () => {
            rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        },
        commitPendingEdit: () => {
            if (isEditingRef.current) {
                commitPrice()
            } else if (qtyInputRef.current && document.activeElement === qtyInputRef.current) {
                commitQty()
            }
        },
    }))

    const handlePriceKeyDown = (e) => {
        if (e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault()
            e.stopPropagation()
            const delta = e.key === 'ArrowUp' ? -1 : 1
            onSwitchRow?.(rowIndex, delta, 'price', () => commitPrice())
            return
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault()
            const current = parseFloat(tempPriceRef.current)
            const base = isNaN(current) ? (parseFloat(item.price) || 0) : current
            const next = Math.max(minPrice, parseFloat((base + 1).toFixed(2)))
            setTempPrice(next)
            tempPriceRef.current = next
            onPriceChange(item.id, next)
            requestAnimationFrame(() => priceInputRef.current?.select())
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            const current = parseFloat(tempPriceRef.current)
            const base = isNaN(current) ? (parseFloat(item.price) || 0) : current
            const next = Math.max(minPrice, parseFloat((base - 1).toFixed(2)))
            setTempPrice(next)
            tempPriceRef.current = next
            onPriceChange(item.id, next)
            requestAnimationFrame(() => priceInputRef.current?.select())
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            skipPriceBlurRef.current = true
            commitPrice()
            focusQtyInput()
        } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            skipPriceBlurRef.current = true
            commitPrice()
            onReturnToProducts?.()
        } else if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            cancelPriceEdit()
            onReturnToProducts?.()
        } else if (e.key === 'Enter') {
            e.preventDefault()
            skipPriceBlurRef.current = true
            commitPrice()
            onFocusSearch?.()
        }
    }

    const handleQtyKeyDown = (e) => {
        if (e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault()
            e.stopPropagation()
            const delta = e.key === 'ArrowUp' ? -1 : 1
            onSwitchRow?.(rowIndex, delta, 'qty', () => {
                skipQtyBlurRef.current = true
                commitQty()
            })
            return
        }

        if (e.key === 'ArrowRight') {
            e.preventDefault()
            skipQtyBlurRef.current = true
            commitQty()
            openAndFocusPrice()
        } else if (e.key === 'Enter') {
            e.preventDefault()
            skipQtyBlurRef.current = true
            commitQty()
            onFocusSearch?.()
        } else if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            skipQtyBlurRef.current = true
            commitQty()
            onReturnToProducts?.()
        }
    }

    const handleRowKeyDown = (e) => {
        if (e.target !== rowRef.current) return
        if (e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault()
            e.stopPropagation()
            const delta = e.key === 'ArrowUp' ? -1 : 1
            onSwitchRow?.(rowIndex, delta, 'row')
        } else if (e.key === 'Enter') {
            e.preventDefault()
            openAndFocusPrice()
        }
    }

    const handleRowClick = (e) => {
        if (e.target.closest('button, input')) return
        openAndFocusPrice()
    }

    return (
        <tr
            ref={rowRef}
            tabIndex={0}
            onClick={handleRowClick}
            onKeyDown={handleRowKeyDown}
            className="hover:bg-[#FAF9F6] focus:bg-[#EEF4F1] focus-within:bg-[#EEF4F1] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2E5A44] focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#2E5A44] transition-colors group border-b border-[#F0EEE8] last:border-0 cursor-pointer"
            dir="rtl"
        >
            <td className="px-2 py-[1px] text-center text-xs font-bold text-[#9A978F]">
                {index}
            </td>

            <td className="px-2 py-[1px]">
                <div className="flex items-center gap-1 flex-wrap">
                    <p className="text-sm font-bold text-[#1A2D23] leading-tight max-w-[140px] truncate" title={item.name}>{item.name}</p>
                    {item.unit && (
                        <span className="text-[9px] font-bold bg-[#D5E6DC] text-[#2E5A44] px-1 py-0.5 rounded-full leading-tight flex-shrink-0">
                            {item.unit}
                        </span>
                    )}
                </div>
            </td>

            <td className="px-2 py-[1px] text-center">
                {isEditing ? (
                    <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center justify-center gap-1">
                            <input
                                ref={priceInputRef}
                                type="number"
                                value={tempPrice}
                                onChange={(e) => {
                                    setTempPrice(e.target.value)
                                    tempPriceRef.current = e.target.value
                                }}
                                onBlur={handlePriceBlur}
                                onKeyDown={handlePriceKeyDown}
                                onWheel={(e) => e.target.blur()}
                                autoFocus
                                className="w-16 px-1.5 py-0 text-center text-xs font-bold text-[#1A2D23] bg-white rounded border border-[#2E5A44] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                min={minPrice}
                                step="0.01"
                            />
                            <span className="text-xs text-[#9A978F]">ج</span>
                        </div>
                        {lastSalePrice !== null && (
                            <button
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => applyLastSalePrice(true)}
                                title={`آخر بيع للعميل في ${lastCustomerPriceInfo.order_code}${lastCustomerPriceInfo.sold_at ? ` بتاريخ ${lastCustomerPriceInfo.sold_at}` : ''}`}
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors whitespace-nowrap leading-tight ${
                                    isMatchingLastSalePrice
                                        ? 'bg-[#EEF4F1] text-[#2E5A44] border-[#2E5A44]/40'
                                        : 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40 hover:bg-[#FDE68A]'
                                }`}
                            >
                                آخر بيع: {lastSalePrice.toFixed(2)}
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-0.5">
                        <button
                            type="button"
                            onClick={openAndFocusPrice}
                            className="text-xs text-[#5C5950] hover:text-[#2E5A44] hover:underline px-1.5 py-0 rounded"
                            title="تعديل السعر"
                        >
                            {parseFloat(item.price).toFixed(2)} ج
                        </button>
                        {lastSalePrice !== null && (
                            <button
                                type="button"
                                onClick={() => applyLastSalePrice(false)}
                                title={`آخر بيع للعميل في ${lastCustomerPriceInfo.order_code}${lastCustomerPriceInfo.sold_at ? ` بتاريخ ${lastCustomerPriceInfo.sold_at}` : ''}`}
                                className={`text-[10px] font-bold px-1.5 py-0 rounded border transition-colors whitespace-nowrap leading-tight ${
                                    isMatchingLastSalePrice
                                        ? 'bg-[#EEF4F1] text-[#2E5A44] border-[#2E5A44]/35'
                                        : 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/35 hover:bg-[#FDE68A]'
                                }`}
                            >
                                آخر بيع: {lastSalePrice.toFixed(2)}
                            </button>
                        )}
                    </div>
                )}
            </td>

            <td className="px-2 py-[1px]">
                <div className="flex items-center justify-center gap-1">
                    <button
                        type="button"
                        onClick={() => onDecrement(item.id)}
                        className="w-5 h-5 rounded bg-[#EAE8E2] hover:bg-[#D6D4CE] flex items-center justify-center transition-colors"
                    >
                        <Minus className="w-3 h-3 text-[#5C5950]" />
                    </button>
                    <input
                        ref={qtyInputRef}
                        type="number"
                        value={tempQty}
                        onChange={handleQtyChange}
                        onBlur={handleQtyBlur}
                        onKeyDown={handleQtyKeyDown}
                        onFocus={(e) => e.target.select()}
                        onWheel={(e) => e.target.blur()}
                        className="w-12 py-0 text-center text-xs font-bold text-[#1A2D23] bg-transparent rounded border-b border-transparent hover:border-[#E2E0DA] focus:bg-white focus:border-[#2E5A44] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        step="any" min="0"
                    />
                    <button
                        type="button"
                        onClick={() => onIncrement(item.id)}
                        className="w-5 h-5 rounded bg-[#D5E6DC] hover:bg-[#B9D8C6] flex items-center justify-center transition-colors"
                    >
                        <Plus className="w-3 h-3 text-[#2E5A44]" />
                    </button>
                </div>
            </td>

            <td className="px-2 py-[1px]">
                <div className="flex items-center justify-end gap-2">
                    <span className="text-sm font-bold text-[#1A2D23] text-left tabular-nums">
                        {(item.price * item.quantity).toFixed(2)} ج
                    </span>
                    <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="p-0.5 rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[#FDEEEC] transition-all flex-shrink-0"
                        title="حذف"
                    >
                        <Trash2 className="w-3.5 h-3.5 text-[#C0392B]" />
                    </button>
                </div>
            </td>
        </tr>
    )
})

export default CartItem
