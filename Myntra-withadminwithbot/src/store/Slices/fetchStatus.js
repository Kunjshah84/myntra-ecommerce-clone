import { createSlice } from "@reduxjs/toolkit";

const fetchStatusSlice = createSlice({
    name: 'fetchStatus',
    initialState: {
        fetchDone:false,//After some time we do the 'done' -->this is for checking that weather the serevr is able to get the data or not
        currentllyFeatching:false,//And this is for the loading spinner
    },
    reducers: {
        markFetchDone: (state) => {
            state.fetchDone=true;
        },
        markFeatchingStarted: (state) => {
            state.currentllyFeatching=true;
        },
        markFetchingFinished: (state) => {
            state.currentllyFeatching=false;
        }
    },
})

export const fetchStatusActions = fetchStatusSlice.actions;


export default fetchStatusSlice

    