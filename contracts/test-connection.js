const hre = require("hardhat");

async function main() {
  console.log("Testing connection to Sepolia...");
  console.log("Private key from env:", process.env.PRIVATE_KEY ? "Found" : "Not found");
  console.log("RPC URL:", hre.network.config.url);
  
  try {
    const signers = await hre.ethers.getSigners();
    console.log("Number of signers:", signers.length);
    
    if (signers.length > 0) {
      const signer = signers[0];
      const address = await signer.getAddress();
      console.log("Signer address:", address);
      
      const balance = await signer.provider.getBalance(address);
      console.log("Balance:", hre.ethers.utils.formatEther(balance), "ETH");
    } else {
      console.log("No signers found!");
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
