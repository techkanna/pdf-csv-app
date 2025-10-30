import React, { useEffect, useRef, useState, createContext, useContext, useMemo, useCallback } from "react"

type ProductT = {
  id: number,
  name: string,
  price: number,
}

type CategoryT = {
  categoryName: string,
  products: ProductT[]
}

type DepartmentT = {
  departmentName: string,
  categories: CategoryT[]
}

type SelectedProducts = Map<number, ProductT>


type ProductContextT = {
  searchTerm: string,
  products: DepartmentT[],
  selectedProducts: SelectedProducts,
  onProductChange?: (product: ProductT) => void,
  onCategoryChange?: (category: CategoryT) => void,
  onDepartmentChange?: (department: DepartmentT) => void,
}

const ProductContext = createContext<ProductContextT>({
  searchTerm: '',
  products: [],
  selectedProducts: new Map(),
  onProductChange: () => undefined,
  onCategoryChange: () => undefined,
  onDepartmentChange: () => undefined,
})

type SummaryT = {
  totalProductsSelected: number,
  totalProductsSelectedPrice: number,
  totalProductsSelectedNames: string,
}

type ProductsHookT = {
  contextValue: ProductContextT,
  summary: SummaryT,
  onSearchTermChange: React.Dispatch<React.SetStateAction<string>>,
  searchTerm: string,
}


const data: DepartmentT[] = [
  {
    departmentName: "Electronics",
    categories: [
      {
        categoryName: "Mobile Phones",
        products: [
          { id: 1, name: "iPhone 15", price: 1200 },
          { id: 2, name: "Samsung Galaxy S24", price: 1000 }
        ]
      },
      {
        categoryName: "Laptops",
        products: [
          { id: 3, name: "MacBook Air", price: 1500 },
          { id: 4, name: "Dell XPS 13", price: 1300 }
        ]
      }
    ]
  },
  {
    departmentName: "Home Appliances",
    categories: [
      {
        categoryName: "Kitchen",
        products: [
          { id: 5, name: "Microwave Oven", price: 300 },
          { id: 6, name: "Refrigerator", price: 900 }
        ]
      }
    ]
  }
];

const SELECTED_PRODUCTS_KEY = 'selectedProducts'

const useProducts = (): ProductsHookT => {
  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>(() => {
    const localData = localStorage.getItem(SELECTED_PRODUCTS_KEY)

    if (localData) return new Map(JSON.parse(localData))
    return new Map()
  })
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    localStorage.setItem(SELECTED_PRODUCTS_KEY, JSON.stringify(Array.from(selectedProducts.entries())))
  }, [selectedProducts])

  const handleProductChange = useCallback((product: ProductT) => {
    const selectedProductsNewReference = new Map(selectedProducts)
    if (selectedProductsNewReference.has(product.id)) {
      selectedProductsNewReference.delete(product.id)
    } else {
      selectedProductsNewReference.set(product.id, product)
    }
    setSelectedProducts(selectedProductsNewReference)
  }, [selectedProducts])

  const handleCategoryChange = useCallback((category: CategoryT) => {
    const selectedProductsNewReference = new Map(selectedProducts)
    const allProductsSelected = category.products.every(p => selectedProductsNewReference.has(p.id))

    category.products.forEach((product) => {
      if (allProductsSelected) {
        selectedProductsNewReference.delete(product.id)
      } else {
        selectedProductsNewReference.set(product.id, product)
      }
    })
    setSelectedProducts(selectedProductsNewReference)
  }, [selectedProducts])

  const handleDepartmentChange = useCallback((department: DepartmentT) => {
    const departmentProducts = department.categories.flatMap(i => i.products)

    const selectedProductsNewReference = new Map(selectedProducts)
    const allProductsSelected = departmentProducts.every(p => selectedProductsNewReference.has(p.id))

    departmentProducts.forEach((product) => {
      if (allProductsSelected) {
        selectedProductsNewReference.delete(product.id)
      } else {
        selectedProductsNewReference.set(product.id, product)
      }
    })

    setSelectedProducts(selectedProductsNewReference)
  }, [selectedProducts])

  const summary: SummaryT = useMemo(() => {
    const totalPrice = Array.from(selectedProducts.values()).reduce((acc, item) => acc + item.price, 0)
    const names = Array.from(selectedProducts.values()).reduce((acc, item, index) => acc += (index === 0 ? '' : ', ') + item.name, '')

    return ({
      totalProductsSelected: selectedProducts.size,
      totalProductsSelectedPrice: totalPrice,
      totalProductsSelectedNames: names
    })
  }, [selectedProducts])

  const products = useMemo(() => {
    if (searchTerm === '') {
      return data
    }

    return data.map(department => ({
      ...department,
      categories: department.categories.map(category => ({
        ...category,
        products: category.products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
      })).filter(c => c.products.length)
    })).filter(d => d.categories.length)
  }, [searchTerm])

  const contextValue = useMemo(()=>{
    return {
      products,
      searchTerm,
      selectedProducts,
      onDepartmentChange: handleDepartmentChange,
      onCategoryChange: handleCategoryChange,
      onProductChange: handleProductChange,
    }
  }, [
    products,
      searchTerm,
      selectedProducts,
      handleDepartmentChange,
      handleCategoryChange,
      handleProductChange,
  ])

  return {
    contextValue,
    summary,
    searchTerm,
    onSearchTermChange: setSearchTerm,
  }
}

const Departments = () => {
  const {
    contextValue,
    summary,

    onSearchTermChange,
    searchTerm
  } = useProducts()

  return (
    <ProductContext value={contextValue}>
      <div>
        <div className="m-4 flex gap-4">
          filter:
          <input className="border" type="text" value={searchTerm} onChange={(e) => onSearchTermChange(e.target.value)} />
        </div>

        {contextValue.products.map(department => (
          <Department
            key={department.departmentName}
            department={department}
          />
        ))}

        <div className="border m-2">
          <p>Total Products Selected: <strong>{summary.totalProductsSelected}</strong></p>
          <p>Total Products Selected Price: <strong>{summary.totalProductsSelectedPrice}</strong></p>
          <p>Total Products Selected Name: <strong>{summary.totalProductsSelectedNames}</strong></p>
        </div>
      </div>
    </ProductContext>)
}

const Department: React.FC<{ department: DepartmentT }> = ({ department }) => {
  const {
    selectedProducts,
    onDepartmentChange
  } = useContext(ProductContext)

  const checkRef = useRef<HTMLInputElement | null>(null)

  const departmentProducts = department.categories.flatMap(i => i.products)
  const totalProducts = departmentProducts.length
  const totalSelectedProducts = departmentProducts.filter(product => selectedProducts.has(product.id)).length
  const checked = totalProducts > 0 && (totalProducts === totalSelectedProducts)

  useEffect(() => {
    if (checkRef.current) checkRef.current.indeterminate = totalSelectedProducts > 0 && totalSelectedProducts !== totalProducts
  }, [checkRef, totalProducts, totalSelectedProducts])


  return <label className="select-none">
    <div className="flex gap-4">
      <input ref={checkRef} type="checkbox" checked={checked} onChange={() => onDepartmentChange?.(department)} />
      <p>name: <strong>{department.departmentName}</strong></p>
    </div>
    {department.categories.map(category => (
      <Category
        key={category.categoryName}
        category={category}
      />
    ))}
  </label>
}

const Category: React.FC<{ category: CategoryT }> = ({ category }) => {
  const {
    selectedProducts,
    onCategoryChange
  } = useContext(ProductContext)

  const categoryRef = useRef<HTMLInputElement | null>(null)

  const totalProducts = category.products.length
  const totalSelectedProducts = category.products.filter(product => selectedProducts.has(product.id)).length
  const checked = totalProducts > 0 && (totalProducts === totalSelectedProducts)


  useEffect(() => {
    if (categoryRef.current) categoryRef.current.indeterminate = (totalProducts !== totalSelectedProducts) && totalSelectedProducts > 0
  }, [categoryRef, totalProducts, totalSelectedProducts])

  return <label className="pl-8 border m-1 block select-none">
    <div className="flex gap-4">
      <input ref={categoryRef} type="checkbox" checked={checked} onChange={() => onCategoryChange?.(category)} />
      <p>name: <strong>{category.categoryName}</strong></p>
    </div>
    {category.products.map(product => (
      <Product
        key={product.name}
        product={product}
      />
    ))}
  </label>
}

const Product: React.FC<{ product: ProductT }> = ({ product }) => {
  const {
    selectedProducts,
    searchTerm,
    onProductChange
  } = useContext(ProductContext)




  return (
    <label className="flex gap-4 pl-8 select-none cursor-pointer">
      <input type="checkbox" checked={selectedProducts.has(product.id)} onChange={() => onProductChange?.(product)} />
      <p>name: <strong><HighlightedText text={product.name} searchTerm={searchTerm} /></strong></p>
      <p>price: <strong>{product.price}</strong></p>
    </label>
  )
}

const escapeSpecialChars = (str:string) =>{
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const HighlightedText:React.FC<{text: string, searchTerm:string}> = ({text, searchTerm}) => {
  if(searchTerm === '') return <>{text}</>
    
  const parts = text.split(new RegExp(`(${escapeSpecialChars(searchTerm)})`, 'gi'))

  return parts.map((part, i)=>{
    if(part.toLowerCase() === searchTerm.toLowerCase()) return <span key={i} className="text-green-500">{part}</span>
    return <React.Fragment key={i}>{part}</React.Fragment>
  })
}

export default Departments

