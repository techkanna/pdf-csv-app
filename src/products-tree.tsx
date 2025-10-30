import { useEffect, useRef, useState, useMemo, type JSX } from "react";

// Single-file React + TypeScript component implementing the checkbox hierarchy.
// Paste this into a .tsx file (for example: CheckboxHierarchy.tsx) in a Create React App / Vite / Next.js project.

type Product = {
  id: string;
  name: string;
  price: number; // amount
};

type Category = {
  id: string;
  name: string;
  products: Product[];
  discountPercent?: number
};

type Total = {
  total: number;
  discount?: number
}

const sampleData: Category[] = [
  {
    id: "c-electronics",
    name: "Electronics",
    products: [
      { id: "p-phone", name: "Smartphone", price: 699 },
      { id: "p-headphones", name: "Headphones", price: 129 },
      { id: "p-charger", name: "Charger", price: 29 },
    ],
  },
  {
    id: "c-groceries",
    name: "Groceries",
    products: [
      { id: "p-milk", name: "Milk (1L)", price: 2 },
      { id: "p-bread", name: "Bread", price: 1.5 },
      { id: "p-eggs", name: "Eggs (12)", price: 3.5 },
    ],
  },
  {
    id: "c-books",
    name: "Books",
    discountPercent: 20,
    products: [
      { id: "p-novel", name: "Novel", price: 12.99 },
      { id: "p-textbook", name: "Textbook", price: 45.0 },
    ],
  }
];

export default function CheckboxHierarchy(): JSX.Element {
  // Keep the selected product ids in a Set for O(1) lookups
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [total, setTotal] = useState<Total>({total: 0});

  // Refs to category checkbox elements so we can set `indeterminate` (browser-only property)
  const categoryRefs = useRef<Record<string, HTMLInputElement | null>>({});


  // Toggle a single product
  const toggleProduct = (productId: string) => {
    setSelectedProducts((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  // Toggle all products inside a category
  const toggleCategory = (category: Category) => {
    const allSelected = category.products.every((p) => selectedProducts.has(p.id));
    setSelectedProducts((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        // uncheck all
        category.products.forEach((p) => next.delete(p.id));
      } else {
        // check all
        category.products.forEach((p) => next.add(p.id));
      }
      return next;
    });
  };

  // Update `indeterminate` property for category checkboxes whenever selection changes
  useEffect(() => {
    const sum = {total: 0, discount: 0}
    sampleData.forEach((cat) => {
      const ref = categoryRefs.current[cat.id];
      if (!ref) return;
      const total = cat.products.length;
      const checkedProducts = cat.products.filter((p) => selectedProducts.has(p.id));
      const checkedCount = checkedProducts.length;
      ref.indeterminate = checkedCount > 0 && checkedCount < total;
      // Note: we DON'T set ref.checked here because we use the `checked` prop in JSX to keep it controlled.
      
      const catSum = checkedProducts.reduce((sum, p)=> sum+p.price,0)
      const allSelected = checkedCount > 0 && checkedCount === total
      if(cat.discountPercent && allSelected){
        const discountPrice = (cat.discountPercent / 100) * catSum 
        sum.discount += discountPrice
        sum.total += (catSum - discountPrice)
      }else{
        sum.total += catSum
      }
    });

    setTotal(sum)
  }, [selectedProducts]);


  return (
    <div className="p-6 max-w-2xl mx-auto font-sans">
      <h2 className="text-2xl mb-4">Products by Category</h2>

      <div className="space-y-6">
        {sampleData.map((category) => {
          const total = category.products.length;
          const checkedCount = category.products.filter((p) => selectedProducts.has(p.id)).length;
          const categoryChecked = checkedCount === total && total > 0;

          return (
            <div key={category.id} className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <label className="font-semibold">
                <input
                  type="checkbox"
                  id={category.id}
                  checked={categoryChecked}
                  ref={(el) => {categoryRefs.current[category.id] = el}}
                  onChange={() => toggleCategory(category)}
                  className="mr-2"
                />
                  {category.name}
                </label>
                <span className="ml-2 text-sm text-gray-500">({checkedCount}/{total})</span>
              </div>

              <div className="pl-6 space-y-1">
                {category.products.map((product) => (
                  <div key={product.id} className="flex items-center">
                    <label htmlFor={product.id} className="flex-1">
                    <input
                      type="checkbox"
                      id={product.id}
                      checked={selectedProducts.has(product.id)}
                      onChange={() => toggleProduct(product.id)}
                      className="mr-2"
                    />
                      {product.name}
                    </label>
                    <div className="text-sm text-gray-700">${product.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 border-t flex justify-between items-center">
        <div>
          <strong>Selected products:</strong> {selectedProducts.size}
        </div>
        <div>
          <strong>Total amount:</strong> ${total.total.toFixed(2)}
          {total.discount ? (<><strong>You saved:</strong> ${total.discount.toFixed(2)}</>) : null}
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        Tip: Category checkboxes reflect the products inside them. If some but not all
        products are selected, the category checkbox will show an indeterminate state.
      </div>
    </div>
  );
}
