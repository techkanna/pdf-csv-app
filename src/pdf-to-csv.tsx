import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"

import { Ollama } from 'ollama'
import { tryCatch } from "./helper"

const API_BASE_URL = 'https://pdf-api.techkanna.com'
const ollama = new Ollama({ host: 'https://ollama.techkanna.com' })

const SYSTEM_PROMPT = `Extract all transactions from the following text into structured JSON using this schema:
{
  "transactions": [
    {
      "date": "string",
      "particular": "string",
      "deposit": "number",
      "withdrawal": "number",
      "balance": "number"
    }
  ]
}`

type PagesResponse = {
  pages: string[]
}

type Transaction = {
  date: string,
  particular: string,
  deposit: string,
  withdrawal: string,
  balance: string
}


const getPageContents = async (file: FormData): Promise<PagesResponse> => {
  const [err, res] = await tryCatch(fetch(`${API_BASE_URL}/extract-pdf`, {
    method: 'POST',
    body: file
  }))

  if (err) return { pages: [] }

  return await res.json()
}

const STRUCTURED_LOCAL_KEY = 'structuredPageData'


const formatCurrency = (amount:string | number):string =>{
  const formatter = new Intl.NumberFormat("en-IN",{
    style: 'currency',
    currency: 'INR'
  })

  return formatter.format(Number(amount))
}

const getCatchedData = (content: string): null | Transaction[] => {
  const localData = localStorage.getItem(STRUCTURED_LOCAL_KEY)
  if(!localData) return null

  const catchMap:Map<string, Transaction[]> = new Map(JSON.parse(localData || ''))
  return catchMap.get(content) || null
}

const setCatchedData = (content: string, transactions: Transaction[]): void => {
  const catchMap:Map<string, Transaction[]> = new Map(JSON.parse(localStorage.getItem(STRUCTURED_LOCAL_KEY) || '[]'))
  catchMap.set(content, transactions)
  localStorage.setItem(STRUCTURED_LOCAL_KEY, JSON.stringify([...catchMap.entries()]))
}

const resetCatch = (content: string) =>{
  const catchMap:Map<string, Transaction[]> = new Map(JSON.parse(localStorage.getItem(STRUCTURED_LOCAL_KEY) || '[]'))
  catchMap.delete(content)
  localStorage.setItem(STRUCTURED_LOCAL_KEY, JSON.stringify([...catchMap.entries()]))
}

const getStructuredData = async (pageContent: string): Promise<Transaction[] | null> => {
  if(!pageContent) return null
  const catchValue = getCatchedData(pageContent)
  if(catchValue) return catchValue

  const [err, response] = await tryCatch(ollama.chat({
    model: 'llama3.2',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: pageContent },
    ],
    stream: false,
    format: 'json'
  }))

  if (err) return null

  const transactionObject = JSON.parse(response.message.content) as { transactions: Transaction[] }
  
  setCatchedData(pageContent, transactionObject.transactions)
  return transactionObject.transactions || []
}

type TransactionsHookT = {
  transactions: Transaction[],
  setTransactions: (data: string) => Promise<void>
}

const useTransactions = (): TransactionsHookT => {
  const [transactions, _setTransactions] = useState<Transaction[]>([])

  const setTransactions = useCallback(async (pageDataString: string) => {
    const trans = await getStructuredData(pageDataString)
    if (trans) _setTransactions(trans)
  }, [])

  return {
    transactions,
    setTransactions
  }
}


const PDFForm = () => {
  const { setPagesLocal } = usePDFPages()

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const formData = new FormData()
    if (fileInputRef.current?.files?.length) formData.append('file', fileInputRef.current.files[0])
    const data = await getPageContents(formData);
    setPagesLocal(data.pages)
  }

  return <div>
    <form onSubmit={handleSubmit} className="m-4 flex gap-4 flex-col">
      <input required ref={fileInputRef} type="file" className="h-24 cursor-pointer bg-amber-200" accept=".pdf" />

      <button className="p-2 cursor-pointer bg-amber-950 text-white" type="submit">Submit</button>
    </form>

  </div>
}

const TransactionTable = () => {
  const [pageIndex, setPageIndex] = useState(0)
  const { transactions, setTransactions } = useTransactions()
  const { pages } = usePDFPages()

  useEffect(()=>{
    setTransactions(pages[pageIndex])
  }, [pageIndex, pages, setTransactions])


  const handlePreviewPage = () => {
    setPageIndex(pageIndex - 1 < 0 ? pages.length - 1 : pageIndex - 1)
  }

  const handleNextPage = () => {
    setPageIndex(pageIndex + 1 < pages.length ? 0 : pageIndex + 1)
  }

  const handleRetry = () => {
    resetCatch(pages[pageIndex])
    setTransactions(pages[pageIndex])
  }

  return (
    <div className="p-2">
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Date</th>
          <th>Particular</th>
          <th>Deposit</th>
          <th>Withdrawal</th>
          <th>Balance</th>
        </tr>
      </thead>

      <tbody>
        {transactions.map((tran, i) => (
          <tr key={i}>
            <th>{i + 1}</th>
            <th>{tran.date}</th>
            <th>{tran.particular}</th>
            <th>{formatCurrency(tran.deposit)}</th>
            <th>{formatCurrency(tran.withdrawal)}</th>
            <th>{formatCurrency(tran.balance)}</th>
          </tr>
        ))}
      </tbody>
    </table>
    
    <div className="flex justify-end gap-2 m-4">
      <button className="border p-2 cursor-pointer" onClick={handleRetry}>Retry</button>
      <button className="border p-2 cursor-pointer" onClick={handlePreviewPage}>Prev</button>
      <button className="border p-2 cursor-pointer" onClick={handleNextPage}>Next</button>
    </div>
    </div>
  )
}

type PagesT = {
  pages: string[],
  setPagesLocal: (data: string[]) => void
}

const LOCAL_PAGES_KEY = 'pdfContent'

const usePDFPages = (): PagesT => {
  const [pages, setPages] = useState(() => {
    const localData = localStorage.getItem(LOCAL_PAGES_KEY)
    if (localData) return JSON.parse(localData)
    return []
  })

  const setPagesLocal = useCallback((data: string[]) => {
    setPages(data)
    localStorage.setItem(LOCAL_PAGES_KEY, JSON.stringify(data))
  }, [])

  return {
    pages: pages,
    setPagesLocal
  }
}

const PDFtoCSV = () => {
  return <div>
    <PDFForm />
    <TransactionTable />
  </div>
}

export default PDFtoCSV 