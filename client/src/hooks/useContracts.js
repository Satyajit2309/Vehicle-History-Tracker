import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';

export const useContracts = () => {
  const { contracts } = useWeb3();
  return contracts;
};