import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux'
import { iteamsActions } from '../store/Slices/itemSlice';
import { fetchStatusActions } from '../store/Slices/fetchStatus';

const FetchItems = () => {
    
    const fatchStatus=useSelector(store => store.fetchStatus);
    const dispatch = useDispatch()


    useEffect(()=>{
        if(fatchStatus.fetchDone)   return ;
        const controller = new AbortController();
        const signal = controller.signal;
        dispatch(fetchStatusActions.markFeatchingStarted());

        fetch("http://localhost:8080/items",{signal})
        .then(res => res.json())
        .then(({items})=>{    
            // console.log("This is from the fetch iteams component",items);
            dispatch(fetchStatusActions.markFetchDone());
            dispatch(fetchStatusActions.markFetchingFinished());
            dispatch(iteamsActions.addInitialIteams(items));

        });

        return () => {controller.abort()}
    },[])
    
    return (
        <>
            <div>
                {/* {!fatchStatus.fetchDone && <h1>true</h1>} and this is the {fatchStatus.currentllyFeatching} */}
            </div>
        </>
    )
}   

export default FetchItems