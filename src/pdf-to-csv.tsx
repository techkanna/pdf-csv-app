import { useRef, useState, type FormEvent } from "react"

import { Ollama } from 'ollama'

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


const getPageContents = async (file:FormData):Promise<PagesResponse> => {
  try {
    const res = await fetch(`${API_BASE_URL}/extract-pdf`, {
      method: 'POST',
      body: file
    })
    if(!res.ok) return {pages: []}
    const data = await res.json()
    return data
  } catch(err) {
    console.error(err)
    return {pages: []}
  }  
}


const getStructuredData = async (pageContent: string):Promise<Transaction[] | null> =>{
  try {
    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: pageContent },
      ],
      stream: false,
      format: 'json'
    })
    const transactionObject = JSON.parse(response.message.content) as {transactions: Transaction[]}
    return transactionObject.transactions || [] 
  } catch (error) {
    console.error(error);
    return null
  }
}


const PDFForm = () =>{
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const onSubmit = async (e:FormEvent) =>{
    e.preventDefault()
    const formData = new FormData()
    if(fileInputRef.current?.files?.length) formData.append('file', fileInputRef.current.files[0])
    const data = await getPageContents(formData);
    console.log(data);
    const trans = await Promise.all(data.pages.map(page=>getStructuredData(page)))
    setTransactions(trans.flatMap((tra)=>tra, 2) as Transaction[])
    console.log("transactions", trans);
  }
  return <>
  <form onSubmit={onSubmit} className="m-4 flex gap-4 flex-col">
    <input ref={fileInputRef} type="file" className="h-24 cursor-pointer bg-amber-200" accept=".pdf" />

    <button className="p-2 cursor-pointer bg-amber-950 text-white" type="submit">Submit</button>
  </form>
  
    <table className="w-full">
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
        {transactions.map((tran, i)=>(
        <tr key={i}>
          <th>{i}</th>
          <th>{tran.date}</th>
          <th>{tran.particular}</th>
          <th>{tran.deposit}</th>
          <th>{tran.withdrawal}</th>
          <th>{tran.balance}</th>
        </tr>
        ))}
      </tbody>
    </table>
  </>
}

const PDFtoCSV = () =>{
  return <div>
    <PDFForm />
  </div>
}

export default PDFtoCSV 