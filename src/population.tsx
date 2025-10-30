import { useState } from "react"

type CityT = {
  city: string,
  population: number
}

type StateT = {
  [key:string]: CityT[];
}

type CountryT = {
  [key: string]: StateT
}

type SummaryT = {
  country: string,
  state: string,
  city: string
}

type SelectTypeT = 'country' | 'state' | 'city'

const data:CountryT = {
  "India": {
    "Tamil Nadu": [
      { city: "Chennai", population: 7100000 },
      { city: "Coimbatore", population: 1600000 }
    ],
    "Karnataka": [
      { city: "Bangalore", population: 8400000 },
      { city: "Mysore", population: 920000 }
    ]
  },
  "USA": {
    "California": [
      { city: "Los Angeles", population: 4000000 },
      { city: "San Francisco", population: 880000 }
    ],
    "Texas": [
      { city: "Houston", population: 2300000 },
      { city: "Dallas", population: 1340000 }
    ]
  }
};

const getKey = (name:string):string =>{
  return name.toLowerCase().replaceAll(' ', '-')
}



const Populations = () =>{
  const [summary, setSummary] = useState<SummaryT>({
    country: '',
    state: '',
    city: ''
  })

  const countryList = Object.keys(data).map(v=>({name: v, value: getKey(v)})) || []

  const stateList = summary.country ? Object.keys(data[summary.country]).map(v=>({name: v, value: getKey(v)})) : []

  const cityList = summary.country && summary.state ? data[summary.country][summary.state].map(v=>({name: v.city, value: getKey(v.city), data: v})) : []
 
  const handleSelectChange = (e:React.ChangeEvent<HTMLSelectElement>, field: SelectTypeT) =>{
    const newSummary = {...summary, [field]: e.target.value}
    switch (field) {
      case 'country': {
        newSummary.state = ''
        newSummary.city = ''
        break;
      }
      case 'state': {
        newSummary.city = ''
        break;
      }
    
      default:
        break;
    }
    setSummary(newSummary)
  }

  const reset = () =>{
    setSummary({
      country: '',
      state: '',
      city: ''
    })
  }

  return <div className="p-8">
    <div className="flex gap-4">
    <div>
      Country: 
      <select 
        className="border" 
        name="country" 
        required 
        id="country" 
        onChange={(e)=>handleSelectChange(e, 'country')}
        value={summary?.country}
      >
        <option key="pre-select" value={''} disabled>Select your option</option>
        {countryList.map(country=>(
          <option key={country.value} value={country.name}>{country.name}</option>
        ))}
      </select>
    </div>
    <div>
      State: 
      <select 
      className="border" 
      name="state" 
      required 
      id="state"
      onChange={(e)=>handleSelectChange(e, 'state')}
      value={summary?.state}
    >
      <option key="pre-select" value={''} disabled>Select your option</option>
        {stateList.map(state=>(
          <option key={state.value} value={state.name}>{state.name}</option>
        ))}
      </select>
    </div>
    <div>
      City: 
      <select 
        className="border" 
        name="city" 
        required 
        id="city"
        onChange={(e)=>handleSelectChange(e, 'city')}
        value={summary?.city}  
      >
        <option key="pre-select" value={''} disabled>Select your option</option>
        {cityList.map(city=>(
          <option key={city.value} value={`${city.name};${(city.data as CityT)?.population}`}>{city.name}</option>
        ))}
      </select>
    </div>
    </div>

    {summary.country && summary.state && summary.city ? (
    <>
    <div className="mt-4 pt-4 border-t">
      Summary:

      <p>Country: <b>{summary.country}</b></p>
      <p>state: <b>{summary.state}</b></p>
      <p>city: <b>{summary.city.split(';')[0]}</b></p>
      <p>population: <b>{summary.city.split(';')[1]}</b></p>
    </div>

    <div>
      <button className="border p-2" onClick={reset}>Reset</button>
    </div>
    </>
    ) : null}
  </div>
}

export default Populations