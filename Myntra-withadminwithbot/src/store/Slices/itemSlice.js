        import { createSlice } from "@reduxjs/toolkit";

        const iteamsSlice = createSlice({
            name: 'items',
            // initialState: DEFAULT_ITEMS,
            initialState:[],
            reducers: {
                setItems: (state ,action) => {
                    return action.payload;
                },
                clearItems:() => {
                    return [];
                }
            },
        })

        export const iteamsActions = iteamsSlice.actions;


        export default iteamsSlice

