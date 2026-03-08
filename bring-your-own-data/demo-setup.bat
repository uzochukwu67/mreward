@echo off
echo Setting up MergeReward Demo Environment...

echo.
echo 1. Backend is already running on localhost:8080
echo 2. Installing Go dependencies for backend...
cd /d "%~dp0backend-go"
"C:\Program Files\Go\bin\go.exe" mod tidy

echo.
echo 3. Installing Go dependencies for CRE workflow...
cd /d "%~dp0workflow-go"
"C:\Program Files\Go\bin\go.exe" mod tidy

echo.
echo 4. Starting Anvil local blockchain...
cd /d "%~dp0contracts"
start cmd /k "anvil --fork-url https://ethereum-sepolia-rpc.publicnode.com --port 8545 --accounts 10 --balance 100"

echo.
echo 5. Waiting for Anvil to start...
timeout /t 5

echo.
echo 6. Deploying MergeReward contract...
forge script scripts/DeployMergeReward.s.sol --rpc-url http://localhost:8545 --broadcast --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff809

echo.
echo 7. Demo setup complete!
echo.
echo Services running:
echo - Backend: http://localhost:8080
echo - Anvil: http://localhost:8545
echo - Contract: (check deployment output above)
echo.
echo Next steps:
echo 1. Create a frontend app to connect to these services
echo 2. Test the full bounty creation and payout flow
echo.
pause
