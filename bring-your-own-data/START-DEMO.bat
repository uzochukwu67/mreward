@echo off
title MergeReward Demo Setup
echo.
echo ========================================
echo   MergeReward Hackathon Demo
echo ========================================
echo.

echo [1/5] Checking environment...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please run this from the project root directory.
    pause
    exit /b 1
)

echo [2/5] Starting Backend API...
cd /d "%~dp0backend-go"
start "Backend API" cmd /k "go run ./cmd/server"
timeout /t 3 >nul

echo [3/5] Starting Local Blockchain...
cd /d "%~dp0contracts"
start "Anvil Blockchain" cmd /k "anvil --fork-url https://ethereum-sepolia-rpc.publicnode.com --port 8545 --accounts 10 --balance 100"
timeout /t 5 >nul

echo [4/5] Deploying Smart Contract...
echo Waiting for Anvil to start...
timeout /t 10 >nul

echo.
echo Deploying MergeReward contract to local Anvil...
forge script scripts/DeployMergeReward.s.sol --rpc-url http://localhost:8545 --broadcast --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff809

echo.
echo [5/5] Starting Frontend...
cd /d "%~dp0frontend"
if not exist .env (
    echo Creating frontend .env file...
    (
        echo # Backend API
        echo VITE_API_BASE=http://localhost:8080
        echo.
        echo # Smart Contract
        echo VITE_CONTRACT_ADDRESS=0x...
        echo VITE_CHAIN_ID=11155111
        echo VITE_RPC_URL=http://localhost:8545
    ) > .env
)

start "Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Demo Services Starting Up!
echo ========================================
echo.
echo Services:
echo   - Backend API:    http://localhost:8080
echo   - Anvil RPC:      http://localhost:8545  
echo   - Frontend:       http://localhost:5173
echo   - Health Check:    curl http://localhost:8080/healthz
echo.
echo Next Steps:
echo   1. Wait for contract deployment (see above)
echo   2. Update frontend .env with contract address
echo   3. Open http://localhost:5173 in browser
echo   4. Connect MetaMask to localhost:8545
echo   5. Test the full bounty flow!
echo.
echo ========================================
echo Demo setup complete! Press any key to exit...
pause >nul
