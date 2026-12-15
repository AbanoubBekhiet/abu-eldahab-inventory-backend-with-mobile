import { forwardRef } from 'react'

const POSProductCard = forwardRef(function POSProductCard({ product, onAdd, onKeyDown, onFocus }, ref) {
    return (
        <button
            ref={ref}
            type="button"
            onClick={() => onAdd(product, { fromKeyboard: false })}
            onKeyDown={(e) => onKeyDown?.(e, product)}
            onFocus={() => onFocus?.(product)}
            disabled={product.stock === 0}
            className={`
                w-full text-right bg-white rounded-lg border border-[#EAE8E2] px-2 py-[1px]
                transition-all duration-150 flex flex-row items-center justify-between gap-2
                focus:outline-none focus:ring-2 focus:ring-[#2E5A44] focus:border-[#2E5A44] focus:bg-[#EEF4F1]
                ${product.stock === 0
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:border-[#ADCBBB] hover:shadow-sm active:scale-[0.97] cursor-pointer hover:bg-[#F7FAF8]'
                }
            `}
            dir="rtl"
        >
            <div className="flex-1 min-w-0 flex flex-col gap-0">
                {/* Product name */}
                <p className="text-[13px] font-bold text-[#1A2D23] leading-tight truncate">{product.name}</p>

                {/* Unit + stock badges */}
                <div className="flex items-center gap-1 flex-wrap">
                    {product.unit && (
                        <span className="text-[11px] font-bold bg-[#D5E6DC] text-[#2E5A44] px-1.5 py-0 rounded-full leading-tight">
                            {product.unit}
                        </span>
                    )}
                    {product.stock === 0 ? (
                        <span className="text-[11px] font-bold bg-[#FDEEEC] text-[#C0392B] px-1.5 py-0 rounded-full leading-tight">نفذ</span>
                    ) : product.stock <= 5 ? (
                        <span className="text-[11px] font-bold bg-[#FEF3CD] text-[#B7860B] px-1.5 py-0 rounded-full leading-tight">بقي {product.stock}</span>
                    ) : (
                        <span className="text-[11px] text-[#9A978F] bg-[#F4F3EF] px-1.5 py-0 rounded-full leading-tight">{product.stock}</span>
                    )}
                </div>
            </div>

            <div className="flex-shrink-0">
                <span className="text-[13px] font-bold text-[#2E5A44] bg-[#EEF4F1] px-1.5 py-0.5 rounded-md border border-[#ADCBBB]">{product.price.toFixed(2)} ج</span>
            </div>
        </button>
    )
})

export default POSProductCard
