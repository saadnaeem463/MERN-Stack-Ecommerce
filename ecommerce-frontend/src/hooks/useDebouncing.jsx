import React, { useEffect, useState } from 'react'

const useDebouncing = (value,delayMS=400) => {

    const [debounceValue,setDebounceValue]=useState()

    useEffect(()=>{
     const time=setTimeout(()=> setDebounceValue(value),delayMS)
     // If `value` changes again before delayMs elapses, this cleanup
    // cancels the pending update — that's the whole mechanism.
    return ()=>clearTimeout(time)
    },[value,delayMS])
}

export default useDebouncing
