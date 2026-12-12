import { configureStore } from '@reduxjs/toolkit';
import { api } from './api';
import filtersReducer from './filters-slice';

export const store = configureStore({
    reducer: {
        filters: filtersReducer,
        [api.reducerPath]: api.reducer,
    },
    middleware: (getDefault) => getDefault().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
