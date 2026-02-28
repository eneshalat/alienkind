# Alienkind 🌟

Alienkind is a decentralized, 3D celestial canvas where users can cast their messages into the digital void. Each "Star" is a unique ERC721 NFT minted on the Monad blockchain, carrying a permanent, on-chain message.

![Svelte](https://img.shields.io/badge/Svelte-4A4A55?style=for-the-badge&logo=svelte&logoColor=FF3E00)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.dot.js&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-%23363636.svg?style=for-the-badge&logo=solidity&logoColor=white)
![Monad](https://img.shields.io/badge/Monad-Testnet-purple?style=for-the-badge)

## ✨ Features

- **On-Chain Message Casting:** Mint unique ERC721 "Star" NFTs with base64-encoded messages stored directly on the Monad blockchain.
- **3D Celestial Visualization:** An immersive 3D universe powered by **Threlte (Three.js + Svelte)**. Each star's position is deterministically generated based on its Token ID.
- **Interactive Stargazing:** Navigate through the void and click on stars to reveal their secrets—viewing the message, owner address, and original transaction hash.
- **Real-time Synchronization:** Automatically fetches and updates the star field as new stars are "born" on-chain.
- **Wallet Integration:** Seamless connection with Web3 wallets (MetaMask, Rabby, etc.) using `viem`.

## 🚀 Tech Stack

### Frontend
- **Framework:** [Svelte 5](https://svelte.dev/) (utilizing runes for reactive state management).
- **3D Engine:** [Threlte](https://threlte.xyz/) (Three.js integration for Svelte).
- **Blockchain Interface:** [viem](https://viem.sh/) for lightweight, type-safe Ethereum interactions.
- **Build Tool:** [Vite](https://vitejs.dev/).

### Smart Contracts
- **Language:** [Solidity ^0.8.24](https://soliditylang.org/).
- **Standard:** ERC721 (Non-Fungible Tokens) using [OpenZeppelin](https://openzeppelin.com/contracts/).
- **Development Environment:** [Hardhat](https://hardhat.org/).
- **Network:** [Monad Testnet](https://www.monad.xyz/).

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- A Web3 Wallet (e.g., MetaMask) configured for Monad Testnet.

### Frontend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   VITE_FACTORY_ADDRESS=0xYourContractAddressHere
   ```

3. **Run Development Server:**
   ```bash
   npm run dev
   ```

### Contracts Setup

1. **Navigate to contracts directory:**
   ```bash
   cd contracts
   npm install
   ```

2. **Compile Contracts:**
   ```bash
   npx hardhat compile
   ```

3. **Deploy to Monad Testnet:**
   Ensure you have a `.env` file in the `contracts/` folder with your `PRIVATE_KEY` and `MONAD_RPC_URL`.
   ```bash
   npm run deploy:monad
   ```

## 📁 Project Structure

- `src/` - Frontend source code.
  - `lib/components/` - Svelte and Threlte components (Star, Scene, Overlay, etc.).
  - `lib/stores/` - Reactive state management for stars and wallet.
  - `lib/monad.ts` - Monad network configuration and viem clients.
- `contracts/` - Blockchain source code.
  - `src/StarFactory.sol` - The core ERC721 smart contract.
  - `test/` - Smart contract unit tests.
  - `script/` - Deployment scripts.

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.
