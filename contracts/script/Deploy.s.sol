// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Script.sol";
import "../src/ARBCopilot.sol";
import "../src/mocks/MockERC20.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        address treasury = vm.envOr("TREASURY", deployer);
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy implementation
        console.log("Deploying ARBCopilot implementation...");
        ARBCopilot implementation = new ARBCopilot();
        console.log("Implementation deployed at:", address(implementation));
        
        // Deploy proxy
        console.log("Deploying ARBCopilot proxy...");
        bytes memory initData = abi.encodeWithSelector(
            ARBCopilot.initialize.selector,
            treasury
        );
        
        ERC1967Proxy proxy = new ERC1967Proxy(address(implementation), initData);
        ARBCopilot arbCopilot = ARBCopilot(address(proxy));
        console.log("Proxy deployed at:", address(proxy));
        console.log("Treasury set to:", treasury);
        
        // Deploy mock USDC if on testnet
        uint256 chainId = block.chainid;
        if (chainId != 1 && chainId != 42161) { // Not mainnet or arbitrum
            console.log("Deploying mock USDC...");
            MockERC20 mockUSDC = new MockERC20(
                "USD Coin",
                "USDC",
                6,
                1000000 * 10**6 // 1M USDC
            );
            console.log("Mock USDC deployed at:", address(mockUSDC));
            
            // Mint some tokens to deployer
            mockUSDC.mint(deployer, 10000 * 10**6); // 10k USDC
            console.log("Minted 10,000 USDC to deployer");
        }
        
        vm.stopBroadcast();
        
        console.log("=== Deployment Summary ===");
        console.log("Network:", chainId);
        console.log("Deployer:", deployer);
        console.log("ARBCopilot Proxy:", address(proxy));
        console.log("Implementation:", address(implementation));
        console.log("Treasury:", treasury);
    }
}

contract UpgradeARBCopilot is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address proxyAddress = vm.envAddress("PROXY_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy new implementation
        console.log("Deploying new ARBCopilot implementation...");
        ARBCopilot newImplementation = new ARBCopilot();
        console.log("New implementation deployed at:", address(newImplementation));
        
        // Upgrade proxy
        console.log("Upgrading proxy...");
        ARBCopilot arbCopilot = ARBCopilot(proxyAddress);
        arbCopilot.upgradeToAndCall(address(newImplementation), "");
        console.log("Proxy upgraded successfully");
        
        vm.stopBroadcast();
        
        console.log("=== Upgrade Summary ===");
        console.log("Proxy:", proxyAddress);
        console.log("New Implementation:", address(newImplementation));
    }
}