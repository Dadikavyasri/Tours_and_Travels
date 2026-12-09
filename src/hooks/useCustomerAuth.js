import { useContext } from 'react';
import { CustomerAuthContext } from '../context/contexts';

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
