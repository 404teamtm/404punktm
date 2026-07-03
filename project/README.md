# 404 Punk - Windows 95 Retro NFT Platform

A production-ready Web3 NFT platform with a Windows 95 retro aesthetic, featuring the Burn Lab, NFT Explorer, leaderboard system, and upcoming staking functionality.

## Overview

404 Punk is a decentralized NFT collection platform built on Base Network with two primary collections:

- **Collection 1** (0xd45298BA97F15e191BfA5cb2f39fAE6e80C60736): Main NFT collection with gallery and staking support
- **Collection 2** (0x1CA1463fe08dB0f621af247454B5bb6c34aE4609): Burn-eligible collection for point farming

## Features

### Core Features
- **NFT Explorer**: Browse and view NFT collections with IPFS metadata
- **Burn Lab**: Burn Collection 2 NFTs to earn 310 points per burn
- **Dashboard**: View owned NFTs, burn history, and user statistics
- **Leaderboard**: Real-time rankings with badges (Gold, Silver, Bronze)
- **Staking**: Coming Soon - Stake Collection 1 NFTs for rewards
- **Wallet Integration**: MetaMask, Coinbase Wallet, WalletConnect on Base Network

### Design Features
- Windows 95 retro UI with pixel-perfect styling
- CRT scanline effects and green terminal aesthetics
- Smooth animations with Framer Motion
- Mobile-first responsive design
- Retro taskbar and window components
- Terminal-style activity logs

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS v4, custom retro components
- **Web3**: Wagmi, Viem, RainbowKit
- **Real-time**: Firebase Firestore
- **Animations**: Framer Motion
- **Fonts**: Press Start 2P, VT323 for retro typography

## Project Structure

```
/app
  /api/burn              # Burn transaction handler
  /explorer              # NFT explorer page
  /burn-lab              # Burn lab interface
  /dashboard             # User dashboard
  /leaderboard           # Rankings page
  /staking               # Staking page (Coming Soon)

/components
  /ui                    # Retro UI components (RetroWindow, RetroButton)
  /layout                # Header, Taskbar, Navigation
  /providers             # Web3Provider setup

/lib
  /config                # Web3 and Firebase configuration
  /firebase              # Firestore schema and utilities
  /hooks                 # NFT and user data hooks
  /abis                  # Smart contract ABIs

/public                  # Static assets
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- A Base Network RPC endpoint
- Firebase project credentials
- WalletConnect Project ID

### Installation

1. Clone the repository
```bash
git clone <repo-url>
cd 404-punk
```

2. Install dependencies
```bash
pnpm install
```

3. Configure environment variables
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_wc_project_id
```

4. Start the development server
```bash
pnpm dev
```

Visit `http://localhost:3000`

## Contract Addresses

### Base Network
- **Collection 1 (Main)**: 0xd45298BA97F15e191BfA5cb2f39fAE6e80C60736
- **Collection 2 (Burn)**: 0x1CA1463fe08dB0f621af247454B5bb6c34aE4609
- **Burn Address**: 0x0000000000000000000000000000000000000000

## Firebase Schema

### Collections
- `users`: User profiles with total points and burn counts
- `burn-logs`: Records of all burn transactions
- `leaderboard`: Cached leaderboard rankings

### User Document Structure
```javascript
{
  wallet: "0x...",
  totalPoints: 2480,
  burnCount: 8,
  rank: 24,
  nftsOwned: {
    collection1: 5,
    collection2: 3
  }
}
```

## Burn Mechanics

Each burn transaction:
1. Transfers Collection 2 NFT to burn address
2. Awards 310 points to user
3. Records transaction in Firestore
4. Updates leaderboard rankings
5. Triggers real-time UI updates

## Burn Level System

The burn-to-value cycle:
- **Level 1**: Secondary sales revenue allocated to Burn Fund
- **Level 2**: Fund automatically purchases NFTs from secondary market
- **Level 3**: Purchased NFTs are permanently burned
- **Level 4**: Supply decreases forever
- **Level 5**: Remaining holders become increasingly valuable

## Pages

- **Home** (`/`): Overview with collections and burn level system
- **Explorer** (`/explorer`): Browse NFTs from both collections
- **Burn Lab** (`/burn-lab`): Burn interface for Collection 2
- **Dashboard** (`/dashboard`): User profile and statistics
- **Leaderboard** (`/leaderboard`): Top 100 burners with badges
- **Staking** (`/staking`): Coming Soon upgrade notice

## Customization

### Colors
Edit the retro theme in `/app/globals.css`:
```css
body {
  background-color: #008080; /* Windows 95 teal */
}
```

### Fonts
The project uses Next.js Google Fonts:
- `Press_Start_2P`: Used for pixel-perfect headings
- `VT323`: Used for terminal-style text

### Retro Components
- `RetroWindow`: Styled window container with title bar
- `RetroButton`: Windows 95-style button with beveled edges
- `Taskbar`: Bottom navigation with Windows 95 aesthetic

## Deployment

### Vercel (Recommended)
```bash
vercel
```

The project is optimized for Vercel deployment with:
- Edge Functions support
- Image optimization
- Automatic deployments from git

### Build for Production
```bash
pnpm build
pnpm start
```

## Community

- **Twitter/X**: [@404punklab](https://x.com/404punklab)
- **Discord**: [Join our community]
- **Forum**: Community discussions and proposals

## Security

- Smart contract interactions use Wagmi for contract state management
- All transactions are signed by user wallets
- No private keys stored on client
- Firebase Firestore security rules enforce user-specific data access
- Environment variables for sensitive configuration

## Future Features

- NFT staking with dynamic rewards
- Governance voting
- Exclusive airdrop campaigns
- Advanced marketplace
- Community treasury
- Ecosystem tokens

## Contributing

We welcome community contributions. Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: Report bugs and feature requests
- Twitter: [@404punklab](https://x.com/404punklab)
- Email: support@404punk.xyz

---

**404 Punk** - *Defy. Build. Repeat.*

Built for the future. Running on Base.
