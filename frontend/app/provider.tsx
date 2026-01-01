"use client"; // ⚠️ must be first line
import { useState, useEffect } from 'react';

import '@rainbow-me/rainbowkit/styles.css';
import axios from "axios";
import { createSiweMessage } from 'viem/siwe';
import { getDefaultConfig, RainbowKitProvider, RainbowKitAuthenticationProvider, createAuthenticationAdapter, AuthenticationStatus } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { ReactNode } from "react";
export const config = getDefaultConfig({
    appName: 'Eth-Freelancer-Platform',
    projectId: 'YOUR_PROJECT_ID',
    chains: [sepolia],
    ssr: true
});
const queryClient = new QueryClient();

export default function Web3Provider({ children }: { children: ReactNode }) {
    const [authStatus, setAuthStatus] = useState<AuthenticationStatus>("unauthenticated");
    useEffect(() => {
        axios.get("/api/auth/me").then(res => {
            setAuthStatus(res.data.authenticated ? "authenticated" : "unauthenticated");
        });
    }, []);

    const authenticationAdapter = createAuthenticationAdapter({
        getNonce: async () => {
            const response = await axios.get('/api/auth/nonce');
            return response.data.nonce;
        },
        createMessage: ({ nonce, address, chainId }) => {
            return createSiweMessage({
                domain: window.location.host,
                address,
                statement: 'Sign in with Ethereum to the app.',
                uri: window.location.origin,
                version: '1',
                chainId,
                nonce,
            });
        },
        verify: async ({ message, signature }) => {
            try {
                const verifyRes = await axios.post('/api/auth/verify', { message, signature });
                if (verifyRes.data.address) {
                    setAuthStatus("authenticated");
                    return true;
                } else {
                    setAuthStatus("unauthenticated");
                    return false;
                }
            } catch (err) {
                setAuthStatus("unauthenticated");
                return false;
            }
        },
        signOut: async () => {
            await fetch('/api/auth/logout');
            setAuthStatus("unauthenticated");
        },
    });
    return (
        <WagmiProvider config={config} >
            <QueryClientProvider client={queryClient}>
                <RainbowKitAuthenticationProvider adapter={authenticationAdapter} status={authStatus}>
                    <RainbowKitProvider>
                        {children}
                    </RainbowKitProvider>
                </RainbowKitAuthenticationProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}