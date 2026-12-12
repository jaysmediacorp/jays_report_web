import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

// 元件裡一律用這兩個（有型別），不要直接用 useDispatch / useSelector
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
