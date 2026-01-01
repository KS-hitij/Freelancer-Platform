This is a full-stack Ethereum based freelancing platform where job payments are handled through a smart contract escrow.
The idea is simple: clients deposit funds, freelancers complete work, and payments are released only when conditions are met.

The goal of this project was to understand real escrow logic, disputes, refunds, and how to safely connect a Web2 backend with on-chain contracts.

What it does

Clients create jobs and fund them on-chain

Platform takes a small fixed fee

Client assigns a freelancer

Freelancer marks the job as completed

Client releases funds or freelancer withdraws after a waiting period

Disputes, objections, and refunds are supported

All ETH stays inside the smart contract until a final outcome is reached.

Smart Contract (Solidity)

The escrow contract handles:

Job funding and fee collection

Freelancer assignment

Job completion tracking

Time based withdrawals

Disputes and objections

Refunds if deadlines are missed

Basic protections like ReentrancyGuard are used and all ETH transfers are strictly controlled by contract state.

Frontend + Backend

Next.js frontend with wallet based login (SIWE)

Backend APIs handle validation before contract calls

PostgreSQL + Prisma store users and job metadata

Contract state and DB state are kept in sync

Backend checks are done before calling the contract to avoid wasting gas on invalid transactions.

Tech Used

Solidity

Ethereum

Next.js

React

Prisma + PostgreSQL

Wagmi and Viem

SIWE authentication