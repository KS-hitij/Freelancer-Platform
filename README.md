# Ethereum Freelancing Escrow Platform

This is a full-stack **Ethereum based freelancing platform** where job payments are handled through a smart contract escrow.

The idea is simple: clients deposit funds, freelancers complete work, and payments are released only when specific conditions are met.

The main goal of this project was to understand **real escrow logic**, including disputes and refunds, and to learn how to safely connect a traditional Web2 backend with on-chain smart contracts.

---

## What it does

- Clients create jobs and fund them on-chain  
- The platform takes a small fixed fee  
- Clients assign a freelancer to the job  
- Freelancers mark the job as completed  
- Clients release funds or freelancers withdraw after a waiting period  
- Disputes, objections, and refunds are supported  

All ETH stays locked inside the smart contract until a final outcome is reached.

---

## Smart Contract (Solidity)

The escrow contract handles:

- Job funding and platform fee collection  
- Freelancer assignment  
- Job completion tracking  
- Time-based withdrawals  
- Dispute and objection handling  
- Refunds when deadlines are missed  

Basic protections like **ReentrancyGuard** are used, and all ETH transfers are strictly controlled by contract state.

---

## Frontend + Backend

- Next.js frontend with wallet-based login using SIWE  
- Backend APIs validate actions before contract calls  
- PostgreSQL and Prisma store users and job metadata  
- Smart contract state and database state are kept in sync  

Backend checks are done **before** calling the contract to avoid wasting gas on invalid transactions.

---

## Tech Used

- Solidity  
- Ethereum  
- Next.js  
- React  
- Prisma with PostgreSQL  
- Wagmi and Viem  
- SIWE authentication  
